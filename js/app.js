import { CITIES, ROOM_TYPES, AMENITIES, ICONS } from './data.js';
import { store, remote } from './store.js';
import { matchScore } from './match.js';

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => 'NT$' + Number(n).toLocaleString('zh-TW');
const STATUS = { pending: '待回覆', replied: '已回覆', accepted: '已接受', declined: '婉拒' };
const stayLabel = d => d >= 90 ? '3 個月以上' : d >= 30 ? '1 個月起' : d >= 14 ? '2 週起' : '1 週起';

let filters = { city: '', budget: '', minStay: '', type: '', minSpeed: '', amen: [], sort: 'match' };

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2400);
}

function cover(l, big = false) {
  return `<div class="cover cover-${l.type} ${big ? 'big' : ''}" role="img" aria-label="${esc(l.title)} 示意圖"><span>${ICONS[l.city] || '🏠'}</span></div>`;
}

function card(l) {
  const m = matchScore(l, store.profile);
  return `<article class="card">
    <a href="#/listing/${l.id}" class="card-link">
      ${cover(l)}
      <div class="card-body">
        <div class="row between"><span class="tag">${esc(l.city)}・${esc(l.area)}</span>
          ${store.role === 'traveler' ? `<span class="score" title="媒合度">${m.score}%</span>` : ''}</div>
        <h3>${esc(l.title)}</h3>
        <p class="price">${money(l.monthly)}<small> / 月</small></p>
        <p class="meta">${ROOM_TYPES[l.type]}・${stayLabel(l.minStay)}・📶 ${l.speed}M</p>
        ${store.role === 'traveler' && m.reasons.length ? `<p class="reasons">${m.reasons.slice(0, 3).map(r => `<span>✓ ${esc(r)}</span>`).join('')}</p>` : ''}
      </div>
    </a>
    ${store.role === 'traveler' ? `<button class="fav ${store.isFav(l.id) ? 'on' : ''}" data-fav="${l.id}" aria-label="收藏">${store.isFav(l.id) ? '♥' : '♡'}</button>` : ''}
  </article>`;
}

