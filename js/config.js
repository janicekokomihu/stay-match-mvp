// Supabase 連線設定。留空 = 示範模式（資料只存在瀏覽器 localStorage）。
// 這兩個值來自 Supabase 後台 → Project Settings → API：
//   - Project URL
//   - anon public key（設計上就是公開給前端用的，安全性靠資料庫的 RLS 規則）
// ⚠️ 絕對不要貼 service_role key，那把能繞過所有權限，只能放在後端。
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';
