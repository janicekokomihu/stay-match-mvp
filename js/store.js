// 資料存取層：config.js 填了 Supabase 就走後端（登入、詢問、對話），沒填就用 localStorage 示範模式
import { SEED_LISTINGS, HOSTS } from './data.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const remote = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
let sb = null;

const KEY = 'stay-match-v1';
const initial = () => ({
  user: null, // { name, email }；示範登入，之後換成後端驗證
  role: 'traveler',
  hostId: 'h1',
  profile: { name: '', persona: 'nomad', job: '', city: '', budget: 20000, stay: 30, minSpeed: 100, musts: [], bio: '' },
  listings: SEED_LISTINGS,
  favorites: [],
  inquiries: [],
});

let state = load();
if (remote) { state.user = null; state.inquiries = []; } // 後端模式：登入狀態以 Supabase 為準
function load() {
  try { return { ...initial(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return initial(); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

/* ---------- Supabase ---------- */
const mapInquiry = r => ({
  id: r.id, listingId: r.listing_id, hostId: r.host_id, travelerId: r.traveler_id,
  from: r.from_name, checkin: r.checkin, days: r.days, guests: r.guests, status: r.status, created: r.created_at,
  messages: (r.messages || []).sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(m => ({ from: m.sender_role, text: m.text, at: m.created_at })),
});
async function loadInquiries() {
  const { data, error } = await sb.from('inquiries').select('*, messages(*)').order('created_at', { ascending: false });
  if (error) throw error;
  state.inquiries = data.map(mapInquiry); save();
}
async function syncSession(session) {
  if (!session) { state.user = null; state.inquiries = []; save(); return; }
  const { data: p } = await sb.from('profiles').select('name, role').eq('id', session.user.id).single();
  state.user = { id: session.user.id, email: session.user.email, name: p?.name || '' };
  state.role = p?.role || 'traveler';
  if (!state.profile.name) state.profile = { ...state.profile, name: state.user.name };
  await loadInquiries();
}

export const store = {
  remote,
  get user() { return state.user; },
  // onChange：後端有新資料（別人傳來訊息、登入狀態改變）時通知畫面重繪
  async init(onChange) {
    if (!remote) return;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await sb.auth.getSession();
    await syncSession(data.session).catch(console.error);
    // 即時訊息：RLS 同樣適用，只會收到自己有權看的資料
    sb.channel('stay-match').on('postgres_changes', { event: '*', schema: 'public' }, () => loadInquiries().then(onChange).catch(console.error)).subscribe();
  },
  // 示範模式：免密碼；後端模式：Email + 密碼（由 Supabase 驗證）
  async login({ name, email, password, role }) {
    if (!remote) {
      state.user = { name, email }; state.role = role;
      if (role === 'traveler' && !state.profile.name) state.profile = { ...state.profile, name };
      save(); return {};
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await syncSession(data.session); return {};
  },
  async signup({ name, email, password, role }) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name, role } } });
    if (error) throw error;
    if (!data.session) return { needsConfirm: true }; // 專案有開 Email 驗證時，要先去信箱點確認連結
    await syncSession(data.session); return {};
  },
  async logout() {
    if (remote) await sb.auth.signOut();
    state.user = null; state.inquiries = []; save();
  },
  get role() { return state.role; },
  setRole(r) { if (!remote) { state.role = r; save(); } }, // 後端模式身分由帳號決定，不能隨手切換
  get hostId() { return state.hostId; },
  setHostId(id) { state.hostId = id; save(); },
  hosts: HOSTS,
  host(id) { return HOSTS.find(h => h.id === id); },
  get profile() { return state.profile; },
  saveProfile(p) { state.profile = p; save(); },
  listings() { return state.listings; },
  listing(id) { return state.listings.find(l => l.id === id); },
  myListings() { return state.listings.filter(l => l.hostId === state.hostId); },
  upsertListing(l) {
    const i = state.listings.findIndex(x => x.id === l.id);
    if (i >= 0) state.listings[i] = l; else state.listings.unshift({ ...l, id: 'l' + Date.now(), hostId: state.hostId });
    save();
  },
  deleteListing(id) { state.listings = state.listings.filter(l => l.id !== id); save(); },
  isFav(id) { return state.favorites.includes(id); },
  toggleFav(id) { state.favorites = this.isFav(id) ? state.favorites.filter(x => x !== id) : [...state.favorites, id]; save(); },
  favorites() { return state.favorites.map(id => this.listing(id)).filter(Boolean); },
  async addInquiry(q) {
    if (remote) {
      const { data, error } = await sb.from('inquiries').insert({
        listing_id: q.listingId, host_id: this.listing(q.listingId).hostId, from_name: q.from,
        checkin: q.checkin, days: q.days, guests: q.guests,
      }).select().single();
      if (error) throw error;
      if (q.message) await this.addMessage(data.id, 'traveler', q.message);
      else await loadInquiries();
      return;
    }
    const now = new Date().toISOString();
    const messages = q.message ? [{ from: 'traveler', text: q.message, at: now }] : [];
    state.inquiries.unshift({ ...q, id: 'q' + Date.now(), status: 'pending', created: now, messages }); save();
  },
  inquiry(id) { return state.inquiries.find(x => x.id === id); },
  // 對話串：相容舊資料（舊版只有 message / reply 兩個欄位）
  thread(q) {
    if (q.messages) return q.messages;
    const m = [];
    if (q.message) m.push({ from: 'traveler', text: q.message, at: q.created });
    if (q.reply) m.push({ from: 'host', text: q.reply, at: q.created });
    return m;
  },
  async addMessage(id, from, text) {
    if (remote) {
      const { error } = await sb.from('messages').insert({ inquiry_id: id, sender_role: from, text });
      if (error) throw error;
      if (from === 'host' && this.inquiry(id)?.status === 'pending') await sb.from('inquiries').update({ status: 'replied' }).eq('id', id);
      await loadInquiries(); return;
    }
    const q = this.inquiry(id);
    q.messages = [...this.thread(q), { from, text, at: new Date().toISOString() }];
    if (from === 'host' && q.status === 'pending') q.status = 'replied';
    save();
  },
  myInquiries() { return remote ? state.inquiries.filter(q => q.travelerId === state.user?.id) : state.inquiries; },
  receivedInquiries() { const mine = new Set(this.myListings().map(l => l.id)); return state.inquiries.filter(q => mine.has(q.listingId)); },
  async updateInquiry(id, patch) {
    if (remote) {
      const { error } = await sb.from('inquiries').update(patch).eq('id', id);
      if (error) throw error;
      await loadInquiries(); return;
    }
    const q = state.inquiries.find(x => x.id === id); Object.assign(q, patch); save();
  },
  reset() { state = initial(); save(); },
};