/* ---------- 頁面 ---------- */
const views = {
  home() {
    const featured = [...store.listings()].sort((a, b) => matchScore(b, store.profile).score - matchScore(a, store.profile).score).slice(0, 4);
    return `
    <section class="hero">
      <h1>在喜歡的城市，<br>住上一段好日子</h1>
      <p>為旅居新手與數位遊牧者媒合可長住、能工作的旅宿；也幫業者找到穩定的長住客。</p>
      <form class="search" id="heroSearch">
        <label>地點<select name="city"><option value="">不限</option>${CITIES.map(c => `<option>${c}</option>`).join('')}</select></label>
        <label>每月預算<select name="budget"><option value="">不限</option><option value="12000">1.2 萬以下</option><option value="18000">1.8 萬以下</option><option value="25000">2.5 萬以下</option></select></label>
        <label>想住多久<select name="minStay"><option value="">不限</option><option value="7">1 週</option><option value="30">1 個月</option><option value="90">3 個月以上</option></select></label>
        <button class="btn primary">找房源</button>
      </form>
    </section>
    <section class="split">
      <a class="entry" href="#/profile" data-role="traveler"><b>🧳 我是旅居者</b><span>填寫偏好，看看哪裡最適合你</span></a>
      <a class="entry" href="#/host" data-role="host"><b>🏡 我是旅宿業者</b><span>刊登長住房源，接收詢問</span></a>
    </section>
    <section><div class="row between"><h2>為你推薦</h2><a href="#/listings">看全部 →</a></div>
      <div class="grid">${featured.map(card).join('')}</div></section>
    <section class="how"><h2>怎麼運作</h2><ol>
      <li><b>填寫偏好</b>預算、城市、租期、網速與必要條件。</li>
      <li><b>看媒合度</b>每間房源都有分數與「為什麼適合你」。</li>
      <li><b>送出詢問</b>直接問房東，在「我的詢問」追蹤進度。</li></ol></section>`;
  },

  listings() {
    const p = store.profile;
    let list = store.listings().filter(l =>
      (!filters.city || l.city === filters.city) &&
      (!filters.budget || l.monthly <= +filters.budget) &&
      (!filters.minStay || l.minStay <= +filters.minStay) &&
      (!filters.type || l.type === filters.type) &&
      (!filters.minSpeed || l.speed >= +filters.minSpeed) &&
      filters.amen.every(a => l.amenities.includes(a)));
    const sorters = { match: (a, b) => matchScore(b, p).score - matchScore(a, p).score, price: (a, b) => a.monthly - b.monthly, speed: (a, b) => b.speed - a.speed };
    list.sort(sorters[filters.sort]);
    const sel = (name, opts) => `<select name="${name}">${opts.map(([v, t]) => `<option value="${v}" ${filters[name] == v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    return `<h1>找長住房源</h1>
    <details class="filters" open><summary>篩選條件</summary>
    <form id="filterForm" class="filter-grid">
      <label>城市${sel('city', [['', '不限'], ...CITIES.map(c => [c, c])])}</label>
      <label>每月預算${sel('budget', [['', '不限'], ['12000', '1.2 萬以下'], ['18000', '1.8 萬以下'], ['25000', '2.5 萬以下'], ['30000', '3 萬以下']])}</label>
      <label>想住多久${sel('minStay', [['', '不限'], ['7', '1 週'], ['30', '1 個月'], ['90', '3 個月以上']])}</label>
      <label>房型${sel('type', [['', '不限'], ...Object.entries(ROOM_TYPES)])}</label>
      <label>網速下限${sel('minSpeed', [['', '不限'], ['100', '100M 以上'], ['200', '200M 以上'], ['300', '300M 以上']])}</label>
      <label>排序${sel('sort', [['match', '媒合度'], ['price', '價格低到高'], ['speed', '網速快到慢']])}</label>
      <fieldset class="chips"><legend>設施</legend>${Object.entries(AMENITIES).map(([k, v]) => `<label class="chip"><input type="checkbox" name="amen" value="${k}" ${filters.amen.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</fieldset>
    </form></details>
    <p class="muted">共 ${list.length} 間${store.role === 'traveler' && !p.name ? '・<a href="#/profile">填寫偏好</a>讓媒合度更準' : ''}</p>
    <div class="grid">${list.map(card).join('') || '<p class="empty">沒有符合條件的房源，試著放寬篩選。</p>'}</div>`;
  },

  listing(id) {
    const l = store.listing(id);
    if (!l) return `<p class="empty">找不到這間房源。<a href="#/listings">回列表</a></p>`;
    const h = store.host(l.hostId) || { name: '業者', intro: '' };
    const m = matchScore(l, store.profile);
    const isTraveler = store.role === 'traveler';
    return `<a href="#/listings" class="back">← 回列表</a>
    ${cover(l, true)}
    <div class="detail">
      <div>
        <span class="tag">${esc(l.city)}・${esc(l.area)}</span>
        <h1>${esc(l.title)}</h1>
        <p>${esc(l.desc)}</p>
        <dl class="facts">
          <div><dt>月租</dt><dd>${money(l.monthly)}</dd></div>
          <div><dt>週租</dt><dd>${l.weekly ? money(l.weekly) : '—'}</dd></div>
          <div><dt>最短租期</dt><dd>${l.minStay} 天</dd></div>
          <div><dt>網速</dt><dd>${l.speed} Mbps</dd></div>
          <div><dt>房型</dt><dd>${ROOM_TYPES[l.type]}</dd></div>
          <div><dt>可入住</dt><dd>${esc(l.available)}</dd></div>
        </dl>
        <h2>設施</h2><ul class="amen">${l.amenities.map(a => `<li>✓ ${AMENITIES[a]}</li>`).join('')}</ul>
        <h2>周邊生活機能</h2><p>${esc(l.nearby)}</p>
        <h2>房東</h2><p><b>${esc(h.name)}</b>　${esc(h.intro)}</p>
      </div>
      <aside class="panel">
        ${isTraveler ? `<p class="bigscore">媒合度 <b>${m.score}%</b></p>
        <p class="reasons">${m.reasons.map(r => `<span>✓ ${esc(r)}</span>`).join('')}</p>
        <button class="btn ghost full" data-fav="${l.id}">${store.isFav(l.id) ? '♥ 已收藏' : '♡ 收藏'}</button>
        ${store.user ? '' : `<p class="meta"><a href="#/login">登入</a>後才能詢問房東。</p>`}
        <form id="inquiryForm" class="stack" ${store.user ? '' : 'hidden'}>
          <h2>詢問房東</h2>
          <label>入住日期<input type="date" name="checkin" required min="${new Date().toISOString().slice(0, 10)}"></label>
          <label>預計住幾天<input type="number" name="days" min="${l.minStay}" value="${Math.max(l.minStay, store.profile.stay || 30)}" required></label>
          <label>人數<input type="number" name="guests" min="1" max="6" value="1" required></label>
          <label>想說的話<textarea name="message" rows="3" placeholder="簡單介紹自己、工作型態、想確認的事">${esc(store.profile.bio)}</textarea></label>
          <button class="btn primary full">送出詢問</button>
        </form>` : `<p>你目前是<b>業者</b>身分。切換成旅居者即可詢問與收藏。</p>
        ${l.hostId === store.hostId ? `<a class="btn primary full" href="#/host/edit/${l.id}">編輯這間房源</a>` : ''}`}
      </aside>
    </div>`;
  },

  profile() {
    const p = store.profile;
    return `<h1>我的旅居偏好</h1><p class="muted">這些資料只存在你的瀏覽器，用來計算媒合度與帶入詢問。</p>
    <form id="profileForm" class="stack card-form">
      <label>暱稱<input name="name" value="${esc(p.name)}" required maxlength="30"></label>
      <fieldset class="chips"><legend>我是</legend>
        <label class="chip"><input type="radio" name="persona" value="newbie" ${p.persona === 'newbie' ? 'checked' : ''}>旅居新手</label>
        <label class="chip"><input type="radio" name="persona" value="nomad" ${p.persona === 'nomad' ? 'checked' : ''}>數位遊牧者</label></fieldset>
      <label>職業<input name="job" value="${esc(p.job)}" placeholder="例如：前端工程師、插畫家" maxlength="40"></label>
      <label>想去的城市<select name="city"><option value="">還沒決定</option>${CITIES.map(c => `<option ${p.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label>每月預算（元）<input type="number" name="budget" value="${p.budget}" min="3000" step="1000" required></label>
      <label>想住幾天<input type="number" name="stay" value="${p.stay}" min="7" required></label>
      <label>網速至少（Mbps）<input type="number" name="minSpeed" value="${p.minSpeed}" min="0" step="10"></label>
      <fieldset class="chips"><legend>必要條件</legend>${Object.entries(AMENITIES).map(([k, v]) => `<label class="chip"><input type="checkbox" name="musts" value="${k}" ${p.musts.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</fieldset>
      <label>自我介紹<textarea name="bio" rows="3" maxlength="300">${esc(p.bio)}</textarea></label>
      <button class="btn primary">儲存並看推薦</button>
    </form>`;
  },

  favorites() {
    const f = store.favorites();
    return `<h1>我的收藏</h1><div class="grid">${f.map(card).join('') || '<p class="empty">還沒有收藏。<a href="#/listings">去逛逛</a></p>'}</div>`;
  },

  inquiries() {
    const host = store.role === 'host';
    const list = host ? store.receivedInquiries() : store.myInquiries();
    return `<h1>${host ? '收到的詢問' : '我的詢問'}</h1>
    ${list.map(q => { const l = store.listing(q.listingId); return `<article class="inq">
      <div class="row between"><a href="#/listing/${q.listingId}"><b>${esc(l?.title || '已下架房源')}</b></a><span class="status s-${q.status}">${STATUS[q.status]}</span></div>
      <p class="meta">${esc(q.from)}・入住 ${esc(q.checkin)}・${q.days} 天・${q.guests} 人</p>
      <p class="muted">${store.thread(q).length} 則訊息</p>
      <a class="btn primary" href="#/chat/${q.id}">💬 開啟對話</a>
    </article>`; }).join('') || `<p class="empty">${host ? '目前還沒有詢問。' : '還沒送出詢問。<a href="#/listings">去找房源</a>'}</p>`}`;
  },

  login() {
    if (store.user) return `<h1>已登入</h1><p>${esc(store.user.name)}（${esc(store.user.email)}）</p><a class="btn primary" href="#/listings">去逛逛</a>`;
    return `<h1>登入</h1>
    <form id="loginForm" class="stack card-form">
      ${remote
        ? `<p class="meta">已啟用後端登入。第一次來請填姓名並選身分後按「註冊」；已有帳號只需 Email 與密碼。</p>`
        : `<p class="meta">示範版登入：不需密碼，資料只存在這台瀏覽器。請勿填入真實敏感資料。</p>`}
      <label>Email<input type="email" name="email" required autocomplete="email"></label>
      ${remote ? `<label>密碼（至少 6 碼）<input type="password" name="password" required minlength="6" autocomplete="current-password"></label>` : ''}
      <label>姓名${remote ? '（註冊時填）' : ''}<input name="name" ${remote ? '' : 'required'} maxlength="20" autocomplete="name"></label>
      <label>我是${remote ? '（註冊時決定，之後不能自己改）' : ''}<select name="role"><option value="traveler">旅居者</option><option value="host">旅宿業者</option></select></label>
      ${remote
        ? `<div class="row"><button class="btn primary" value="login">登入</button><button class="btn ghost" value="signup" formnovalidate>註冊</button></div>`
        : `<button class="btn primary" value="login">登入 / 建立帳號</button>`}
    </form>`;
  },

  chat(id) {
    const q = store.inquiry(id);
    if (!q) return `<p class="empty">找不到這則對話。<a href="#/inquiries">回詢問列表</a></p>`;
    const l = store.listing(q.listingId);
    const me = store.role, host = me === 'host';
    const t = d => new Date(d).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const msgs = store.thread(q);
    return `<a href="#/inquiries" class="back">← 回詢問列表</a>
    <div class="chat">
      <div class="chat-head row between flexwrap">
        <div><b>${esc(l?.title || '已下架房源')}</b><p class="meta">${esc(q.from)}・入住 ${esc(q.checkin)}・${q.days} 天・${q.guests} 人</p></div>
        ${host ? `<select id="statusSwitch" data-id="${q.id}" aria-label="詢問狀態">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${q.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select>`
          : `<span class="status s-${q.status}">${STATUS[q.status]}</span>`}
      </div>
      <div class="chat-log" id="chatLog" aria-live="polite">
        ${msgs.map(m => `<div class="bubble ${m.from === me ? 'mine' : 'theirs'}"><span class="who">${m.from === 'host' ? '房東' : esc(q.from)}</span>${esc(m.text)}<time>${t(m.at)}</time></div>`).join('') || '<p class="empty">還沒有訊息，先打聲招呼吧。</p>'}
      </div>
      <form id="chatForm" class="chat-form row" data-id="${q.id}">
        <input name="text" placeholder="輸入訊息…" maxlength="500" required autocomplete="off">
        <button class="btn primary">送出</button>
      </form>
      <p class="meta">目前身分：${host ? '業者' : '旅居者'}（可用右上角切換身分，模擬對方回覆）</p>
    </div>`;
  },

  host() {
    const h = store.host(store.hostId);
    const mine = store.myListings();
    const received = store.receivedInquiries();
    return `<h1>${esc(h.name)}・業者後台</h1>
    <label class="inline">示範業者帳號<select id="hostSwitch">${store.hosts.map(x => `<option value="${x.id}" ${x.id === store.hostId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    <div class="stats"><div><b>${mine.length}</b>間房源</div><div><b>${received.filter(q => q.status === 'pending').length}</b>則待回覆</div><div><b>${received.length}</b>則詢問</div></div>
    <div class="row between"><h2>我的房源</h2><a class="btn primary" href="#/host/new">＋ 新增房源</a></div>
    <ul class="mylist">${mine.map(l => `<li><a href="#/listing/${l.id}">${esc(l.title)}</a><span class="muted">${money(l.monthly)}/月</span>
      <span class="row"><a class="btn ghost sm" href="#/host/edit/${l.id}">編輯</a><button class="btn ghost sm" data-del="${l.id}">刪除</button></span></li>`).join('') || '<li class="empty">還沒有房源</li>'}</ul>
    <p><a href="#/inquiries">查看收到的詢問 →</a></p>`;
  },

  edit(id) {
    const l = id ? store.listing(id) : { title: '', city: '台北', area: '', type: 'studio', monthly: 15000, weekly: '', minStay: 30, speed: 100, amenities: [], nearby: '', available: '', desc: '' };
    if (!l || (id && l.hostId !== store.hostId)) return `<p class="empty">無法編輯這間房源。</p>`;
    return `<a href="#/host" class="back">← 回後台</a><h1>${id ? '編輯房源' : '新增房源'}</h1>
    <form id="listingForm" class="stack card-form" data-id="${id || ''}">
      <label>標題<input name="title" value="${esc(l.title)}" required maxlength="40"></label>
      <div class="two"><label>城市<select name="city">${CITIES.map(c => `<option ${l.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label>區域<input name="area" value="${esc(l.area)}" required maxlength="20"></label></div>
      <div class="two"><label>房型<select name="type">${Object.entries(ROOM_TYPES).map(([k, v]) => `<option value="${k}" ${l.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>最短租期（天）<input type="number" name="minStay" value="${l.minStay}" min="1" required></label></div>
      <div class="two"><label>月租（元）<input type="number" name="monthly" value="${l.monthly}" min="0" required></label>
      <label>週租（元，可空白）<input type="number" name="weekly" value="${l.weekly}" min="0"></label></div>
      <div class="two"><label>網速（Mbps）<input type="number" name="speed" value="${l.speed}" min="0" required></label>
      <label>可入住日期<input type="date" name="available" value="${esc(l.available)}" required></label></div>
      <fieldset class="chips"><legend>設施</legend>${Object.entries(AMENITIES).map(([k, v]) => `<label class="chip"><input type="checkbox" name="amenities" value="${k}" ${l.amenities.includes(k) ? 'checked' : ''}>${v}</label>`).join('')}</fieldset>
      <label>周邊生活機能<input name="nearby" value="${esc(l.nearby)}" maxlength="80"></label>
      <label>房源介紹<textarea name="desc" rows="4" maxlength="400">${esc(l.desc)}</textarea></label>
      <button class="btn primary">${id ? '儲存' : '刊登'}</button>
    </form>`;
  },
};

/* ---------- 路由 ---------- */
const PROTECTED = ['inquiries', 'chat', 'favorites', 'profile', 'host'];
function route(quiet = false) {
  const [, page = '', a, b] = location.hash.split('/');
  if (!store.user && PROTECTED.includes(page)) { toast('請先登入'); location.hash = '#/login'; return; }
  if (remote && store.user && page === 'host' && store.role !== 'host') { toast('業者後台只開放業者帳號'); location.hash = '#/listings'; return; }
  let html;
  if (page === 'listing') html = views.listing(a);
  else if (page === 'chat') html = views.chat(a);
  else if (page === 'host' && a === 'new') html = views.edit();
  else if (page === 'host' && a === 'edit') html = views.edit(b);
  else html = (views[page] || views.home)();
  app.innerHTML = html;
  document.querySelectorAll('.nav a').forEach(el => el.classList.toggle('active', el.getAttribute('href') === '#/' + page));
  renderNav();
  if (quiet) return; // 即時更新時不要把畫面捲回頂端
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function renderNav() {
  const t = store.role === 'traveler';
  $('#navLinks').innerHTML = t
    ? `<a href="#/listings">找房源</a><a href="#/favorites">收藏</a><a href="#/inquiries">我的詢問</a><a href="#/profile">我的偏好</a>`
    : `<a href="#/listings">所有房源</a><a href="#/host">業者後台</a><a href="#/inquiries">收到的詢問</a>`;
  $('#roleSwitch').value = store.role;
  $('#roleSwitch').closest('label').hidden = !store.user || remote;
  $('#authBox').innerHTML = store.user
    ? `<span class="muted">👤 ${esc(store.user.name)}</span><button class="btn ghost sm" id="logoutBtn">登出</button>`
    : `<a class="btn primary sm" href="#/login">登入</a>`;
}

/* ---------- 事件 ---------- */
const formData = (f, multi = []) => {
  const fd = new FormData(f), o = Object.fromEntries(fd);
  multi.forEach(k => (o[k] = fd.getAll(k)));
  return o;
};

document.addEventListener('click', async e => {
  if (e.target.id === 'logoutBtn') { await store.logout(); toast('已登出'); location.hash = '#/'; route(); return; }
  const fav = e.target.closest('[data-fav]');
  if (fav) { e.preventDefault(); store.toggleFav(fav.dataset.fav); toast(store.isFav(fav.dataset.fav) ? '已加入收藏' : '已取消收藏'); route(); return; }
  const del = e.target.closest('[data-del]');
  if (del && confirm('確定刪除這間房源？')) { store.deleteListing(del.dataset.del); toast('已刪除'); route(); return; }
  const entry = e.target.closest('[data-role]');
  if (entry) store.setRole(entry.dataset.role);
});

document.addEventListener('change', async e => {
  if (e.target.id === 'statusSwitch') { await run(() => store.updateInquiry(e.target.dataset.id, { status: e.target.value })); toast('狀態已更新'); return; }
  if (e.target.id === 'hostSwitch') { store.setHostId(e.target.value); route(); return; }
  if (e.target.closest('#filterForm')) { filters = { ...filters, ...formData($('#filterForm'), ['amen']) }; route(); }
});

// 後端呼叫可能失敗（網路、權限），統一在這裡顯示錯誤，而不是讓畫面沒反應
async function run(fn) {
  try { return await fn(); } catch (err) { console.error(err); toast('發生錯誤：' + (err.message || '請稍後再試')); throw err; }
}

document.addEventListener('submit', async e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'loginForm') {
    const o = formData(f); const signup = e.submitter?.value === 'signup';
    const info = { name: o.name.trim(), email: o.email.trim(), password: o.password, role: o.role };
    if (signup && !info.name) { toast('註冊請填姓名'); return; }
    const r = await run(() => signup ? store.signup(info) : store.login(info)).catch(() => null);
    if (!r) return;
    if (r.needsConfirm) { toast('註冊成功！請到信箱點確認連結後再登入'); return; }
    toast(signup ? '註冊成功' : '登入成功'); location.hash = store.role === 'host' ? '#/host' : '#/listings'; route();
  } else if (f.id === 'heroSearch') { filters = { ...filters, ...formData(f) }; location.hash = '#/listings'; }
  else if (f.id === 'profileForm') {
    const o = formData(f, ['musts']);
    store.saveProfile({ ...o, budget: +o.budget, stay: +o.stay, minSpeed: +o.minSpeed || 0 });
    store.setRole('traveler'); filters.sort = 'match'; toast('偏好已儲存'); location.hash = '#/listings';
  } else if (f.id === 'inquiryForm') {
    const o = formData(f); const id = location.hash.split('/')[2];
    try {
      await run(() => store.addInquiry({ ...o, days: +o.days, guests: +o.guests, listingId: id, from: store.profile.name || store.user?.name || '旅居者' }));
    } catch { return; }
    toast('詢問已送出！'); location.hash = '#/inquiries';
  } else if (f.id === 'listingForm') {
    const o = formData(f, ['amenities']); const id = f.dataset.id;
    const base = id ? store.listing(id) : {};
    store.upsertListing({ ...base, ...o, monthly: +o.monthly, weekly: o.weekly ? +o.weekly : '', minStay: +o.minStay, speed: +o.speed });
    toast(id ? '已儲存' : '已刊登'); location.hash = '#/host';
  } else if (f.id === 'chatForm') {
    const text = new FormData(f).get('text').trim();
    if (!text) return;
    f.querySelector('button').disabled = true;
    await run(() => store.addMessage(f.dataset.id, store.role, text)).catch(() => null);
    route();
    const log = $('#chatLog'); log.scrollTop = log.scrollHeight; $('#chatForm input').focus();
  }
});

$('#roleSwitch').addEventListener('change', e => { store.setRole(e.target.value); location.hash = e.target.value === 'host' ? '#/host' : '#/listings'; route(); });
$('#resetDemo').addEventListener('click', () => { if (confirm('清除所有示範資料並重來？')) { store.reset(); location.hash = '#/'; route(); } });
window.addEventListener('hashchange', () => route());

// 後端有新資料時重繪對話／詢問頁，並保留使用者正在輸入、尚未送出的字
function onRemoteChange() {
  const page = location.hash.split('/')[1];
  if (!['chat', 'inquiries', 'host'].includes(page)) { renderNav(); return; }
  const draft = $('#chatForm input')?.value;
  route(true);
  if (draft) { const i = $('#chatForm input'); i.value = draft; i.focus(); }
  const log = $('#chatLog'); if (log) log.scrollTop = log.scrollHeight;
}
store.init(onRemoteChange).catch(err => { console.error(err); toast('連線後端失敗'); }).finally(() => route());
