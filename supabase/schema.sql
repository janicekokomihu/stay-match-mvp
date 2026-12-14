-- 旅居媒合 Supabase 資料表與權限（RLS）
-- 使用方式：Supabase 後台 → SQL Editor → 貼上整份 → Run

-- 1) 使用者資料：每個 auth 使用者一筆，記錄姓名與身分
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null default 'traveler' check (role in ('traveler', 'host')),
  created_at timestamptz not null default now()
);

-- 註冊時自動建立 profile（身分只接受 traveler / host，其他一律視為 traveler）
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'name', ''), 20),
    case when new.raw_user_meta_data->>'role' = 'host' then 'host' else 'traveler' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_host() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'host')
$$;

-- 2) 詢問
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  host_id text not null,
  traveler_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  from_name text not null default '',
  checkin date,
  days int,
  guests int,
  status text not null default 'pending' check (status in ('pending', 'replied', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- 3) 對話訊息
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('traveler', 'host')),
  text text not null check (char_length(text) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.messages (inquiry_id, created_at);

-- 4) RLS：沒開 RLS 的表，任何人拿 anon key 都能讀寫，所以一定要開
alter table public.profiles  enable row level security;
alter table public.inquiries enable row level security;
alter table public.messages  enable row level security;

create policy "profiles: 讀自己" on public.profiles
  for select to authenticated using (id = auth.uid());

-- MVP 簡化：房源是前端假資料、尚未綁定真實業者帳號，所以「業者」身分可看到所有詢問。
-- 房源改存資料庫後，應改成 host_id = 該業者的房源。
create policy "inquiries: 旅居者看自己的、業者看全部" on public.inquiries
  for select to authenticated using (traveler_id = auth.uid() or public.is_host());
create policy "inquiries: 旅居者只能以自己名義新增" on public.inquiries
  for insert to authenticated with check (traveler_id = auth.uid());
create policy "inquiries: 只有業者能改狀態" on public.inquiries
  for update to authenticated using (public.is_host()) with check (public.is_host());

create policy "messages: 看得到詢問就看得到訊息" on public.messages
  for select to authenticated using (exists (select 1 from public.inquiries i where i.id = inquiry_id));
create policy "messages: 只能以自己的名義與身分發言" on public.messages
  for insert to authenticated with check (
    sender_id = auth.uid()
    and sender_role = (select role from public.profiles where id = auth.uid())
    and exists (select 1 from public.inquiries i where i.id = inquiry_id)
  );

-- 5) 即時訊息（Realtime）
alter publication supabase_realtime add table public.messages, public.inquiries;
