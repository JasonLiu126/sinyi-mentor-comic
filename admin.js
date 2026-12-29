/* =========================================================
   合併後台：店長、區主管、PM、PO 用同一個網址，登入後依身分顯示不同選單
   - 店長／區主管：manager.js 的畫面（總覽、審核、新人、派發任務；區主管沒有派發任務）
   - PM／PO：pm.js 的畫面（任務內容、適性測驗、系統參數、PO 核准）
   - 正式版：SSO 登入 → 後端依人事資料（店長、區主管）與管理權限功能（PM、PO）回傳身分；
     沒有任何身分顯示「沒有後台權限」，每支 API 由後端再檢查身分
   ========================================================= */
const A_ROLE_KEY = 'sinyi-v4-admin-role';
const A_ROLES = [
  { key: 'store:B101', label: `店長・${V4R_BRANCHES.B101}`, kind: 'manager' },
  { key: 'store:B102', label: `店長・${V4R_BRANCHES.B102}`, kind: 'manager' },
  { key: 'area', label: `區主管・${V4R_REGION}`, kind: 'manager' },
  { key: 'pm:000101', label: 'PM・000101', kind: 'pm', emp: '000101' },
  { key: 'po:000201', label: 'PO・000201', kind: 'pm', emp: '000201' }
];
const A_HOME = { manager: 'overview', pm: 'home' };

function aRole() {
  const as = new URLSearchParams(location.search).get('as'); // 舊網址 manager.html、pm.html 轉過來時帶的身分
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(A_ROLE_KEY) || '{}') || {}; } catch { /* 用預設 */ }
  let role = A_ROLES.find(r => r.key === saved.key);
  if (as && (!role || role.kind !== as)) role = A_ROLES.find(r => r.kind === as);
  return role || A_ROLES[0];
}
function aSetRole(key) {
  const role = A_ROLES.find(r => r.key === key) || A_ROLES[0];
  try {
    localStorage.setItem(A_ROLE_KEY, JSON.stringify({ key: role.key }));
    if (role.kind === 'manager') mSetViewer({ key: role.key });
    else localStorage.setItem(P_VIEW_KEY, JSON.stringify({ emp: role.emp }));
  } catch { /* 無法存檔時只在本次生效 */ }
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  return role;
}
const aOwner = view => (P_VIEWS[view] ? 'pm' : (M_VIEWS[view] ? 'manager' : null));
// 12/29：區主管不能派發、不能取消，所以沒有「派發任務」頁
const aCanView = (role, view) => aOwner(view) === role.kind && !(role.key === 'area' && view === 'assign');
function adminGo(view, keepWork) {
  const role = aRole();
  // 12/7：PM 後台有還沒存的修改，換頁前先提醒
  if (role.kind === 'pm' && !keepWork && typeof pHasWork === 'function' && pHasWork() && !confirm('有還沒存的修改，離開後會不見。確定要離開嗎？')) { document.querySelectorAll('.m-side [data-view]').forEach(b => { if (b.dataset.view === pView) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); return; }
  if (!aCanView(role, view)) view = A_HOME[role.kind]; // 沒權限的畫面一律回到該身分的首頁
  document.querySelectorAll('.m-side [data-view]').forEach(b => { if (b.dataset.view === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  history.replaceState(null, '', location.pathname + '#' + view);
  if (role.kind === 'pm') pGo(view, keepWork); else mGo(view);
  if (role.kind === 'pm') document.getElementById('m-scope-name').textContent = `總部・${role.label}`;
  document.getElementById('m-main').focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}
function aApplyRole(role, view) {
  document.querySelectorAll('[data-for]').forEach(el => { el.hidden = el.dataset.for !== role.kind; });
  document.querySelector('.m-side [data-view="assign"]').style.display = aCanView(role, 'assign') ? '' : 'none'; // 選單按鈕的樣式會蓋掉 hidden，所以直接設 display
  const av = document.getElementById('a-avatar'); // 右上角的身分縮寫
  if (av) av.textContent = role.key.startsWith('store') ? '店' : role.key === 'area' ? '區' : role.key.startsWith('po') ? 'PO' : 'PM';
  const sel = document.getElementById('a-role');
  sel.innerHTML = A_ROLES.map(r => `<option value="${r.key}" ${r.key === role.key ? 'selected' : ''}>${r.label}</option>`).join('');
  adminGo(view || A_HOME[role.kind]);
}

// 頁面裡的連結（例如總覽點新人卡片）直接呼叫 mGo／pGo 換頁時，左側選單也要跟著標示目前頁面
const aMark = view => document.querySelectorAll('.m-side [data-view]').forEach(b => { if (b.dataset.view === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
const aRawMGo = mGo, aRawPGo = pGo;
mGo = (view, ...rest) => { const r = aRawMGo(view, ...rest); if (M_VIEWS[view]) aMark(view); return r; };
pGo = (view, ...rest) => { const r = aRawPGo(view, ...rest); if (P_VIEWS[view]) aMark(view); return r; };
document.querySelectorAll('.m-side [data-view]').forEach(b => b.addEventListener('click', () => adminGo(b.dataset.view)));
document.getElementById('a-role').addEventListener('change', e => {
  // 12/28：切換身分前也要提醒還沒存的修改；按取消就留在原本的身分
  if (aRole().kind === 'pm' && pHasWork()) {
    if (!confirm('有還沒存的修改，離開後會不見。確定要離開嗎？')) { e.target.value = aRole().key; return; }
    pDropWork();
  }
  aApplyRole(aSetRole(e.target.value));
});
document.getElementById('m-reset')?.addEventListener('click', () => { mResetDemo(); aApplyRole(aRole()); });
// 其他分頁（新人 APP、另一個後台分頁）更新資料時自動刷新；輸入中不打斷
window.addEventListener('storage', e => {
  if (!e.key || !e.key.startsWith('sinyi-')) return;
  const el = document.activeElement;
  if (el && /INPUT|TEXTAREA|SELECT/.test(el.tagName) && el.closest('#m-main')) return;
  if (aRole().kind === 'pm') pRender(); else mRender();
});
aApplyRole(aSetRole(aRole().key), location.hash.slice(1));
