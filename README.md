# 旅居媒合｜長住旅宿配對平臺 MVP

為旅居新手、數位遊牧者與旅宿業者打造的響應式網站 MVP。純前端（HTML + CSS + 原生 JavaScript），資料存在瀏覽器 `localStorage`，可直接部署到 GitHub Pages。

## 功能
- 首頁搜尋、精選推薦
- 房源列表：城市、預算、租期、房型、網速、設施篩選；依媒合度／價格／網速排序
- 媒合度 0–100 分與「為什麼適合你」理由（`js/match.js`）
- 房源詳情、收藏、送出詢問
- 旅居者偏好檔案
- 業者後台：新增／編輯／刪除房源，回覆詢問並更新狀態
- 右上角切換「旅居者／旅宿業者」身分（模擬登入）

## 本機預覽
```bash
python3 -m http.server 8000
# 打開 http://localhost:8000
```
（因為使用 ES modules，不能直接雙擊 index.html 開啟。）

## 部署到 GitHub Pages
1. 把這個資料夾推到 GitHub repo 的 `main` 分支。
2. Repo → Settings → Pages → Source 選「Deploy from a branch」，Branch 選 `main` / `(root)`。
3. 幾分鐘後網址會是 `https://<帳號>.github.io/<repo>/`。

## 檔案結構
```
index.html      版面骨架
styles.css      樣式（手機優先）
js/data.js      假資料與選項
js/store.js     資料存取層（之後換 Supabase/Firebase 只改這裡）
js/match.js     媒合度計分
js/app.js       路由與畫面
```

## 手動測試清單
**旅居者**：填寫偏好 → 列表依媒合度排序 → 開詳情 → 收藏 → 送出詢問 → 「我的詢問」看到紀錄。
**業者**：右上切換業者 → 新增房源 → 在列表看到 → 「收到的詢問」回覆並改狀態 → 切回旅居者看到回覆。
重新整理後資料仍在；手機寬度 375px 不破版。
