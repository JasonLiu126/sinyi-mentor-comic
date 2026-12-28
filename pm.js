/* =========================================================
   PM 後台（Web；與店長後台同一個網址 admin.html，依登入身分顯示不同選單）
   依《PM 後台 PRD v1.0（12/3）》第一批：
   - 任務內容：新增、修改、上下架、職業版本、待派順序、Excel（CSV）匯入
   - 適性測驗：題目與選項的新增、刪除、修改（計分固定）；一次的修改合成一張變更單
   - 系統參數：任務庫數量、店長派發上限、金幣上限、各難度金幣範圍
   - PO 核准：所有修改存草稿 → 送 PO 核准 → 核准即生效；PO 可以核准自己送的
   - 第二批（版本還原）、第三批（使用統計）先放在「之後批次」預覽
   - PM／PO 名單由後端統一的管理權限功能維護，不在後台
   - 尚未接資料庫：存在 localStorage；示範身分正式版由 SSO 判斷
   ========================================================= */
const P_VIEW_KEY = 'sinyi-v4-pm-view';
const P_STAFF = [{ emp: '000101', role: 'PM' }, { emp: '000201', role: 'PO' }]; // 示範員編（虛構）
const P_STATUS = { draft: '草稿', pending: '待 PO 核准', approved: '已核准', returned: '已退回' };
const P_TAB_NAMES = { 'tab-lobby': '主城', 'tab-tasks': '任務', 'tab-academy': '試煉／對練', 'tab-map': '冒險地圖', 'tab-handbook': '角色', 'tab-showcase': '夥伴' };
const P_FACETS = { start: '啟動意願', cost: '能接受的代價', natural: '自然傾向／促成優勢', strength: '自認優勢', resource: '現有資源', rhythm: '工作節奏', worst: '最不想做' };
const P_QTYPES = { top2: '選前 2 名', single: '單選', multi: '多選', worst: '最不想做' };
// 後台能選的作答方式：配合新人 APP 現有的四種題型與計分（B-07），標示新人看到的題型與分數
// 12/28：PM 不能改計分規則，選單只寫作答方式，分數只在唯讀的「計分規則」說明
const P_QTYPES_EDIT = { ...P_QTYPES };
const P_HEAD_MAX = 10; // 選項小標字數上限
// 作答提示依作答方式固定帶入，PM 不用填
const P_QHINT = { top2: '請依順序選出第 1、2 名：', single: '請單選一項：', multi: '可複選，都不符合也可以直接下一題：', worst: '請單選一項：' };
const P_FREQ = { once: '單次', daily: '每天重複' };
const P_DESC_MAX = 500; // 任務內容字數上限（12/7 定案 Q8）
// 示範新人的統計（虛構資料；正式版由後端彙整全公司新人）
const P_DEMO_STATS = [
  { name: '林予晴', branch: '信義松仁店', sessions: 42, minutes: 615, accepted: 14, done: 10, active: 3, ended: 1, workH: 30, waitH: 20, practice: 9, passRate: 78, avgScore: 16.2 },
  { name: '陳柏宇', branch: '大安敦南店', sessions: 18, minutes: 240, accepted: 7, done: 4, active: 3, ended: 0, workH: 41, waitH: 35, practice: 3, passRate: 33, avgScore: 12.7 },
  { name: '張雅婷', branch: '大安敦南店', sessions: 77, minutes: 1290, accepted: 22, done: 19, active: 2, ended: 1, workH: 22, waitH: 15, practice: 15, passRate: 87, avgScore: 17.4 },
  { name: '黃俊傑', branch: '松山民生店', sessions: 5, minutes: 52, accepted: 2, done: 1, active: 1, ended: 0, workH: 18, waitH: 9, practice: 1, passRate: 0, avgScore: 11 }
];
let pView = 'home';
let pEditing = null;       // { target } 修改既有任務；{ isNew: true } 新增任務
let pFilter = { route: '', career: '', active: '', q: '' };
let pPage = 1;             // 任務列表目前第幾頁
const P_PAGE = 50;         // 任務列表每頁筆數（任務會到幾百個）
let pImport = null;        // 匯入檢查結果 { name, rows: [{ line, ok, errors, item }] }
let pOrderWork = null;     // 待派順序編輯中
let pOrderRoute = 'dev';   // 調整順序：目前排哪一條路線
let pOrderQ = '';          // 調整順序：搜尋
let pOrderSel = new Set(); // 調整順序：勾選的任務
let pOrderFlash = [];      // 剛移動過的任務（標亮一下）
let pTaskPanel = null;     // 任務頁目前打開的區塊：null 列表、order 調整順序、import 匯入
let pShowChanges = false;  // 是否展開「我的草稿與送審」
let pQuizWork = null;      // 適性測驗編輯中的整份題庫
let pQuizEdit = null;      // 正在改第幾題（pQuizWork 的索引）
let pQuizBackup = null;    // 改題前的備份，按「取消」時還原
let pParamsChangeId = null; // 正在繼續修改的系統參數草稿
let pOrderChangeId = null;  // 正在繼續修改的待派順序草稿
let pQuizChangeId = null;  // 正在編輯的測驗草稿（null＝新的變更單）

const pEsc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pTime = iso => iso ? new Date(iso).toLocaleString('zh-TW', { hour12: false, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
const pJson = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
const pPanel = (title, en, body, extra = '') => `<section class="m-panel"><header class="m-panel-head"><h2 class="m-serif">${title}</h2>${extra}</header>${body}</section>`;
const pEmpty = text => `<p class="m-empty">${text}</p>`;
const pAbilities = list => (list || []).map(([, k, w]) => `${v4cSkillLabel(k)} ${Math.round(w * 100)}%`).join('、');
const pRule = t => t.mode === 'report' ? `📊 ${pEsc(v4cRuleText(t.trips, t.min))}` : t.native ? '👑 D1 社區勘查（店長審核）' : '👑 店長審核';
const pClone = v => JSON.parse(JSON.stringify(v));
function pToast(text) {
  const el = document.getElementById('m-toast');
  el.textContent = text;
  el.classList.add('is-show');
  clearTimeout(pToast.t);
  pToast.t = setTimeout(() => el.classList.remove('is-show'), 2800);
}

/* ---------- 目前身分 ---------- */
const pState = () => v4cLoad();
function pMe() {
  const saved = pJson(P_VIEW_KEY, {});
  return P_STAFF.find(s => s.emp === saved.emp) || P_STAFF[0];
}
const pIsPO = () => pMe().role === 'PO';

/* ---------- 變更單 ---------- */
const P_OPEN = ['draft', 'pending', 'returned'];
function pNewChange(fields) {
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), status: 'draft', createdBy: pMe().emp, createdAt: new Date().toISOString(), ...fields };
}
// 同一個對象同時只能有一張未完成的變更單（RE-05）
function pOpenFor(state, type, target) {
  return state.changes.find(c => P_OPEN.includes(c.status) && (
    (type === 'task' && ((c.type === 'task' && c.target === target) || (c.type === 'import' && (c.items || []).some(it => it.target === target)))) ||
    (type !== 'task' && c.type === type)));
}
const pTaskTitle = (id, pub = v4cPublished()) => pub.tasks[id]?.title || V4C_BASE_TASKS[id]?.title || id;
const pTaskName = (id, pub = v4cPublished()) => `${v4cTaskNo(pub.tasks[id])} ${pTaskTitle(id, pub)}`.trim();
function pTarget(c) {
  if (c.type === 'task') return c.isNew && c.status !== 'approved' ? `新增任務・${pEsc(c.after.title)}` : `任務・${pEsc(c.isNew ? pTaskName(c.target) : pTaskName(c.target))}`;
  if (c.type === 'import') return `Excel 匯入・${pEsc(c.fileName || '')}`;
  if (c.type === 'order') return '待派順序';
  if (c.type === 'quiz') return '適性測驗題目';
  if (c.type === 'params') return '系統參數';
  return '版本還原';
}
const P_FIELD = { route: '路線', careers: '適用類型', title: '任務標題', desc: '任務內容', mode: '判定方式', trips: '日報行程', min: '門檻（筆）', hint: '提交提示文字', reviewNote: '審核說明（給店長）', tier: '難度', coins: '金幣', exp: '經驗值', abilities: '成長能力', freq: '頻率', startAt: '開始日期', endAt: '結束日期', active: '上架狀態', tierCoins: '各難度金幣（預設／範圍）', tierExp: '各難度經驗值（預設／範圍）' };
const P_PARAM_FIELD = { ...V4C_PARAM_NAMES, tierCoins: '各難度金幣（預設／範圍）', tierExp: '各難度經驗值（預設／範圍）' };
function pShow(k, v, isParam) {
  if (isParam) return (k === 'tierCoins' || k === 'tierExp') && v ? Object.entries(v).map(([t, [d, lo, hi]]) => `${V4C_TIERS[t][0]} ${d}（${lo}～${hi}）`).join('、') : v ?? '—';
  if (k === 'careers' && (!v || !v.length)) return '全部類型';
  if (v === undefined || v === null || v === '') return '—';
  if (k === 'abilities') return pAbilities(v);
  if (k === 'mode') return v === 'report' ? '日報表判定' : '店長審核';
  if (k === 'trips') return (v || []).map(v4cTripLabel).join('、') || '—';
  if (k === 'tier') return V4C_TIERS[v]?.[0] || v;
  if (k === 'route') return V4C_ROUTES[v] || v;
  if (k === 'careers') return v4cCareersText(v);
  if (k === 'freq') return P_FREQ[v] || v;
  if (k === 'active') return v === false ? '下架' : '上架';
  if (k === 'tierCoins' || k === 'tierExp') return Object.entries(v).map(([t, [d, lo, hi]]) => `${V4C_TIERS[t][0]} ${d}（${lo}～${hi}）`).join('、');
  return v;
}
function pDiffTable(before, after, isParam) {
  const label = isParam ? P_PARAM_FIELD : P_FIELD;
  const rows = Object.keys(after).filter(k => JSON.stringify(before?.[k]) !== JSON.stringify(after[k]));
  return rows.length ? `<table class="m-table"><thead><tr><th>欄位</th><th>原本</th><th>改成</th></tr></thead><tbody>${rows.map(k => `<tr><td>${label[k] || k}</td><td>${pEsc(pShow(k, before?.[k], isParam))}</td><td><b>${pEsc(pShow(k, after[k], isParam))}</b></td></tr>`).join('')}</tbody></table>` : '<p class="m-muted">沒有實際差異</p>';
}
function pQuizDiff(before, after) {
  const b = new Map(before.map(q => [q.id, q])), a = new Map(after.map(q => [q.id, q]));
  const lines = [];
  after.forEach((q, i) => {
    const old = b.get(q.id);
    const label = `第 ${i + 1} 題（${q.part === 'dev' ? '開發' : '銷售'}・${P_QTYPES[q.type] || q.type}）`;
    if (!old) return lines.push(`<li><b>新增</b> ${label}：${pEsc(q.title)}</li>`);
    const changed = [['part', '題目類型'], ['type', '作答方式'], ['title', '題目內容'], ['options', '選項']].filter(([k]) => JSON.stringify(old[k]) !== JSON.stringify(q[k])).map(([, l]) => l);
    if (changed.length) lines.push(`<li><b>修改</b> ${label}：${changed.join('、')}${changed.includes('題目內容') ? `<br><small class="m-muted">原本：${pEsc(old.title)}</small><br><small>改成：${pEsc(q.title)}</small>` : ''}${changed.includes('選項') ? `<br><small>選項：${q.options.map(o => `${pEsc(v4qHead(q, o))}：${pEsc(v4qText(o))}（${V4C_TYPE_NAMES[o.key]}）`).join('／')}</small>` : ''}</li>`);
  });
  before.forEach(q => { if (!a.has(q.id)) lines.push(`<li><b>刪除</b> 原第 ${before.indexOf(q) + 1} 題：${pEsc(q.title)}</li>`); });
  return lines.length ? `<ul class="p-diff-list">${lines.join('')}</ul>` : '<p class="m-muted">沒有實際差異</p>';
}
function pOrderDiff(before, after) {
  const pub = v4cPublished();
  const lines = Object.keys(V4C_ROUTES).flatMap(r => { const b = before[r] || [], a = after[r] || []; return pMovedIds(b, a).map(id => `<tr><td>${V4C_ROUTES[r]}</td><td class="p-no">${pEsc(v4cTaskNo(pub.tasks[id]))}</td><td>${pEsc(pTaskTitle(id, pub))}</td><td>第 ${b.indexOf(id) + 1} → <b>第 ${a.indexOf(id) + 1}</b></td></tr>`); });
  return lines.length ? `<p>移動了 <b>${lines.length}</b> 個任務，其他任務的先後不變。</p><div class="m-table-wrap"><table class="m-table"><thead><tr><th>路線</th><th>編號</th><th>任務</th><th>位置</th></tr></thead><tbody>${lines.join('')}</tbody></table></div>` : '<p class="m-muted">沒有實際差異</p>';
}
function pDiff(c) {
  if (c.type === 'restore') return `<p>還原到第 ${c.restoreTo} 版的完整內容</p>`;
  if (c.type === 'quiz') return pQuizDiff(c.before || [], c.after || []);
  if (c.type === 'order') return pOrderDiff(c.before || {}, c.after || {});
  if (c.type === 'import') {
    const add = c.items.filter(it => it.isNew).length;
    return `<p>新增 <b>${add}</b> 筆、修改 <b>${c.items.length - add}</b> 筆</p><details class="m-advanced"><summary>展開每一筆</summary>${c.items.map(it => `<div class="p-import-item"><b>${it.isNew ? '新增' : `修改 ${pEsc(it.target)}`}・${pEsc(it.after.title)}</b>${it.isNew ? pDiffTable({}, it.after) : pDiffTable(it.before, it.after)}</div>`).join('')}</details>`;
  }
  if (c.type === 'task' && c.isNew) return pDiffTable({}, c.after);
  return pDiffTable(c.before, c.after, c.type === 'params');
}
function pChangeCard(c, actions) {
  return `<article class="m-card" data-change="${c.id}">
    <div class="m-card-top"><span class="m-tag ${c.status === 'approved' ? 'is-teal' : c.status === 'pending' ? 'is-gold' : c.status === 'returned' ? 'is-red' : ''}">${P_STATUS[c.status]}</span><b class="m-serif">${pTarget(c)}</b><small>${pEsc(c.createdBy)}・${pTime(c.submittedAt || c.createdAt)}</small></div>
    ${c.note ? `<p class="m-muted">修改原因：${pEsc(c.note)}</p>` : ''}${pDiff(c)}${c.feedback ? `<p class="m-alert">PO 退回原因：${pEsc(c.feedback)}</p>` : ''}${actions || ''}</article>`;
}
// 我的草稿與送審（RB-16）：平常只顯示一行提示，點「查看」才展開卡片；草稿與被退回的可以再送出或刪除
function pMyChanges(state, types) {
  const list = state.changes.filter(c => P_OPEN.includes(c.status) && types.includes(c.type) && c.createdBy === pMe().emp); // 12/7：只列自己送的
  if (!list.length) return '';
  const n = s => list.filter(c => c.status === s).length;
  const parts = [['draft', '張草稿'], ['pending', '張等 PO 核准'], ['returned', '張被退回']].filter(([s]) => n(s)).map(([s, l]) => `<b class="${s === 'returned' ? 'p-bad' : ''}">${n(s)}</b> ${l}`);
  const bar = `<div class="p-banner">我的送審：${parts.join('、')}<button type="button" class="m-btn-ghost" data-toggle-changes>${pShowChanges ? '收起' : '查看'}</button></div>`;
  if (!pShowChanges) return bar;
  return bar + pPanel('我的草稿與送審', 'CHANGES', list.map(c => pChangeCard(c, c.status === 'pending' ? '<p class="m-muted">等待 PO 核准中。</p>' : `<div class="m-actions"><button type="button" class="m-btn-gold" data-submit="${c.id}">${c.status === 'returned' ? '重新送 PO 核准' : '送 PO 核准'}</button>${c.type === 'quiz' ? `<button type="button" class="m-btn-ghost" data-quiz-edit="${c.id}">繼續修改</button>` : c.type === 'task' ? `<button type="button" class="m-btn-ghost" data-task-draft="${c.id}">繼續修改</button>` : ['params', 'order'].includes(c.type) ? `<button type="button" class="m-btn-ghost" data-resume="${c.id}">繼續修改</button>` : ''}<button type="button" class="m-btn-ghost" data-drop="${c.id}">刪除</button></div>${c.type === 'import' ? '<p class="m-muted">匯入單要改內容，請刪除後重新上傳檔案。</p>' : ''}`)).join(''));
}

/* ---------- 任務：驗證（表單與匯入共用） ---------- */
function pValidateTask(t, params) {
  const errors = [];
  if (!V4C_ROUTES[t.route]) errors.push('路線必選');
  if (t.route === 'com' && (t.careers || []).length) errors.push('冒險基本功是全部人通用，不能指定類型');
  if (t.careers && t.careers.none) errors.push('適用類型至少選一種');
  if ((t.careers || []).some(code => !v4cCareerOptions(t.route).includes(code.split(':')[0]) || !(V4C_CAREERS[code.split(':')[0]] || {})[code.split(':')[1]])) errors.push('適用類型和路線不符');
  if (!t.title) errors.push('任務標題必填'); else if (t.title.length > 40) errors.push('任務標題最多 40 字');
  if (!t.desc) errors.push('任務內容必填'); else if (t.desc.length > P_DESC_MAX) errors.push(`任務內容最多 ${P_DESC_MAX} 字`);
  if (!t.native && !['report', 'manager'].includes(t.mode)) errors.push('判定方式必選');
  if (t.mode === 'report' && !t.native) {
    if (!(t.trips || []).length) errors.push('日報表判定至少選一組行程');
    const valid = new Set(V4C_TRIP.flatMap(([item, modes]) => Object.entries(modes).flatMap(([m, acts]) => [`${item}|${m}|*`, ...acts.map(a => `${item}|${m}|${a}`)])));
    (t.trips || []).filter(k => !valid.has(k)).forEach(k => errors.push(`行程代碼不存在：${k}`));
    if (!(t.min >= 1 && t.min <= 99)) errors.push('門檻需為 1～99 筆');
  }
  if (!V4C_TIERS[t.tier]) errors.push('難度必選小、中、大');
  else {
    const [, lo, hi] = (params.tierCoins || V4C_TIER_COINS)[t.tier];
    if (!Number.isInteger(t.coins) || t.coins < lo || t.coins > hi) errors.push(`金幣要在 ${lo}～${hi} 之間（${V4C_TIERS[t.tier][0]}難度）`);
    const [, elo, ehi] = (params.tierExp || V4C_TIER_EXP)[t.tier];
    if (!Number.isInteger(t.exp) || t.exp < elo || t.exp > ehi) errors.push(`經驗值要在 ${elo}～${ehi} 之間（${V4C_TIERS[t.tier][0]}難度）`);
  }
  const ab = t.abilities || [];
  if (!ab.length || ab.length > 3) errors.push('成長能力 1～3 項');
  if (new Set(ab.map(a => a[1])).size !== ab.length) errors.push('成長能力不可重複');
  const total = Math.round(ab.reduce((s, a) => s + a[2] * 100, 0));
  if (ab.length && total !== 100) errors.push(`能力權重合計需為 100%（目前 ${total}%）`);
  if (ab.some(a => Math.round(a[2] * 100) % 10)) errors.push('能力權重以 10% 為單位');
  if (t.freq === 'daily' && t.startAt && t.endAt && t.endAt < t.startAt) errors.push('結束日期不可早於開始日期');
  return errors;
}

/* ---------- 任務內容 ---------- */
function pTasksView() {
  const state = pState();
  const pub = v4cPublished(state);
  const q = pFilter.q.trim().toLowerCase();
  const hit = t => !q || `${v4cTaskNo(t)} ${t.title}`.toLowerCase().includes(q);
  const routeKeys = Object.keys(V4C_ROUTES);
  const pos = id => (pub.order[pub.tasks[id].route] || []).indexOf(id);
  const rows = Object.entries(pub.tasks).filter(([, t]) => (!pFilter.route || t.route === pFilter.route) && (!pFilter.career || !(t.careers || []).length || t.careers.includes(pFilter.career)) && (!pFilter.active || String(t.active !== false) === pFilter.active) && hit(t))
    .sort(([a, ta], [b, tb]) => routeKeys.indexOf(ta.route) - routeKeys.indexOf(tb.route) || pos(a) - pos(b));
  const pages = Math.max(1, Math.ceil(rows.length / P_PAGE));
  if (pPage > pages) pPage = pages;
  const pageRows = rows.slice((pPage - 1) * P_PAGE, pPage * P_PAGE);
  const draft = pEditing?.changeId ? state.changes.find(c => c.id === pEditing.changeId) : null; // 12/7：繼續修改草稿／被退回的單
  const editor = pEditing ? pTaskEditor(pEditing.isNew ? null : pEditing.target, draft ? (draft.isNew ? { ...v4cDefaults(), min: 1, ...draft.after } : { ...pub.tasks[pEditing.target], ...draft.after }) : pEditing.isNew ? { ...v4cDefaults(), route: pEditing.route || 'dev', mode: 'manager', tier: 'S', coins: (pub.params.tierCoins || V4C_TIER_COINS).S[0], exp: (pub.params.tierExp || V4C_TIER_EXP).S[0], abilities: [], min: 1 } : pub.tasks[pEditing.target], pub.params) : '';
  const pendingNew = state.changes.filter(c => c.type === 'task' && c.isNew && P_OPEN.includes(c.status) && (!pFilter.route || c.after.route === pFilter.route) && hit(c.after));
  const head = `<div class="m-title"><h1 class="m-serif">任務內容</h1><p>改完送 PO 核准，核准後立即生效。</p></div>`;
  // 一次只做一件事：編輯、調整順序、匯入時只顯示那一塊
  if (pEditing) return head + editor;
  if (pTaskPanel === 'order') return head + pOrderPanel(state, pub);
  if (pTaskPanel === 'import') return head + pImportPanel(state);
  const sub = t => `${V4C_ROUTES[t.route]}・${t.route === 'com' ? '全部人通用' : pEsc(v4cCareersText(t.careers).replace(/開發・|銷售・/g, ''))}`;
  const mark = t => t.mode === 'report' ? '<span class="p-mode">日報表</span>' : '<span class="p-mode">店長審核</span>';
  // 篩選統一用同一種按鈕、由上往下：路線 → 類型（只在選了開發或銷售時出現，只列該路線的類型）→ 狀態
  const pills = (key, label, opts) => `<div class="p-filter-row"><span class="p-filter-label">${label}</span><div class="p-pills" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button type="button" data-pill="${key}" data-value="${v}" aria-pressed="${pFilter[key] === v}">${l}</button>`).join('')}</div></div>`;
  const careerRow = ['dev', 'sal'].includes(pFilter.route) ? pills('career', '類型', [['', '全部'], ...Object.entries(V4C_CAREERS[pFilter.route]).map(([c, n]) => [`${pFilter.route}:${c}`, n])]) : '';
  return `<div class="m-title p-title-row"><div><h1 class="m-serif">任務內容</h1><p>改完送 PO 核准，核准後立即生效。</p></div>
      <div class="p-head-actions"><button type="button" class="m-btn-gold" data-new-task>＋ 新增任務</button><button type="button" class="m-btn-ghost" data-panel="order">調整順序</button><button type="button" class="m-btn-ghost" data-panel="import">Excel 匯入</button></div></div>
    ${pMyChanges(state, ['task', 'import', 'order'])}
    <div class="p-filters">
      ${pills('route', '路線', [['', '全部'], ...Object.entries(V4C_ROUTES).map(([k, l]) => [k, l.replace('路線', '')])])}
      ${careerRow}
      ${pills('active', '狀態', [['', '全部'], ['true', '上架'], ['false', '下架']])}
      <div class="p-filter-row"><span class="p-filter-label">搜尋</span><input type="search" id="p-task-q" placeholder="編號或標題，例如 開003" value="${pEsc(pFilter.q)}"></div>
    </div>
    <p class="m-muted p-count">共 ${rows.length} 個任務${pendingNew.length ? `，另有 ${pendingNew.length} 個新增中` : ''}</p>
    <div class="m-table-wrap"><table class="m-table p-task-table"><thead><tr><th>編號</th><th>任務</th><th title="在該路線第幾個派">派發順序</th><th>判定</th><th>難度</th><th>狀態</th><th></th></tr></thead><tbody>
      ${pPage === 1 ? pendingNew.map(c => `<tr class="is-new"><td class="p-no">—</td><td><b>${pEsc(c.after.title)}</b><br><small class="m-muted">${sub(c.after)}</small></td><td>—</td><td>${mark(c.after)}</td><td>${V4C_TIERS[c.after.tier][0]}</td><td><span class="m-tag is-gold">新增・${P_STATUS[c.status]}</span></td><td></td></tr>`).join('') : ''}
      ${pageRows.map(([id, t]) => { const open = pOpenFor(state, 'task', id); return `<tr class="${t.active === false ? 'is-off' : ''}"><td class="p-no">${pEsc(v4cTaskNo(t))}</td><td><b>${pEsc(t.title)}</b><br><small class="m-muted">${sub(t)}</small></td><td>${pos(id) + 1}</td><td>${mark(t)}</td><td>${V4C_TIERS[t.tier][0]}</td><td>${t.active === false ? '<span class="m-tag is-red">下架</span>' : '<span class="m-tag is-teal">上架</span>'}</td>
        <td>${open ? `<span class="m-tag is-gold">${P_STATUS[open.status]}</span>${open.type === 'task' && ['draft', 'returned'].includes(open.status) && open.createdBy === pMe().emp ? ` <button type="button" class="m-btn-ghost" data-task-draft="${open.id}">繼續修改</button>` : ''}` : `<button type="button" class="m-btn-ghost" data-edit-task="${id}">修改</button>`}</td></tr>`; }).join('') || `<tr><td colspan="7" class="m-muted">沒有符合的任務</td></tr>`}
    </tbody></table></div>
    ${pages > 1 ? `<div class="p-pager"><button type="button" class="m-btn-ghost" data-page="${pPage - 1}" ${pPage > 1 ? '' : 'disabled'}>‹ 上一頁</button><span>第 ${pPage} / ${pages} 頁（每頁 ${P_PAGE} 筆）</span><button type="button" class="m-btn-ghost" data-page="${pPage + 1}" ${pPage < pages ? '' : 'disabled'}>下一頁 ›</button></div>` : ''}`;
}
// 適用類型：列表用的標籤、編輯用的勾選框（空陣列＝全部類型，編輯時全部打勾）
function pCareerChips(list) {
  if (!list || !list.length) return '<span class="m-muted">全部類型</span>';
  return list.map(code => `<span class="p-chip">${pEsc(v4cCareerLabel(code))}</span>`).join('');
}
function pCareerChecks(route, list) {
  const all = !list || !list.length;
  if (!v4cCareerOptions(route).length) return '<p class="m-muted">冒險基本功是全部人通用，會派給所有類型的新人。</p>';
  return v4cCareerOptions(route).map(p => `<div class="p-career-row"><b>${p === 'dev' ? '開發' : '銷售'}</b><label class="m-check p-check-all"><input type="checkbox" data-career-all="${p}" ${all || Object.keys(V4C_CAREERS[p]).every(c => list.includes(`${p}:${c}`)) ? 'checked' : ''}>全選</label>${Object.entries(V4C_CAREERS[p]).map(([c, n]) => `<label class="m-check"><input type="checkbox" name="careers" value="${p}:${c}" ${all || list.includes(`${p}:${c}`) ? 'checked' : ''}>${n}</label>`).join('')}</div>`).join('');
}
function pTaskEditor(id, t, params) {
  const isNew = !id;
  const coins = params.tierCoins || V4C_TIER_COINS;
  const exps = params.tierExp || V4C_TIER_EXP;
  const skillOptions = sel => `<option value="">（不選）</option>${Object.entries(V4C_SKILLS).map(([gk, g]) => `<optgroup label="${g.label}">${Object.entries(g.items).map(([k, n]) => `<option value="${gk}:${k}" ${sel === `${gk}:${k}` ? 'selected' : ''}>${n}（${g.label}）</option>`).join('')}</optgroup>`).join('')}`;
  const ab = [0, 1, 2].map(i => t.abilities?.[i]);
  // 12/4：所有欄位放同一層，不再收進「進階設定」
  return pPanel(isNew ? '新增任務' : `修改：${pEsc(t.title)}`, 'EDIT', `<form id="p-task-form" class="m-assign-form" data-target="${id || ''}">
    ${isNew ? `<label class="m-field">路線<select name="route">${Object.entries(V4C_ROUTES).map(([k, l]) => `<option value="${k}" ${t.route === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : `<p class="m-muted">${V4C_ROUTES[t.route]}・編號 ${pEsc(v4cTaskNo(t))}</p>`}
    <fieldset class="m-field"><legend>派給哪些類型的新人（可複選）</legend><div data-careers>${pCareerChecks(t.route, t.careers)}</div></fieldset>
    <label class="m-field">任務標題（最多 40 字）<input name="title" required maxlength="40" value="${pEsc(t.title)}"></label>
    <label class="m-field">任務內容（給新人看的說明）<textarea name="desc" rows="3" required maxlength="${P_DESC_MAX}">${pEsc(t.desc)}</textarea></label>
    ${t.native ? '<p class="m-muted">社區勘查沿用既有流程（店長審核），判定方式不可修改。</p>' : `<fieldset class="m-field"><legend>怎麼算完成</legend>
      <label class="m-check"><input type="radio" name="mode" value="report" ${t.mode === 'report' ? 'checked' : ''}>📊 日報表自動判定</label>
      <label class="m-check"><input type="radio" name="mode" value="manager" ${t.mode === 'manager' ? 'checked' : ''}>👑 店長審核</label></fieldset>
    <div class="m-report-rule" ${t.mode === 'report' ? '' : 'hidden'}><fieldset class="m-field"><legend>日報上有這些行程就算一筆</legend>${v4cTripPickerHTML('trips', t.trips || [])}</fieldset>
      <label class="m-field">需要幾筆（從派入當天起累計）<input type="number" name="min" min="1" max="99" value="${t.min || 1}"></label></div>
    <div class="m-manager-rule" ${t.mode === 'manager' ? '' : 'hidden'}>
      <label class="m-field">給新人的提交提示（選填）<input name="hint" maxlength="100" value="${pEsc(t.hint)}" placeholder="例如：用文字說明你做了什麼、看到什麼"></label>
      <label class="m-field">給店長的審核說明（選填）<input name="reviewNote" maxlength="200" value="${pEsc(t.reviewNote)}" placeholder="例如：確認有寫出三個具體問題即可核可"></label></div>`}
    <div class="m-form-row p-row3">
      <label class="m-field">難度<select name="tier">${Object.entries(V4C_TIERS).map(([k, [n]]) => `<option value="${k}" ${t.tier === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="m-field"><span>經驗值（範圍 <span data-exp-range>${exps[t.tier][1]}～${exps[t.tier][2]}</span>）</span><input type="number" name="exp" inputmode="numeric" value="${t.exp ?? exps[t.tier][0]}"></label>
      <label class="m-field"><span>金幣（範圍 <span data-coin-range>${coins[t.tier][1]}～${coins[t.tier][2]}</span>）</span><input type="number" name="coins" inputmode="numeric" value="${t.coins ?? coins[t.tier][0]}"></label>
    </div>
    <fieldset class="m-field"><legend>成長能力（最多 3 項，合計 100%）</legend>${ab.map((a, i) => `<div class="m-ability-row"><select name="ability${i}">${skillOptions(a ? `${a[0]}:${a[1]}` : '')}</select><input type="number" name="weight${i}" min="0" max="100" step="10" value="${a ? Math.round(a[2] * 100) : 0}"><span>%</span></div>`).join('')}</fieldset>
    <div class="m-form-row">
      <label class="m-field">頻率<select name="freq">${Object.entries(P_FREQ).map(([k, l]) => `<option value="${k}" ${t.freq === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="m-field">上架狀態<select name="active"><option value="true" ${t.active !== false ? 'selected' : ''}>上架</option><option value="false" ${t.active === false ? 'selected' : ''}>下架</option></select></label>
    </div>
    <div class="m-form-row p-daily" ${t.freq === 'daily' ? '' : 'hidden'}>
      <label class="m-field">開始日期<input type="date" name="startAt" value="${pEsc(t.startAt)}"></label>
      <label class="m-field">結束日期（空白＝一直重複）<input type="date" name="endAt" value="${pEsc(t.endAt)}"></label>
    </div>
    <label class="m-field">修改原因（給 PO 看，選填）<input name="note" maxlength="100" placeholder="例如：新人反映門檻太高"></label>
    <div class="m-actions"><button type="submit" class="m-btn-gold" data-mode="pending">送 PO 核准</button><button type="submit" class="m-btn-ghost" data-mode="draft">存草稿</button><button type="button" class="m-btn-ghost" data-cancel-edit>取消</button></div></form>`);
}
function pReadTaskForm(form, before) {
  const data = new FormData(form);
  const route = before?.route || String(data.get('route'));
  const abilities = [0, 1, 2].map(i => [String(data.get('ability' + i) || ''), Number(data.get('weight' + i)) || 0]).filter(([a, w]) => a && w > 0).map(([a, w]) => { const [g, k] = a.split(':'); return [g, k, w / 100]; });
  const picked = data.getAll('careers').map(String);
  const allCodes = v4cCareerOptions(route).flatMap(p => Object.keys(V4C_CAREERS[p]).map(c => `${p}:${c}`));
  const careers = picked.length === allCodes.length ? [] : picked;
  if (allCodes.length && !picked.length) careers.none = true;
  const t = { route, careers, title: String(data.get('title') || '').trim(), desc: String(data.get('desc') || '').trim(), tier: String(data.get('tier')), coins: Number(data.get('coins')) || 0, exp: Number(data.get('exp')) || 0, abilities, freq: String(data.get('freq')), active: data.get('active') === 'true' };
  t.startAt = t.freq === 'daily' ? String(data.get('startAt') || '') : '';
  t.endAt = t.freq === 'daily' ? String(data.get('endAt') || '') : '';
  if (before?.native) { t.native = true; t.mode = before.mode; }
  else {
    t.mode = String(data.get('mode') || '');
    if (t.mode === 'report') { try { t.trips = JSON.parse(String(data.get('trips') || '[]')); } catch { t.trips = []; } t.min = parseInt(data.get('min'), 10) || 0; }
    else { t.hint = String(data.get('hint') || '').trim(); t.reviewNote = String(data.get('reviewNote') || '').trim(); }
  }
  return { t, note: String(data.get('note') || '').trim() };
}
function pSubmitTask(form, mode) {
  const id = form.dataset.target;
  const pub = v4cPublished();
  const before = id ? pub.tasks[id] : null;
  const { t, note } = pReadTaskForm(form, before);
  const errors = pValidateTask(t, pub.params);
  if (errors.length) return pToast(errors[0]);
  const state = pState();
  const draft = pEditing?.changeId ? state.changes.find(c => c.id === pEditing.changeId && ['draft', 'returned'].includes(c.status)) : null;
  if (draft) { // 12/7：繼續修改既有草稿，更新同一張單
    const after = draft.isNew ? t : Object.fromEntries(Object.keys(t).filter(k => JSON.stringify(t[k]) !== JSON.stringify(before[k] ?? v4cDefaults()[k])).map(k => [k, t[k]]));
    if (!Object.keys(after).length) return pToast('內容沒有修改');
    Object.assign(draft, { after, note, status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null });
    if (!draft.isNew) draft.before = Object.fromEntries(Object.keys(after).map(k => [k, before[k]]));
    v4cSave(state); pEditing = null; pToast(mode === 'pending' ? '已送 PO 核准' : '已更新草稿'); pRender(); return;
  }
  if (id) {
    if (pOpenFor(state, 'task', id)) return pToast('這個任務已有未完成的變更單');
    const after = Object.fromEntries(Object.keys(t).filter(k => JSON.stringify(t[k]) !== JSON.stringify(before[k] ?? v4cDefaults()[k])).map(k => [k, t[k]]));
    if (!Object.keys(after).length) return pToast('內容沒有修改');
    state.changes.push(pNewChange({ type: 'task', target: id, before: Object.fromEntries(Object.keys(after).map(k => [k, before[k]])), after, note, status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null }));
  } else {
    state.changes.push(pNewChange({ type: 'task', isNew: true, target: null, after: t, note, status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null }));
  }
  v4cSave(state);
  pEditing = null;
  pToast(mode === 'pending' ? '已送 PO 核准' : '已存成草稿');
  pRender();
}

/* ---------- 待派順序（RB-13） ----------
   12/4 重做：任務會到幾百個，所以
   - 一次只排一條路線（上方切換），清單在固定高度的框裡捲動，表頭固定
   - 改左邊的「順序」數字就直接移到那個位置；也可以拖曳整列
   - 勾選多個任務可以一起移到最前、最後或第幾位
   - 可以搜尋編號或標題；移動過的任務標出「原第幾」，送審時 PO 只看到真的被移動的任務 */
function pOrderMove(route, ids, pos) {
  const list = pOrderWork[route];
  const moving = list.filter(id => ids.includes(id));
  const rest = list.filter(id => !ids.includes(id));
  const at = Math.max(0, Math.min(pos, rest.length));
  pOrderWork[route] = [...rest.slice(0, at), ...moving, ...rest.slice(at)];
  pOrderFlash = moving;
}
function pOrderPanel(state, pub) {
  const back = '<button type="button" class="m-btn-ghost" data-panel="">← 回任務列表</button>';
  const open = pOpenFor(state, 'order');
  const mineOpen = open && ['draft', 'returned'].includes(open.status) && open.createdBy === pMe().emp;
  if (open && open.id !== pOrderChangeId) return pPanel('調整順序', 'ORDER', `<p class="m-muted">待派順序已有一張${P_STATUS[open.status]}的單，處理完才能再調整。</p><div class="m-actions">${mineOpen ? `<button type="button" class="m-btn-gold" data-resume="${open.id}">繼續修改</button>` : ''}${back}</div>`);
  if (!pOrderWork) pOrderWork = Object.fromEntries(Object.keys(V4C_ROUTES).map(r => [r, [...(pub.order[r] || [])]]));
  const r = pOrderRoute;
  const list = pOrderWork[r] || [];
  const orig = pub.order[r] || [];
  const moved = pMovedIds(orig, list);
  const q = pOrderQ.trim().toLowerCase();
  const shown = list.map((id, i) => [id, i]).filter(([id]) => !q || `${v4cTaskNo(pub.tasks[id])} ${pTaskTitle(id, pub)}`.toLowerCase().includes(q));
  const sel = [...pOrderSel].filter(id => list.includes(id));
  const tabs = `<div class="p-pills" role="group" aria-label="路線">${Object.entries(V4C_ROUTES).map(([k, l]) => { const n = pMovedIds(pub.order[k] || [], pOrderWork[k] || []).length; return `<button type="button" data-order-route="${k}" aria-pressed="${k === r}">${l}（${(pOrderWork[k] || []).length}）${n ? `<b class="p-dot">${n}</b>` : ''}</button>`; }).join('')}</div>`;
  const state1 = t => t?.active === false ? '<span class="m-tag is-red">下架・不派</span>' : t?.freq === 'daily' ? '<span class="m-tag">每天・另外派</span>' : '';
  const rows = shown.map(([id, i]) => { const t = pub.tasks[id]; const was = orig.indexOf(id); return `<tr draggable="true" data-order-row="${id}" class="${t?.active === false || t?.freq === 'daily' ? 'is-off' : ''} ${moved.includes(id) ? 'is-moved' : ''} ${pOrderFlash.includes(id) ? 'is-flash' : ''}">
      <td><input type="checkbox" data-order-pick="${id}" ${pOrderSel.has(id) ? 'checked' : ''} aria-label="選取 ${pEsc(v4cTaskNo(t))}"></td>
      <td><input type="number" class="p-pos" data-order-pos="${id}" value="${i + 1}" min="1" max="${list.length}" inputmode="numeric" aria-label="順序">${moved.includes(id) && was >= 0 ? `<small class="p-was">原 ${was + 1}</small>` : ''}</td>
      <td class="p-grip" title="拖曳調整位置" aria-hidden="true">⠿</td>
      <td class="p-no">${pEsc(v4cTaskNo(t))}</td>
      <td>${pEsc(pTaskTitle(id, pub))}${r !== 'com' && t?.careers?.length ? `<br><small class="m-muted">${pEsc(v4cCareersText(t.careers).replace(/開發・|銷售・/g, ''))}</small>` : ''}</td>
      <td>${state1(t)}</td></tr>`; }).join('');
  return pPanel('調整順序', 'ORDER', `<div class="m-actions p-order-top">${back}</div>
    ${tabs}
    <p class="m-muted">新人的任務庫三條路線輪流派，每條路線由上往下派。灰色的任務（下架、每天重複）不會派入任務庫。<br>改「順序」的數字就會移到那個位置，也可以拖曳整列；勾選多個可以一起移動。</p>
    ${open?.feedback ? `<p class="m-alert">PO 退回原因：${pEsc(open.feedback)}</p>` : ''}
    <div class="p-order-tools"><input type="search" id="p-order-q" placeholder="搜尋編號或標題" value="${pEsc(pOrderQ)}">${q ? `<span class="m-muted">符合 ${shown.length} 筆</span>` : ''}
      ${moved.length ? `<span class="m-muted">這條路線已移動 ${moved.length} 個任務</span><button type="button" class="m-btn-ghost" data-order-reset>還原這條路線</button>` : ''}</div>
    ${sel.length ? `<div class="p-bulk">已選 <b>${sel.length}</b> 個：<button type="button" class="m-btn-ghost" data-order-bulk="top">移到最前</button><button type="button" class="m-btn-ghost" data-order-bulk="bottom">移到最後</button><span>移到第 <input type="number" id="p-bulk-pos" min="1" max="${list.length}" inputmode="numeric"> 位</span><button type="button" class="m-btn-ghost" data-order-bulk="pos">移動</button><button type="button" class="m-btn-ghost" data-order-bulk="clear">取消選取</button></div>` : ''}
    <div class="p-order-scroll"><table class="m-table p-order-table"><thead><tr><th><input type="checkbox" data-order-pick-all ${shown.length && shown.every(([id]) => pOrderSel.has(id)) ? 'checked' : ''} aria-label="全選目前顯示的任務"></th><th>順序</th><th></th><th>編號</th><th>任務</th><th>狀態</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="6" class="m-muted">${q ? '沒有符合的任務' : '這條路線還沒有任務'}</td></tr>`}</tbody></table></div>
    <label class="m-field">修改原因（給 PO 看，選填）<input id="p-order-note" maxlength="100" value="${pEsc(open?.note)}"></label>
    <div class="m-actions"><button type="button" class="m-btn-gold" data-order-save="pending">送 PO 核准</button><button type="button" class="m-btn-ghost" data-order-save="draft">存草稿</button><button type="button" class="m-btn-ghost" data-order-cancel>取消</button></div>`);
}
// 真的被移動的任務：以「最長不變的相對順序」為準，其他人只是被擠動位置，不算移動
function pMovedIds(before, after) {
  const a = after.filter(id => before.includes(id)), b = before.filter(id => after.includes(id));
  const n = a.length, m = b.length;
  if (!n) return [];
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const keep = new Set();
  for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { keep.add(a[i]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return a.filter(id => !keep.has(id));
}
function pSaveOrder(mode) {
  const pub = v4cPublished();
  const before = Object.fromEntries(Object.keys(V4C_ROUTES).map(r => [r, pub.order[r] || []]));
  if (JSON.stringify(before) === JSON.stringify(pOrderWork)) return pToast('順序沒有修改');
  const state = pState();
  const fields = { before, after: pOrderWork, note: document.getElementById('p-order-note')?.value.trim() || '', status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null };
  const exist = pOrderChangeId && state.changes.find(c => c.id === pOrderChangeId && ['draft', 'returned'].includes(c.status));
  if (exist) Object.assign(exist, fields); else state.changes.push(pNewChange({ type: 'order', ...fields }));
  pOrderChangeId = null;
  v4cSave(state);
  pOrderWork = null; pOrderSel = new Set(); pOrderQ = ''; pOrderFlash = [];
  pTaskPanel = null;
  pToast(mode === 'pending' ? '已送 PO 核准' : '已存成草稿');
  pRender();
}

/* ---------- Excel 匯入（RB-15；Excel 另存 CSV 上傳） ---------- */
const P_CSV_COLS = ['任務ID', '編號', '路線', '適用類型', '任務標題', '任務內容', '判定方式', '日報行程', '門檻', '提交提示文字', '審核說明', '難度', '經驗值', '金幣', '能力1', '權重1', '能力2', '權重2', '能力3', '權重3', '頻率', '開始日期', '結束日期', '上架'];
const pCsvCell = v => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function pDownload(name, rows) {
  const csv = rows.map(r => r.map(pCsvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const pRouteName = r => V4C_ROUTES[r];
function pTaskToRow(id, t) {
  const ab = [0, 1, 2].flatMap(i => t.abilities?.[i] ? [v4cSkillLabel(t.abilities[i][1]), Math.round(t.abilities[i][2] * 100)] : ['', '']);
  return [id, v4cTaskNo(t), pRouteName(t.route), (t.careers || []).length ? t.careers.map(v4cCareerLabel).join('、') : '全部', t.title, t.desc, t.mode === 'report' ? '日報表' : '店長審核', (t.trips || []).join('；'), t.mode === 'report' ? t.min : '', t.hint || '', t.reviewNote || '', V4C_TIERS[t.tier][0], t.exp ?? '', t.coins, ...ab, P_FREQ[t.freq] || '單次', t.startAt || '', t.endAt || '', t.active === false ? '否' : '是'];
}
function pTemplate() {
  const pub = v4cPublished();
  pDownload(`任務匯入範本_${v4cToday()}.csv`, [P_CSV_COLS, ...Object.entries(pub.tasks).map(([id, t]) => pTaskToRow(id, t)),
    ['', '', '開發路線', '開發・社區經營型、開發・商圈經營型', '（範例）新增任務的標題', '（範例）任務ID 留空白＝新增', '店長審核', '', '', '用文字說明你做了什麼', '', '小', 20, 150, '地緣深耕（開發）', 100, '', '', '', '', '單次', '', '', '是']]);
  pToast('已下載範本：現有任務都在裡面，改完另存 CSV 上傳；任務ID 留空白＝新增');
}
function pParseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
function pSkillFromLabel(label) {
  label = String(label || '').trim();
  if (!label) return null;
  const hits = [];
  for (const [gk, g] of Object.entries(V4C_SKILLS)) for (const [k, n] of Object.entries(g.items)) if (label === k || label === `${n}（${g.label}）` || label === n) hits.push([gk, k]);
  return hits.length === 1 ? hits[0] : hits.length > 1 ? 'ambiguous' : 'missing';
}
function pCheckImport(fileName, text) {
  const pub = v4cPublished();
  const state = pState();
  const rows = pParseCsv(text);
  const head = (rows.shift() || []).map(h => h.trim());
  const missing = P_CSV_COLS.filter(c => !head.includes(c));
  if (missing.length) return { name: fileName, fatal: `欄位不符合範本，缺少：${missing.join('、')}`, rows: [] };
  const col = (r, name) => String(r[head.indexOf(name)] ?? '').trim();
  const routeOf = Object.fromEntries(Object.entries(V4C_ROUTES).map(([k, l]) => [l, k]));
  const tierOf = Object.fromEntries(Object.entries(V4C_TIERS).map(([k, [n]]) => [n, k]));
  const seen = new Set();
  // 12/7：範本裡標「（範例）」的列、整列空白不匯入
  return { name: fileName, rows: rows.filter(r => r.some(x => String(x).trim()) && !col(r, '任務標題').startsWith('（範例）')).map((r, i) => {
    const errors = [];
    const id = col(r, '任務ID');
    const before = id ? pub.tasks[id] : null;
    if (id && !before) errors.push(`找不到任務 ID ${id}`);
    if (id && seen.has(id)) errors.push('同一個任務 ID 出現兩次'); seen.add(id);
    if (id && pOpenFor(state, 'task', id)) errors.push('這個任務已有未完成的變更單');
    const abilities = [];
    for (const n of [1, 2, 3]) {
      const s = pSkillFromLabel(col(r, '能力' + n));
      if (s === null) continue;
      if (s === 'ambiguous') { errors.push(`能力${n}「${col(r, '能力' + n)}」開發、銷售都有，請寫成「資源盤點（開發）」或「資源盤點（銷售）」`); continue; }
      if (s === 'missing') { errors.push(`能力${n}「${col(r, '能力' + n)}」不存在`); continue; }
      abilities.push([s[0], s[1], (Number(col(r, '權重' + n)) || 0) / 100]);
    }
    const modeText = col(r, '判定方式');
    const t = { route: before?.route || routeOf[col(r, '路線')], title: col(r, '任務標題'), desc: col(r, '任務內容'), tier: tierOf[col(r, '難度')], exp: Number(col(r, '經驗值')) || 0, coins: Number(col(r, '金幣')) || 0, abilities, freq: col(r, '頻率') === '每天重複' || col(r, '頻率') === '每天' ? 'daily' : 'once', active: col(r, '上架') !== '否' };
    if (!before && !routeOf[col(r, '路線')]) errors.push('路線需為開發路線、銷售路線或冒險基本功');
    // 適用類型：「全部」或「開發・社區經營型、銷售・人脈經營型」，開發／銷售任務可只寫類型名稱
    const ct = col(r, '適用類型');
    if (!ct) errors.push('適用類型必填（全部類型請填「全部」）');
    else if (ct !== '全部') t.careers = ct.split(/[、,，;；]/).map(x => x.trim()).filter(Boolean).map(x => { const all = ['dev', 'sal'].flatMap(p => Object.keys(V4C_CAREERS[p]).map(c => `${p}:${c}`)); const hit = all.find(code => v4cCareerLabel(code) === x) || (t.route !== 'com' && all.find(code => code.startsWith(t.route + ':') && [V4C_CAREERS[t.route][code.split(':')[1]], V4C_TYPE_NAMES[code.split(':')[1]]].includes(x))); if (!hit) errors.push(`適用類型「${x}」不存在`); return hit; }).filter(Boolean);
    else t.careers = [];
    if (t.careers && t.careers.length === v4cCareerOptions(t.route).reduce((n, p) => n + Object.keys(V4C_CAREERS[p]).length, 0)) t.careers = [];
    if (before?.native) { t.native = true; t.mode = before.mode; }
    else if (modeText === '日報表') { t.mode = 'report'; t.trips = col(r, '日報行程').split(/[；;\n]/).map(s => s.trim()).filter(Boolean); t.min = parseInt(col(r, '門檻'), 10) || 0; }
    else if (modeText === '店長審核') { t.mode = 'manager'; t.hint = col(r, '提交提示文字'); t.reviewNote = col(r, '審核說明'); }
    else errors.push('判定方式需為日報表或店長審核');
    if (t.freq === 'daily') { t.startAt = col(r, '開始日期'); t.endAt = col(r, '結束日期'); }
    errors.push(...pValidateTask(t, pub.params).filter(e => !(e === '判定方式必選' && errors.some(x => x.startsWith('判定方式')))));
    let item = null;
    if (!errors.length) {
      if (before) {
        const after = Object.fromEntries(Object.keys(t).filter(k => JSON.stringify(t[k]) !== JSON.stringify(before[k] ?? v4cDefaults()[k])).map(k => [k, t[k]]));
        item = Object.keys(after).length ? { target: id, isNew: false, before: Object.fromEntries(Object.keys(after).map(k => [k, before[k]])), after } : null;
      } else item = { target: null, isNew: true, after: { ...t } };
    }
    return { line: i + 2, title: t.title || '（無標題）', ok: !errors.length, errors, item, same: !errors.length && !item };
  }) };
}
function pImportPanel(state) {
  const open = state.changes.some(c => c.type === 'import' && c.status === 'pending');
  const res = pImport;
  const ok = res && !res.fatal && res.rows.length && res.rows.every(r => r.ok);
  const items = ok ? res.rows.filter(r => r.item).map(r => r.item) : [];
  return pPanel('Excel 匯入', 'IMPORT', `<ol class="p-steps"><li>下載範本（裡面已有目前所有任務）</li><li>用 Excel 修改或新增，任務ID 留空白＝新增</li><li>另存成 CSV 上傳，全部檢查通過就能送 PO 核准</li></ol>
    <div class="m-actions"><button type="button" class="m-btn-ghost" data-panel="">← 回任務列表</button><button type="button" class="m-btn-ghost" data-template>下載範本</button><label class="m-btn-ghost p-file">選擇 CSV 檔<input type="file" accept=".csv,text/csv" data-import-file hidden></label>${open ? '<span class="m-muted">已有匯入單在等 PO 核准</span>' : ''}</div>
    ${res ? (res.fatal ? `<p class="m-alert">${pEsc(res.name)}：${pEsc(res.fatal)}</p>` : `<p><b>${pEsc(res.name)}</b>：共 ${res.rows.length} 列，<span class="p-ok">通過 ${res.rows.filter(r => r.ok).length}</span>、<span class="p-bad">錯誤 ${res.rows.filter(r => !r.ok).length}</span>${ok ? `；新增 ${items.filter(i => i.isNew).length} 筆、修改 ${items.filter(i => !i.isNew).length} 筆、沒有變動 ${res.rows.filter(r => r.same).length} 筆` : ''}</p>
      <div class="m-table-wrap"><table class="m-table"><thead><tr><th>列</th><th>任務</th><th>結果</th></tr></thead><tbody>${res.rows.map(r => `<tr><td>${r.line}</td><td>${pEsc(r.title)}</td><td>${r.ok ? `<span class="p-ok">✓ ${r.same ? '沒有變動' : r.item.isNew ? '新增' : '修改'}</span>` : `<span class="p-bad">✗ ${r.errors.map(pEsc).join('；')}</span>`}</td></tr>`).join('')}</tbody></table></div>
      ${ok && items.length ? `<label class="m-field">修改原因（選填）<input id="p-import-note" maxlength="100"></label><div class="m-actions"><button type="button" class="m-btn-gold" data-import-save="pending">送 PO 核准</button><button type="button" class="m-btn-ghost" data-import-save="draft">存草稿</button><button type="button" class="m-btn-ghost" data-import-clear>清除</button></div>` : `<div class="m-actions">${ok ? '<span class="m-muted">沒有任何變動，不需送出。</span>' : '<span class="m-muted">請修正錯誤後重新上傳。</span>'}<button type="button" class="m-btn-ghost" data-import-clear>清除</button></div>`}`) : ''}`);
}
function pSaveImport(mode) {
  const items = pImport.rows.filter(r => r.item).map(r => r.item);
  const state = pState();
  state.changes.push(pNewChange({ type: 'import', fileName: pImport.name, items, note: document.getElementById('p-import-note')?.value.trim() || '', status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null }));
  v4cSave(state);
  pImport = null;
  pTaskPanel = null;
  pToast(mode === 'pending' ? '匯入單已送 PO 核准' : '匯入單已存成草稿');
  pRender();
}

/* ---------- 適性測驗（Story 1.2.1） ---------- */
const v4qText = o => String(o.rawText || '').replace(/（對應：[^）]+）/g, '').trim();
// 選項小標：舊版題目沒存小標時，用預設題庫同題同類型的小標（和新人 APP 一致）
const v4qHead = (q, o) => o.headline ?? (V4C_BASE_QUIZ.find(x => x.id === q.id)?.options.find(b => b.key === o.key)?.headline || '');
const pQuizTypes = part => Object.keys(part === 'dev' ? V4C_CAREERS.dev : V4C_CAREERS.sal);
function pQuizValidate(quiz) {
  const errors = [];
  quiz.forEach((q, i) => {
    const n = `第 ${i + 1} 題`;
    if (!q.title.trim()) errors.push(`${n}：題目內容必填`);
    if (q.options.some(o => !v4qHead(q, o).trim())) errors.push(`${n}：選項小標必填`);
    if (q.options.some(o => !v4qText(o))) errors.push(`${n}：選項說明必填`);
    pQuizKeyErrors(q).forEach(e => errors.push(`${n}：${e}`));
  });
  // 12/7 Q10：題目不設限（不限「最不想做」題數）
  return errors;
}
// 每個類型都要有一個選項、不能重複（開發 5 型、銷售 4 型）
function pQuizKeyErrors(q) {
  const types = pQuizTypes(q.part), keys = q.options.map(o => o.key), errors = [];
  const dup = types.filter(k => keys.filter(x => x === k).length > 1), miss = types.filter(k => !keys.includes(k));
  if (dup.length) errors.push(`類型重複：${dup.map(k => V4C_TYPE_NAMES[k]).join('、')}`);
  if (miss.length) errors.push(`還沒有選項的類型：${miss.map(k => V4C_TYPE_NAMES[k]).join('、')}`);
  if (keys.some(k => !types.includes(k))) errors.push('銷售題沒有「市場物件」類型');
  return errors;
}
// 換題目類型（開發／銷售）時，選項改成該類型的每一型各一個，原本的文字保留
function pQuizFitOptions(q) {
  q.options = pQuizTypes(q.part).map(k => q.options.find(o => o.key === k) || { key: k, headline: '', rawText: '' });
}
function pQuizNormalize(q) {
  // 作答提示依作答方式固定（原本題目若在固定文字前多一句引導，保留）
  if (P_QTYPES_EDIT[q.type] && !String(q.hint || '').endsWith(P_QHINT[q.type])) q.hint = P_QHINT[q.type];
  q.targetCount = q.type === 'top2' ? 2 : q.type === 'multi' ? q.options.length : 1;
  q.options.forEach(o => { o.rawText = `${v4qText(o)}（對應：${V4C_TYPE_NAMES[o.key]}）`; });
  return q;
}
function pQuizView() {
  const state = pState();
  const pub = v4cPublished(state);
  const open = pOpenFor(state, 'quiz');
  const list = pQuizWork || pub.quiz;
  const head = `<div class="m-title"><h1 class="m-serif">適性測驗</h1><p>一次改一題，改好的題目會累積起來，最後一起送 PO 核准。</p></div>
    <details class="p-rules"><summary>計分規則（固定，不能修改）</summary><p>作答方式與新人 APP 的四種題型相同。選前 2 名：第 1 名 +3、第 2 名 +2；單選 +2；多選每項 +1；最不想做 −2。同分依序比「能接受的代價」名次、「啟動意願」名次、沒被選為最不想做，最後社區 → 商圈 → 人脈 → 網路社群 → 市場物件。已做完測驗的新人不用重測。</p></details>`;
  // 正在改某一題：只顯示這一題
  if (pQuizWork && pQuizEdit !== null) {
    const i = pQuizEdit, q = pQuizWork[i];
    return `${head}${pPanel(`第 ${i + 1} 題・${q.part === 'dev' ? '開發' : '銷售'}`, 'EDIT', `<div id="p-quiz-form"><div class="p-q" data-q="${i}">
      <div class="m-form-row">
        <label class="m-field">題目類型<select data-k="part">${[['dev', '開發'], ['sal', '銷售']].map(([k, l]) => `<option value="${k}" ${q.part === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="m-field">作答方式<select data-k="type">${Object.entries(P_QTYPES_EDIT).map(([k, l]) => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${l}</option>`).join('')}${P_QTYPES_EDIT[q.type] ? '' : `<option value="${q.type}" selected>${P_QTYPES[q.type]}（既有題型，不能新增）</option>`}</select></label>
      </div>
      <p class="m-muted p-qhint">新人會看到的作答提示：${pEsc(P_QTYPES_EDIT[q.type] ? P_QHINT[q.type] : q.hint)}</p>
      <label class="m-field">題目<textarea data-k="title" rows="2" maxlength="200">${pEsc(q.title)}</textarea></label>
      <fieldset class="m-field"><legend>選項（${q.part === 'dev' ? '開發 5 型' : '銷售 4 型'}每一型各一個，類型固定，新人看不到）</legend>
        <div class="p-opt p-opt-head" aria-hidden="true"><span>類型</span><span>小標（最多 ${P_HEAD_MAX} 字）</span><span>說明</span></div>
        ${q.options.map((o, j) => `<div class="p-opt"><b>${V4C_TYPE_NAMES[o.key]}</b><input data-opt-title="${j}" maxlength="${P_HEAD_MAX}" value="${pEsc(v4qHead(q, o))}" placeholder="例如：駐守一棟樓" aria-label="${V4C_TYPE_NAMES[o.key]}小標"><input data-opt="${j}" maxlength="80" value="${pEsc(v4qText(o))}" placeholder="說明這個做法" aria-label="${V4C_TYPE_NAMES[o.key]}說明"></div>`).join('')}
        ${pQuizKeyErrors(q).length ? `<p class="p-bad">${pQuizKeyErrors(q).join('；')}</p>` : ''}</fieldset>
    </div></div>
    <div class="m-actions"><button type="button" class="m-btn-gold" data-q-done>完成這題</button><button type="button" class="m-btn-ghost" data-q-cancel>取消</button></div>`)}`;
  }
  const byId = new Map(pub.quiz.map(q => [q.id, q]));
  const tag = q => !byId.has(q.id) ? ' <span class="m-tag is-gold">新增</span>' : JSON.stringify(pQuizNormalize(pClone(q))) !== JSON.stringify(byId.get(q.id)) ? ' <span class="m-tag is-gold">已修改</span>' : '';
  const locked = !pQuizWork && open; // 已有送審中的單或草稿：先處理那張
  // 12/7：每題狀態——編輯中、草稿、等待核准，沒改的是已上線
  const openById = new Map(open ? (open.after || []).map(q => [q.id, q]) : []);
  const qStatus = q => pQuizWork ? (tag(q) ? '編輯中' : '已上線') : open && openById.has(q.id) && JSON.stringify(openById.get(q.id)) !== JSON.stringify(byId.get(q.id)) ? `<span class="m-tag is-gold">${P_STATUS[open.status]}</span>` : '已上線';
  const groups = [['dev', '開發'], ['sal', '銷售']].map(([part, label]) => pPanel(`${label}題`, '', `<table class="m-table"><thead><tr><th>#</th><th>題目</th><th>作答方式</th><th>選項數</th><th>狀態</th><th></th></tr></thead><tbody>${list.map((q, i) => q.part === part ? `<tr><td>${i + 1}</td><td>${pEsc(q.title) || '<span class="m-muted">（尚未填題目）</span>'}${pQuizWork ? tag(q) : ''}</td><td>${P_QTYPES[q.type]}</td><td class="m-en">${q.options.length}</td><td>${qStatus(q)}</td><td class="p-row-btns">${locked ? '' : `<button type="button" class="m-btn-ghost" data-q-edit="${i}">修改</button><button type="button" class="m-btn-ghost" data-q-del="${i}" aria-label="刪除第 ${i + 1} 題">刪除</button>`}</td></tr>` : '').join('')}</tbody></table>`,
    locked ? '' : `<button type="button" class="m-btn-ghost" data-q-add="${part}">＋ 新增題目</button>`));
  let bar = '';
  if (pQuizWork) {
    const ids = new Set(pQuizWork.map(q => q.id));
    const changed = pQuizWork.filter(q => tag(q)).length, removed = pub.quiz.filter(q => !ids.has(q.id)).length;
    const errors = pQuizValidate(pQuizWork.map(q => pQuizNormalize(pClone(q))));
    bar = `<div class="p-banner p-banner-work"><div>這次修改：<b>${changed}</b> 題新增或修改${removed ? `、刪除 <b>${removed}</b> 題` : ''}</div>
      ${errors.length ? `<ul class="p-bad">${errors.map(e => `<li>${pEsc(e)}</li>`).join('')}</ul>` : ''}
      <input id="p-quiz-note" maxlength="100" placeholder="修改原因（給 PO 看，選填）">
      <div class="m-actions"><button type="button" class="m-btn-gold" data-quiz-save="pending" ${errors.length ? 'disabled' : ''}>送 PO 核准</button><button type="button" class="m-btn-ghost" data-quiz-save="draft">存草稿</button><button type="button" class="m-btn-ghost" data-quiz-cancel>放棄修改</button></div></div>`;
  }
  return `${head}${pMyChanges(state, ['quiz'])}${bar}
    ${locked ? `<p class="m-muted">${open.status === 'pending' ? '測驗的修改正在等 PO 核准，核准或退回後才能再改。' : '測驗有一張草稿或被退回的單，請在上方「查看」裡繼續修改。'}</p>` : ''}
    ${groups.join('')}`;
}
function pQuizCollect() {
  document.querySelectorAll('#p-quiz-form .p-q').forEach(el => {
    const q = pQuizWork[Number(el.dataset.q)];
    el.querySelectorAll('[data-k]').forEach(f => { q[f.dataset.k] = f.value; });
    el.querySelectorAll('[data-opt]').forEach(f => { const o = q.options[Number(f.dataset.opt)]; o.rawText = f.value; });
    el.querySelectorAll('[data-opt-title]').forEach(f => { const o = q.options[Number(f.dataset.optTitle)]; if (f.value.trim() !== v4qHead(q, o)) o.headline = f.value.trim(); });
  });
}
function pQuizSave(mode) {
  pQuizCollect();
  const quiz = pQuizWork.map(q => pQuizNormalize(pClone(q)));
  if (mode === 'pending') { const e = pQuizValidate(quiz); if (e.length) return pToast(e[0]); }
  const pub = v4cPublished();
  if (JSON.stringify(quiz) === JSON.stringify(pub.quiz)) return pToast('題目沒有修改');
  const state = pState();
  const note = document.getElementById('p-quiz-note')?.value.trim() || '';
  const exist = pQuizChangeId && state.changes.find(c => c.id === pQuizChangeId && ['draft', 'returned'].includes(c.status));
  if (exist) Object.assign(exist, { before: pub.quiz, after: quiz, note: note || exist.note, status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null });
  else state.changes.push(pNewChange({ type: 'quiz', before: pub.quiz, after: quiz, note, status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null }));
  v4cSave(state);
  pQuizWork = null; pQuizChangeId = null; pQuizEdit = null;
  pToast(mode === 'pending' ? '適性測驗修改已送 PO 核准' : '已存成草稿');
  pRender();
}

/* ---------- 系統參數（Story 1.3.1） ---------- */
function pParamsView() {
  const state = pState();
  const pub = v4cPublished(state);
  const open = pOpenFor(state, 'params');
  const editing = open && open.id === pParamsChangeId && ['draft', 'returned'].includes(open.status);
  const lock = open && !editing; // 有還沒處理完的單就鎖住；自己的草稿、被退回的按「繼續修改」
  const mineOpen = open && open.status !== 'pending' && open.createdBy === pMe().emp;
  const locked = lock ? 'disabled' : '';
  const cur = editing ? { ...pub.params, ...open.after } : pub.params;
  const tc = cur.tierCoins || V4C_TIER_COINS;
  const te = cur.tierExp || V4C_TIER_EXP;
  return `<div class="m-title"><h1 class="m-serif">系統參數</h1><p>改完送 PO 核准，核准後立即生效。</p></div>
    ${pMyChanges(state, ['params'])}
    ${pPanel(editing ? '繼續修改參數' : '目前生效的參數', 'PARAMS', `<form id="p-params-form" class="m-assign-form">
      ${editing && open.feedback ? `<p class="m-alert">PO 退回原因：${pEsc(open.feedback)}</p>` : ''}
      ${Object.entries(V4C_PARAM_NAMES).map(([k, l]) => `<label class="m-field">${l}<input type="number" name="${k}" min="1" max="999" step="1" value="${cur[k]}" ${locked}></label>`).join('')}
      <fieldset class="m-field"><legend>各難度的經驗值與金幣（PM 建任務時只能在最小～最大之間調整）</legend>
        <table class="m-table p-tier-table"><thead><tr><th rowspan="2">難度</th><th colspan="3">經驗值</th><th colspan="3">金幣</th></tr><tr><th>預設</th><th>最小</th><th>最大</th><th>預設</th><th>最小</th><th>最大</th></tr></thead><tbody>${Object.entries(V4C_TIERS).map(([t, [n]]) => `<tr><td>${n}</td>${[0, 1, 2].map(i => `<td><input type="number" name="exp_${t}_${i}" inputmode="numeric" value="${te[t][i]}" ${locked}></td>`).join('')}${[0, 1, 2].map(i => `<td><input type="number" name="coin_${t}_${i}" inputmode="numeric" value="${tc[t][i]}" ${locked}></td>`).join('')}</tr>`).join('')}</tbody></table></fieldset>
      <label class="m-field">修改原因（選填）<input name="note" maxlength="100" value="${editing ? pEsc(open.note) : ''}" ${locked}></label>
      ${lock ? (open.status === 'pending' ? '<p class="m-muted">已有修改在等 PO 核准，欄位鎖定。</p>' : `<p class="m-muted">已有一張${P_STATUS[open.status]}的單，欄位鎖定。</p>${mineOpen ? `<div class="m-actions"><button type="button" class="m-btn-gold" data-resume="${open.id}">繼續修改</button></div>` : ''}`) : '<div class="m-actions"><button type="submit" class="m-btn-gold" data-mode="pending">送 PO 核准</button><button type="submit" class="m-btn-ghost" data-mode="draft">存草稿</button>' + (editing ? '<button type="button" class="m-btn-ghost" data-params-cancel>取消</button>' : '') + '</div>'}</form>`)}`;
}
function pSubmitParams(form, mode) {
  const pub = v4cPublished();
  const data = new FormData(form);
  const state = pState();
  const open = pOpenFor(state, 'params');
  const exist = open && open.id === pParamsChangeId && ['draft', 'returned'].includes(open.status) ? open : null;
  if (open && !exist) return pToast('系統參數已有未完成的變更單，請先送出或刪除');
  const after = {};
  for (const k of Object.keys(V4C_PARAM_NAMES)) {
    const v = Number(data.get(k));
    if (!Number.isInteger(v) || v < 1 || v > 999) return pToast(`${V4C_PARAM_NAMES[k]}需為 1～999 的整數`);
    if (v !== pub.params[k]) after[k] = v;
  }
  const tierCoins = Object.fromEntries(Object.keys(V4C_TIERS).map(t => [t, [0, 1, 2].map(i => Number(data.get(`coin_${t}_${i}`)) || 0)]));
  for (const [t, v] of Object.entries(tierCoins)) { const [d, lo, hi] = v; if (v.some(x => !Number.isInteger(x) || x < 0)) return pToast(`${V4C_TIERS[t][0]}難度：金幣要是整數`); if (!(lo <= d && d <= hi)) return pToast(`${V4C_TIERS[t][0]}難度：金幣預設值要在最小與最大之間`); }
  if (JSON.stringify(tierCoins) !== JSON.stringify(pub.params.tierCoins)) after.tierCoins = tierCoins;
  const tierExp = Object.fromEntries(Object.keys(V4C_TIERS).map(t => [t, [0, 1, 2].map(i => Number(data.get(`exp_${t}_${i}`)) || 0)]));
  for (const [t, v] of Object.entries(tierExp)) { const [d, lo, hi] = v; if (v.some(x => !Number.isInteger(x) || x < 1)) return pToast(`${V4C_TIERS[t][0]}難度：經驗值要是正整數`); if (!(lo <= d && d <= hi)) return pToast(`${V4C_TIERS[t][0]}難度：經驗值預設要在最小與最大之間`); }
  if (JSON.stringify(tierExp) !== JSON.stringify(pub.params.tierExp || V4C_TIER_EXP)) after.tierExp = tierExp;
  if (!Object.keys(after).length) return pToast('參數沒有修改');
  // 12/7：範圍改了，已上架任務超出新範圍的維持原數值，下次修改時要調進範圍；送出前提醒
  if (mode === 'pending' && (after.tierExp || after.tierCoins)) {
    const out = Object.values(pub.tasks).filter(t => { const e = tierExp[t.tier], c = tierCoins[t.tier]; return (t.exp && (t.exp < e[1] || t.exp > e[2])) || (t.coins < c[1] || t.coins > c[2]); });
    if (out.length && !confirm(`有 ${out.length} 個任務的經驗值或金幣不在新範圍內（${out.slice(0, 5).map(t => v4cTaskNo(t)).join('、')}${out.length > 5 ? '…' : ''}）。\n核准後這些任務維持原數值，下次修改時要調進範圍。確定送出？`)) return;
  }
  const fields = { before: Object.fromEntries(Object.keys(after).map(k => [k, pub.params[k] ?? (k === 'tierExp' ? V4C_TIER_EXP : undefined)])), after, note: String(data.get('note') || '').trim(), status: mode, submittedAt: mode === 'pending' ? new Date().toISOString() : null };
  if (exist) Object.assign(exist, fields); else state.changes.push(pNewChange({ type: 'params', ...fields }));
  pParamsChangeId = null;
  v4cSave(state);
  pToast(mode === 'pending' ? '已送 PO 核准' : '已存成草稿');
  pRender();
}

/* ---------- PO 核准（Story 1.4.1） ---------- */
function pApprovalsView() {
  const state = pState();
  const pending = state.changes.filter(c => c.status === 'pending');
  return `<div class="m-title"><h1 class="m-serif">PO 核准</h1><p>核准後立即生效。</p></div>
    ${pIsPO() ? '' : '<p class="m-muted">PM 只能查看，核准與退回由 PO 處理。</p>'}
    ${pPanel('待核准', 'PENDING', pending.length ? pending.map(c => pChangeCard(c, pIsPO() ? `${c.createdBy === pMe().emp ? '<p class="m-muted">這是你自己送出的修改，核准後由你負責。</p>' : ''}<label class="m-field">退回原因（退回時必填，最多 500 字）<textarea rows="2" maxlength="500" data-feedback></textarea></label>
      <div class="m-actions"><button type="button" class="m-btn-gold" data-approve="${c.id}">核准上架</button><button type="button" class="m-btn-red" data-return="${c.id}">退回</button></div>` : '')).join('') : pEmpty('目前沒有待核准的修改。'), `<span class="m-badge">${pending.length} 件</span>`)}`;
}
const pNewId = (route, used) => { let id; do id = `${route}_n_${Math.random().toString(36).slice(2, 6)}`; while (used[id]); return id; };
function pDecide(id, approve, feedback) {
  const state = pState();
  const c = state.changes.find(x => x.id === id);
  if (!c || c.status !== 'pending' || !pIsPO()) return; // 正式版由後端再檢查身分（RA-05）
  if (!approve && !feedback) return pToast('退回時請填寫原因');
  if (approve) {
    // 新增的任務核准時才產生任務 ID
    const used = { ...v4cPublished(state).tasks };
    if (c.type === 'task' && c.isNew) { c.target = pNewId(c.after.route, used); used[c.target] = 1; }
    if (c.type === 'import') c.items.forEach(it => { if (it.isNew) { it.target = pNewId(it.after.route, used); used[it.target] = 1; } });
    Object.assign(c, { status: 'approved', approvedBy: pMe().emp, approvedAt: new Date().toISOString(), feedback: '', effectiveAt: '' });
  } else Object.assign(c, { status: 'returned', feedback, returnedBy: pMe().emp, returnedAt: new Date().toISOString() });
  v4cSave(state);
  pToast(approve ? '已核准，新人 APP 與店長後台已套用' : '已退回給 PM');
  pRender();
}

/* ---------- 總覽（PM／PO 登入後的首頁） ----------
   12/4 依 PO 需求調整：
   - 可以篩入職時間（梯次＝入職月份，或自訂日期區間），看每一梯新人的使用狀況
   - 看任務完成率與數量、店長派發任務數量、AI 對練使用狀況、適性測驗後開發／銷售類型比例
   - 同步看業務成果：平均斡旋、委託件數與業績（正式版從公司業績系統帶入，新人 APP 沒有這些資料）
   - 只放彙總數字，不列個別新人（個資範圍待確認 Q5）
   - 尚未接資料庫：在這台瀏覽器用過 APP 的新人是真實紀錄，其他是示範數字（虛構）；正式版由後端彙總 */
let pOvCohort = '';                 // 入職梯次（YYYY-MM），空白＝全部
let pOvFrom = '', pOvTo = '';       // 自訂入職日期區間
// 示範用新人（只有彙總用的數字，沒有姓名）：2026/6～11 每月一梯，入職越久做得越多
function pOvDemo() {
  if (pOvDemo.rows) return pOvDemo.rows;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = (weights) => { let r = rand() * weights.reduce((a, [, w]) => a + w, 0); for (const [k, w] of weights) { if ((r -= w) <= 0) return k; } return weights[0][0]; };
  const rows = [];
  [['2026-06', 9], ['2026-07', 11], ['2026-08', 8], ['2026-09', 12], ['2026-10', 10], ['2026-11', 7]].forEach(([month, n], ci) => {
    const tenure = 6 - ci; // 入職幾個月
    for (let i = 0; i < n; i++) {
      const day = String(1 + Math.floor(rand() * 27)).padStart(2, '0');
      const quiz = rand() < 0.97;
      const sysIn = Math.min(30, Math.round(5 + tenure * 3.5 + rand() * 4));
      const sysDone = Math.round(sysIn * Math.min(0.97, 0.12 + tenure * 0.04 + rand() * 0.7)); // 完成率個別差異大
      const mgrIn = Math.round(tenure * (0.8 + rand() * 2.2));
      const mgrDone = Math.round(mgrIn * (0.5 + rand() * 0.45));
      const pracUser = rand() < 0.45 + tenure * 0.06;
      const prac = pracUser ? Math.round(1 + rand() * tenure * 3) : 0;
      rows.push({ joined: `${month}-${day}`, live: false, quiz,
        dev: quiz ? pick([['A', 30], ['B', 18], ['C', 14], ['D', 26], ['F', 12]]) : '',
        sal: quiz ? pick([['A', 22], ['B', 17], ['C', 21], ['D', 40]]) : '',
        sysIn, sysDone, mgrIn, mgrDone, prac, pracPass: Math.round(prac * (0.4 + rand() * 0.45)),
        // 業務成果（示範）：斡旋、委託件數，業績（萬元）
        // 業務成果與離職（示範）：任務完成率越高，斡旋、委託、業績越多、越不容易離職
        ...(() => { const rate = sysIn ? sysDone / sysIn : 0; return { left: rand() < Math.max(0.04, 0.7 - rate * 0.75) * Math.min(1, tenure / 3),
          biz: { med: Math.round(tenure * (0.1 + rate * 1.3 + rand() * 0.6)), list: Math.round(tenure * (0.2 + rate * 1.6 + rand() * 0.8)), rev: Math.round(tenure * tenure * (0.5 + rate * 5 + rand() * 2.5)) } }; })() });
    }
  });
  return (pOvDemo.rows = rows);
}
// 在這台瀏覽器用過 APP 的新人：用真實紀錄
function pOvLive() {
  const assign = pJson('sinyi-formal-manager-tasks-v1', { tasks: [] }) || { tasks: [] };
  return V4R_ROOKIES.filter(r => v4rHasData(r.id)).map(r => {
    const verify = pR(r.id, 'sinyi-v4-task-verify-v1', {}) || {};
    const log = pR(r.id, 'sinyi-v4-task-log-v1', []) || [];
    const practice = pR(r.id, 'sinyi-v4-practice-v1', []) || [];
    const quiz = typeof mR === 'function' ? (mR(r.id, 'quiz', {}) || {}) : {};
    const mine = (assign.tasks || []).filter(t => t.member === r.id);
    const done = new Set(log.filter(e => e.type === 'completed' && e.source === 'system').map(e => e.taskId));
    const dev = quiz.appliedDev || quiz.dev || '', sal = quiz.appliedSal || quiz.sal || '';
    return { joined: r.joined || v4cToday(), live: true, quiz: !!(dev || sal), dev, sal,
      sysIn: Object.keys(verify.accepted || {}).length, sysDone: done.size, mgrIn: mine.length, mgrDone: mine.filter(t => t.status === 'done').length,
      prac: practice.length, pracPass: practice.filter(p => p.passed).length, biz: null, left: false }; // 業務成果、離職要從公司系統帶入，這裡沒有
  });
}
const pOvMonth = d => d.slice(0, 7);
const pOvMonthName = m => `${Number(m.slice(0, 4))}/${Number(m.slice(5, 7))} 梯`;
const pOvPct = (a, b) => b ? Math.round(a / b * 100) : 0;
function pOvBars(list, total) {
  return `<div class="p-ov-bars">${list.map(([label, n]) => `<div class="p-ov-barrow"><span>${label}</span><div class="m-bar"><i style="width:${pOvPct(n, total)}%"></i></div><b>${pOvPct(n, total)}%</b><small>${n} 人</small></div>`).join('')}</div>`;
}
function pOvCard(title, rows, foot = '') {
  return `<section class="p-ov-card"><table class="m-table"><thead><tr><th>${title}</th><th>數量</th></tr></thead><tbody>${rows.map(([l, v]) => `<tr><td>${l}</td><td><b>${v}</b></td></tr>`).join('')}</tbody></table>${foot}</section>`;
}
function pOverviewView() {
  // 12/4 精簡：重點數字一排（相近的合併在副標）→ 各梯次比較 → 任務與成果的關係 → 測驗類型比例
  // 拿掉：系統任務／店長派發／AI 對練明細卡（和重點數字重複）、斡旋與委託的分組圖與梯次欄（和業績同趨勢）、相關係數表、內容狀態卡（在各管理頁看）
  const state = pState();
  const all = [...pOvDemo(), ...pOvLive()];
  const months = [...new Set(all.map(r => pOvMonth(r.joined)))].sort().reverse();
  const custom = pOvFrom || pOvTo;
  const inRange = r => custom ? (!pOvFrom || r.joined >= pOvFrom) && (!pOvTo || r.joined <= pOvTo) : (!pOvCohort || pOvMonth(r.joined) === pOvCohort);
  const rows = all.filter(inRange);
  const n = rows.length;
  const sum = (k, list = rows) => list.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  const avg1 = (a, b) => b ? Math.round(a / b * 10) / 10 : 0;
  const bizAvg = (k, list = rows) => { const b = list.filter(r => r.biz); return b.length ? Math.round(b.reduce((t, r) => t + r.biz[k], 0) / b.length * 10) / 10 : 0; };
  const leftRate = (list = rows) => pOvPct(list.filter(r => r.biz && r.left).length, list.filter(r => r.biz).length);
  const quizzed = rows.filter(r => r.quiz);
  const pracUsers = rows.filter(r => r.prac > 0).length;
  const scope = custom ? `入職 ${pOvFrom || '最早'} ～ ${pOvTo || '今天'}` : pOvCohort ? pOvMonthName(pOvCohort) : '全部梯次';
  const pending = state.changes.filter(c => c.status === 'pending').length;
  const mine = state.changes.filter(c => ['draft', 'returned'].includes(c.status) && c.createdBy === pMe().emp);
  // 每一頁各一個提醒，點了直接到該頁
  const todo = (status, text, cls = '') => [['tasks', '任務內容'], ['quiz', '適性測驗'], ['params', '系統參數']].map(([view, name]) => { const k = mine.filter(c => c.status === status && pTypeView(c) === view).length; return k ? `<button type="button" data-go="${view}" class="${cls}">${name}：<b>${k}</b> ${text} ›</button>` : ''; }).join('');
  const kpi = (v, l, sub = '') => `<div class="p-ov-kpi"><b>${v}</b><span>${l}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const countBy = (key, types) => Object.keys(types).map(k => [types[k], quizzed.filter(r => r[key] === k).length]);
  const cohorts = months.map(m => { const list = all.filter(r => pOvMonth(r.joined) === m); return { m, n: list.length, rate: pOvPct(sum('sysDone', list), sum('sysIn', list)), mgr: avg1(sum('mgrIn', list), list.length), prac: pOvPct(list.filter(r => r.prac > 0).length, list.length), rev: bizAvg('rev', list), left: leftRate(list) }; });
  return `<div class="m-title p-title-row"><div><h1 class="m-serif">總覽</h1><p>新人任務與業務成果的整體數字</p></div></div>
    ${pending || mine.length ? `<div class="p-ov-todo">${pending ? `<button type="button" data-go="approvals"><b>${pending}</b> 張修改等 PO 核准 ›</button>` : ''}${todo('returned', '張被退回，請修改', 'is-red')}${todo('draft', '張草稿還沒送出')}</div>` : ''}
    <p class="m-muted p-ov-note2">共 ${all.length} 位新人。示範數字（尚未接資料庫；業績、斡旋、委託正式版由業績系統帶入），只呈現統計。</p>
    <div class="p-ov-kpis p-ov-kpis6">
      ${kpi(all.length, '新人數')}
      ${kpi(`${pOvPct(sum('sysDone', all), sum('sysIn', all))}%`, '系統任務完成率', `完成 ${sum('sysDone', all)}／派入 ${sum('sysIn', all)}`)}
      ${kpi(`${pOvPct(sum('mgrDone', all), sum('mgrIn', all))}%`, '店長派發任務完成率', `派發 ${sum('mgrIn', all)}・完成 ${sum('mgrDone', all)}・每人 ${avg1(sum('mgrIn', all), all.length)} 件`)}
      ${kpi(`${bizAvg('rev', all)} 萬`, '平均業績')}
      ${kpi(`${bizAvg('med', all)} 件`, '平均斡旋')}
      ${kpi(`${bizAvg('list', all)} 件`, '平均委託')}
    </div>
    <div class="p-ov-later"><b>以下為之後迭代</b><span>試行前不做，這裡先看方向；上面 6 個數字才是試行前要做的。</span></div>
    <div class="p-ov-filter">
      <div class="p-filter-row"><span class="p-filter-label">入職梯次</span><div class="p-pills" role="group" aria-label="入職梯次"><button type="button" data-ov-cohort="" aria-pressed="${!custom && !pOvCohort}">全部</button>${months.map(m => `<button type="button" data-ov-cohort="${m}" aria-pressed="${!custom && pOvCohort === m}">${pOvMonthName(m)}</button>`).join('')}</div></div>
      <div class="p-filter-row"><span class="p-filter-label">自訂日期</span><input type="date" id="p-ov-from" value="${pOvFrom}" aria-label="入職日期起"><span>～</span><input type="date" id="p-ov-to" value="${pOvTo}" aria-label="入職日期迄">${custom ? '<button type="button" class="m-btn-ghost" data-ov-cohort="">清除</button>' : ''}</div>
      <p class="m-muted">目前看：<b>${scope}</b>，共 ${n} 位新人。</p>
    </div>
    <div class="p-ov-kpis p-ov-kpis3">
      ${kpi(`${pOvPct(quizzed.length, n)}%`, '適性測驗完成率', `${quizzed.length} 人完成`)}
      ${kpi(`${pOvPct(pracUsers, n)}%`, 'AI 對練使用率', `${pracUsers} 人・共 ${sum('prac')} 次`)}
      ${kpi(`${leftRate()}%`, '離職率', `${rows.filter(r => r.biz && r.left).length} 人離職`)}
    </div>
    <section class="p-ov-card p-ov-block"><table class="m-table p-ov-cohorts"><thead><tr><th>各梯次比較</th><th>人數</th><th>系統任務完成率</th><th>店長派發（每人）</th><th>AI 對練使用率</th><th>平均業績（萬）</th><th>離職率</th></tr></thead><tbody>
      ${cohorts.map(c => `<tr class="${!custom && pOvCohort === c.m ? 'is-active' : ''}"><td>${pOvMonthName(c.m)}</td><td>${c.n}</td><td><div class="m-bar"><i style="width:${c.rate}%"></i></div>${c.rate}%</td><td>${c.mgr}</td><td>${c.prac}%</td><td>${c.rev}</td><td>${c.left}%</td></tr>`).join('')}
    </tbody></table></section>
    ${pOvCorrSection(rows)}
    <h2 class="p-ov-h">適性測驗類型比例<small>完成測驗 ${quizzed.length} 人</small></h2>
    <div class="p-ov-grid3 p-ov-grid2">
      <section class="p-ov-card"><header>開發</header>${pOvBars(countBy('dev', V4C_CAREERS.dev), quizzed.length)}</section>
      <section class="p-ov-card"><header>銷售</header>${pOvBars(countBy('sal', V4C_CAREERS.sal), quizzed.length)}</section>
    </div>`;
}

/* ---------- 總覽：任務與業務成果的相關性（12/4） ----------
   - 依系統任務完成率分組，比較各組的平均斡旋、委託、業績與離職率（四張小圖，各自一個軸）
   - 散佈圖：每個點是一位新人（不顯示姓名），可選 X（完成數／完成率）與 Y（斡旋／委託／業績），附趨勢線與相關係數 r
   - 相關不等於因果；入職越久任務與業績都會越多，建議選單一梯次比較 */
let pOvX = 'done', pOvY = 'rev';
const P_OV_X = { done: '系統任務完成數', rate: '系統任務完成率（%）' };
const P_OV_Y = { rev: '業績（萬）', med: '斡旋件數', list: '委託件數' };
const P_OV_BUCKETS = [['0–39%', 0, 40], ['40–59%', 40, 60], ['60–79%', 60, 80], ['80% 以上', 80, 101]];
const pOvRate = r => r.sysIn ? r.sysDone / r.sysIn * 100 : 0;
const pOvXv = r => pOvX === 'rate' ? Math.round(pOvRate(r)) : r.sysDone;
function pOvPearson(xs, ys) {
  const n = xs.length;
  if (n < 3) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}
const pOvStrength = r => r == null ? '資料不足' : Math.abs(r) >= 0.7 ? '強' : Math.abs(r) >= 0.4 ? '中等' : Math.abs(r) >= 0.2 ? '弱' : '幾乎沒有';
const pOvNice = max => { if (max <= 0) return 1; const p = 10 ** Math.floor(Math.log10(max)); const m = max / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 5 ? 5 : 10) * p; };
// 分組長條圖（單一數列、一個軸，數值標在長條上方）
function pOvBucketChart(title, groups, fmt) {
  const w = 260, h = 190, pl = 34, pb = 34, pt = 18, top = pOvNice(Math.max(...groups.map(g => g.v)) || 1);
  const bw = (w - pl - 10) / groups.length, y = v => pt + (h - pt - pb) * (1 - v / top);
  const ticks = [0, top / 2, top];
  return `<section class="p-ov-card"><header>${title}</header><svg class="p-ov-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}：${groups.map(g => `${g.label} ${fmt(g.v)}`).join('，')}">
    ${ticks.map(t => `<line x1="${pl}" x2="${w - 4}" y1="${y(t)}" y2="${y(t)}" class="p-ov-gridline"/><text x="${pl - 5}" y="${y(t) + 3}" text-anchor="end" class="p-ov-tick">${fmt(t)}</text>`).join('')}
    ${groups.map((g, i) => { const x = pl + i * bw + bw * 0.2, bwid = bw * 0.6, yy = y(g.v), hh = Math.max(0, h - pb - yy); return `<g class="p-ov-bar"><title>${g.label}（${g.n} 人）：${fmt(g.v)}</title><rect x="${pl + i * bw}" y="${pt}" width="${bw}" height="${h - pt - pb}" fill="transparent"/><path d="M${x},${h - pb} V${yy + Math.min(4, hh)} q0,-4 4,-4 h${bwid - 8} q4,0 4,4 V${h - pb} Z" class="p-ov-barfill"/>${g.n ? `<text x="${x + bwid / 2}" y="${yy - 5}" text-anchor="middle" class="p-ov-val">${fmt(g.v)}</text>` : ''}<text x="${x + bwid / 2}" y="${h - pb + 14}" text-anchor="middle" class="p-ov-tick">${g.label}</text><text x="${x + bwid / 2}" y="${h - pb + 26}" text-anchor="middle" class="p-ov-tick p-ov-n">${g.n} 人</text></g>`; }).join('')}
    <line x1="${pl}" x2="${w - 4}" y1="${h - pb}" y2="${h - pb}" class="p-ov-axis"/>
  </svg></section>`;
}
// 散佈圖：每點一位新人，趨勢線＝最小平方法
function pOvScatter(pts) {
  const w = 560, h = 300, pl = 46, pb = 40, pt = 14, pr = 16;
  const xmax = pOvNice(Math.max(1, ...pts.map(p => p.x))), ymax = pOvNice(Math.max(1, ...pts.map(p => p.y)));
  const X = v => pl + (w - pl - pr) * v / xmax, Y = v => pt + (h - pt - pb) * (1 - v / ymax);
  const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / (n || 1), my = pts.reduce((a, p) => a + p.y, 0) / (n || 1);
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0), slope = sxx ? pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx : 0;
  const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)); // 趨勢線只畫在有資料的範圍
  const line = n >= 3 && sxx ? [[x0, my + slope * (x0 - mx)], [x1, my + slope * (x1 - mx)]].map(([x, yv]) => [X(x), Y(Math.max(0, Math.min(ymax, yv)))]) : null;
  const tx = [0, .25, .5, .75, 1].map(f => xmax * f), ty = [0, .25, .5, .75, 1].map(f => ymax * f);
  const fmt = v => Math.round(v * 10) / 10;
  return `<svg class="p-ov-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${P_OV_X[pOvX]}與${P_OV_Y[pOvY]}的散佈圖，${n} 位新人">
    ${ty.map(t => `<line x1="${pl}" x2="${w - pr}" y1="${Y(t)}" y2="${Y(t)}" class="p-ov-gridline"/><text x="${pl - 6}" y="${Y(t) + 3}" text-anchor="end" class="p-ov-tick">${fmt(t)}</text>`).join('')}
    ${tx.map(t => `<text x="${X(t)}" y="${h - pb + 16}" text-anchor="middle" class="p-ov-tick">${fmt(t)}</text>`).join('')}
    <line x1="${pl}" x2="${w - pr}" y1="${h - pb}" y2="${h - pb}" class="p-ov-axis"/>
    <text x="${(pl + w - pr) / 2}" y="${h - 4}" text-anchor="middle" class="p-ov-axislabel">${P_OV_X[pOvX]}</text>
    <text transform="translate(12 ${(pt + h - pb) / 2}) rotate(-90)" text-anchor="middle" class="p-ov-axislabel">${P_OV_Y[pOvY]}</text>
    ${pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" class="p-ov-pt ${p.left ? 'is-left' : ''}"><title>${p.left ? '已離職・' : ''}${P_OV_X[pOvX]} ${p.x}／${P_OV_Y[pOvY]} ${p.y}</title></circle>`).join('')}
    ${line ? `<line x1="${line[0][0]}" y1="${line[0][1]}" x2="${line[1][0]}" y2="${line[1][1]}" class="p-ov-trend"/>` : ''}
  </svg>`;
}
function pOvCorrSection(rows) {
  // 精簡：斡旋、委託和業績趨勢相同，分組圖只留「業績」和「離職率」；散佈圖的 Y 軸仍可切換斡旋、委託
  const biz = rows.filter(r => r.biz);
  if (biz.length < 3) return `<h2 class="p-ov-h">任務與成果的關係</h2><p class="m-muted">這個範圍有業績資料的新人不到 3 位，無法分析。</p>`;
  const avg = (list, f) => list.length ? list.reduce((a, r) => a + f(r), 0) / list.length : 0;
  const groups = P_OV_BUCKETS.map(([label, lo, hi]) => ({ label, list: biz.filter(r => pOvRate(r) >= lo && pOvRate(r) < hi) }));
  const pts = biz.map(r => ({ x: pOvXv(r), y: r.biz[pOvY], left: r.left }));
  const r1 = pOvPearson(pts.map(p => p.x), pts.map(p => p.y));
  return `<h2 class="p-ov-h">任務與成果的關係<small>依系統任務完成率分組・${biz.length} 位新人</small></h2>
    <div class="p-ov-corrgrid">
      ${pOvBucketChart('平均業績（萬）', groups.map(x => ({ label: x.label, n: x.list.length, v: Math.round(avg(x.list, r => r.biz.rev)) })), v => Math.round(v))}
      ${pOvBucketChart('離職率', groups.map(x => ({ label: x.label, n: x.list.length, v: x.list.length ? Math.round(x.list.filter(r => r.left).length / x.list.length * 100) : 0 })), v => `${Math.round(v)}%`)}
      <section class="p-ov-card"><header>散佈圖<span class="p-ov-pickers"><select id="p-ov-x" aria-label="X 軸">${Object.entries(P_OV_X).map(([k, l]) => `<option value="${k}" ${k === pOvX ? 'selected' : ''}>${l}</option>`).join('')}</select> × <select id="p-ov-y" aria-label="Y 軸">${Object.entries(P_OV_Y).map(([k, l]) => `<option value="${k}" ${k === pOvY ? 'selected' : ''}>${l}</option>`).join('')}</select></span></header>
        ${pOvScatter(pts)}
        <p class="p-ov-legend"><span><i class="p-ov-key"></i>在職</span><span><i class="p-ov-key is-left"></i>已離職</span><span><i class="p-ov-key is-line"></i>趨勢線</span><span>r = <b>${r1 == null ? '—' : r1.toFixed(2)}</b>（${pOvStrength(r1)}相關）</span></p></section>
    </div>
    <p class="m-muted p-ov-note">入職越久任務與業績都會越多，建議選單一梯次看；相關不代表因果。</p>`;
}

/* ---------- 新人任務狀況（RH-02，試行前） ----------
   - PO 看得到每位新人；PM 只看分店彙總（個資範圍依 PRD Q4）。正式版由後端依身分決定回傳內容
   - 用過 APP 的新人是這台瀏覽器的紀錄，其他是虛構示範資料 */
const P_RK_DEMO = {
  林予晴: { sysIn: 10, sysDone: 8, mgrIn: 4, mgrDone: 2, active: ['com_m_02', 'sal_m_04', '店長派發：整理本週拜訪筆記'], expired: ['店長派發：拜訪三家社區店家'], recent: [['dev_m_03', '12/22'], ['sal_m_03', '12/18']] },
  陳柏宇: { sysIn: 6, sysDone: 3, mgrIn: 1, mgrDone: 1, active: ['dev_m_03', 'sal_m_02', 'com_m_02'], expired: [], recent: [['dev_m_02', '12/15'], ['店長派發：熟悉分店商圈', '12/10']] },
  張雅婷: { sysIn: 16, sysDone: 14, mgrIn: 6, mgrDone: 5, active: ['com_m_03', 'sal_m_04'], expired: ['店長派發：補齊屋主聯絡紀錄'], recent: [['com_m_02', '12/24'], ['sal_m_03', '12/21']] },
  黃俊傑: { sysIn: 2, sysDone: 1, mgrIn: 0, mgrDone: 0, active: ['sal_m_02'], expired: [], recent: [['com_m_01', '12/05']] }
};
let pRk = { area: '', branch: '', month: '' };
function pRkRows() {
  const pub = v4cPublished();
  const name = x => (pub.tasks[x] ? pTaskName(x, pub) : x);
  const md = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')}`; };
  const assign = pJson('sinyi-formal-manager-tasks-v1', { tasks: [] }) || { tasks: [] };
  return V4R_ROOKIES.map(r => {
    const base = { name: r.name, branch: r.branch, area: V4R_REGION, joined: r.joined || v4cToday() };
    const demo = P_RK_DEMO[r.name];
    if (!v4rHasData(r.id) && demo) return { ...base, live: false, ...demo, active: demo.active.map(name), recent: demo.recent.map(([t, d]) => [name(t), d]) };
    const verify = pR(r.id, 'sinyi-v4-task-verify-v1', {}) || {};
    const log = (pR(r.id, 'sinyi-v4-task-log-v1', []) || []).filter(e => e.type === 'completed');
    const mine = (assign.tasks || []).filter(t => t.member === r.id);
    const done = new Set(log.filter(e => e.source === 'system').map(e => e.taskId));
    const accepted = Object.keys(verify.accepted || {});
    const mgr = t => `店長派發：${t.title}`;
    return { ...base, live: v4rHasData(r.id), sysIn: accepted.length, sysDone: accepted.filter(id => done.has(id)).length, mgrIn: mine.length, mgrDone: mine.filter(t => t.status === 'done').length,
      active: [...accepted.filter(id => !done.has(id)).map(name), ...mine.filter(t => ['todo', 'review'].includes(t.status)).map(mgr)],
      expired: mine.filter(t => t.status === 'expired').map(mgr),
      recent: [...log].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 3).map(e => [pub.tasks[e.taskId] ? name(e.taskId) : (e.title || mine.find(t => t.id === e.taskId)?.title || e.taskId), md(e.at)]) };
  });
}
function pRookiesView() {
  const all = pRkRows();
  const rows = all.filter(r => (!pRk.area || r.area === pRk.area) && (!pRk.branch || r.branch === pRk.branch) && (!pRk.month || pOvMonth(r.joined) === pRk.month));
  const po = pIsPO();
  const months = [...new Set(all.map(r => pOvMonth(r.joined)))].sort().reverse();
  const rate = (a, b) => b ? `${pOvPct(a, b)}%<br><small class="m-muted">${a}／${b}</small>` : '—';
  const pick = (key, label, opts) => `<label class="m-field">${label}<select data-rk="${key}"><option value="">全部</option>${opts.map(([v, l]) => `<option value="${v}" ${pRk[key] === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const lines = list => list.length ? `<ul class="p-rk-list">${list.map(x => `<li>${x}</li>`).join('')}</ul>` : '<span class="m-muted">無</span>';
  const sum = (list, k) => list.reduce((s, r) => s + r[k], 0);
  const groups = Object.keys(V4R_BRANCHES).map(b => [b, rows.filter(r => r.branch === b)]).filter(([, l]) => l.length);
  const table = po
    ? `<thead><tr><th>新人</th><th>系統任務完成率</th><th>店長派發完成率</th><th>進行中的任務</th><th>已失效的店長派發任務</th><th>最近完成</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${pEsc(r.name)}</b><br><small class="m-muted">${pEsc(V4R_BRANCHES[r.branch])}・${pOvMonthName(pOvMonth(r.joined))}${r.live ? '' : '<br>示範資料'}</small></td><td>${rate(r.sysDone, r.sysIn)}</td><td>${rate(r.mgrDone, r.mgrIn)}</td><td>${lines(r.active.map(pEsc))}</td><td>${lines(r.expired.map(pEsc))}</td><td>${lines(r.recent.map(([t, d]) => `${pEsc(t)} <small class="m-muted">${pEsc(d)}</small>`))}</td></tr>`).join('')}`
    : `<thead><tr><th>分店</th><th>新人數</th><th>系統任務完成率</th><th>店長派發完成率</th><th>進行中的任務</th><th>已失效的店長派發任務</th></tr></thead><tbody>${groups.map(([b, l]) => `<tr><td><b>${pEsc(V4R_BRANCHES[b])}</b></td><td>${l.length}</td><td>${rate(sum(l, 'sysDone'), sum(l, 'sysIn'))}</td><td>${rate(sum(l, 'mgrDone'), sum(l, 'mgrIn'))}</td><td>${l.reduce((s, r) => s + r.active.length, 0)} 件</td><td>${l.reduce((s, r) => s + r.expired.length, 0)} 件</td></tr>`).join('')}`;
  return `<div class="m-title"><h1 class="m-serif">新人任務狀況</h1><p>${po ? '每位新人的任務完成率、手上的任務和最近完成的任務。' : '各分店的任務完成狀況。個別新人的明細只有 PO 看得到。'}</p></div>
    <div class="p-rk-filter">${pick('area', '區', [[V4R_REGION, V4R_REGION]])}${pick('branch', '分店', Object.entries(V4R_BRANCHES))}${pick('month', '入職月份', months.map(m => [m, pOvMonthName(m)]))}</div>
    <p class="m-muted p-count">共 ${rows.length} 位新人。系統任務沒有期限，只有店長派發的任務會失效。</p>
    <div class="m-table-wrap"><table class="m-table p-rk-table">${table}${rows.length ? '' : '<tr><td colspan="6" class="m-muted">沒有符合的新人</td></tr>'}</tbody></table></div>`;
}

/* ---------- 第二批：版本紀錄（預覽） ---------- */
function pVersionsView() {
  const state = pState();
  const approved = v4cApproved(state);
  return `<div class="m-title"><h1 class="m-serif">版本紀錄 <span class="m-tag">第二批</span></h1><p>第一階段不做，第二批才開發；這裡先預覽。每次核准都是一個新版本，出問題時可還原到任一版，還原也要 PO 核准。</p></div>
    ${pPanel('版本', 'HISTORY', `<table class="m-table"><thead><tr><th>版本</th><th>內容</th><th>送出 → 核准</th><th></th></tr></thead><tbody>
      <tr><td class="m-en">v0</td><td>預設內容</td><td>—</td><td>${approved.length ? '<button type="button" class="m-btn-ghost" data-restore="0">還原到此版</button>' : ''}</td></tr>
      ${approved.map((c, i) => `<tr><td class="m-en">v${i + 1}</td><td>${pTarget(c)}${c.note ? `<br><small class="m-muted">${pEsc(c.note)}</small>` : ''}</td><td>${pEsc(c.createdBy)} → ${pEsc(c.approvedBy)}<br><small class="m-muted">${pTime(c.approvedAt)}</small></td><td>${i + 1 < approved.length ? `<button type="button" class="m-btn-ghost" data-restore="${i + 1}">還原到此版</button>` : '<span class="m-tag is-teal">最新</span>'}</td></tr>`).join('')}</tbody></table>`)}`;
}

/* ---------- 第三批：使用統計（預覽） ---------- */
const pR = (rid, key, fallback) => { try { return JSON.parse(v4rRead(rid, key) || 'null') ?? fallback; } catch { return fallback; } };
function pRookieStats(r) {
  const rid = r.id;
  const usage = pR(rid, 'sinyi-v4-usage-v1', { sessions: [] }).sessions || [];
  const verify = pR(rid, 'sinyi-v4-task-verify-v1', {}) || {};
  const assign = pJson('sinyi-formal-manager-tasks-v1', { tasks: [] }) || { tasks: [] };
  const log = [...(pR(rid, 'sinyi-v4-task-log-v1', []) || []), ...(pJson('sinyi-v4-manager-log-v1', []) || []).filter(e => (e.rookie || 'self') === rid)];
  const practice = pR(rid, 'sinyi-v4-practice-v1', []) || [];
  const journey = pR(rid, 'sinyi-rpg-formal-journey-v1', {}) || {};
  const minutes = Math.round(usage.reduce((s, x) => s + Math.max(0, Date.parse(x.end) - Date.parse(x.start)), 0) / 60000);
  const features = {};
  usage.forEach(x => Object.entries(x.features || {}).forEach(([k, v]) => { features[k] = (features[k] || 0) + v; }));
  const mineAssigned = (assign.tasks || []).filter(t => t.member === rid);
  const acceptedSys = Object.keys(verify.accepted || {});
  const completed = log.filter(e => e.type === 'completed');
  const doneSys = new Set(completed.filter(e => e.source === 'system').map(e => e.taskId));
  const closed = mineAssigned.filter(t => t.status === 'cancelled' || t.status === 'expired').length;
  const accepted = acceptedSys.length + mineAssigned.length;
  const done = doneSys.size + mineAssigned.filter(t => t.status === 'done').length;
  const firstAt = (type, id) => log.filter(e => e.type === type && e.taskId === id).map(e => Date.parse(e.at)).sort()[0];
  const work = [], wait = [];
  for (const id of doneSys) {
    const acc = firstAt('accepted', id), sub = firstAt('submitted', id), ok = firstAt('completed', id);
    if (acc && sub) work.push(sub - acc); else if (acc && ok) work.push(ok - acc);
    if (sub && ok) wait.push(ok - sub);
  }
  const avgH = list => list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length / 36e5 * 10) / 10 : 0;
  return {
    name: journey.name && journey.name !== '新夥伴' ? journey.name : r.name, branch: V4R_BRANCHES[r.branch], live: true, id: rid,
    sessions: usage.length, minutes, features, accepted, done, active: Math.max(0, accepted - done - closed), ended: closed,
    workH: avgH(work), waitH: avgH(wait), practice: practice.length,
    passRate: practice.length ? Math.round(practice.filter(p => p.passed).length / practice.length * 100) : 0,
    avgScore: practice.length ? Math.round(practice.reduce((s, p) => s + p.total, 0) / practice.length * 10) / 10 : 0
  };
}
const P_STAT_COLS = [['name', '新人'], ['branch', '分店'], ['sessions', '使用次數'], ['minutes', '使用時間（分）'], ['accepted', '派入任務數'], ['done', '完成'], ['active', '進行中'], ['ended', '已取消／已失效'], ['workH', '平均作業時間（時）'], ['waitH', '平均等待審核（時）'], ['practice', 'AI 對練次數'], ['passRate', '對練通過率（%）'], ['avgScore', '對練平均分']];
function pStatRows() {
  return V4R_ROOKIES.map(r => v4rHasData(r.id) ? pRookieStats(r) : { ...(P_DEMO_STATS.find(d => d.name === r.name) || { name: r.name, branch: V4R_BRANCHES[r.branch] }), id: r.id, live: false });
}
function pStatsView() {
  const rows = pStatRows();
  const live = rows.filter(r => r.live);
  const base = live.length ? live : rows;
  const sum = k => rows.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  const avg = k => base.length ? Math.round(base.reduce((t, r) => t + (Number(r[k]) || 0), 0) / base.length * 10) / 10 : 0;
  const doneRate = sum('accepted') ? Math.round(sum('done') / sum('accepted') * 100) : 0;
  return `<div class="m-title"><h1 class="m-serif">使用統計 <span class="m-tag">第三批</span></h1><p>第一階段不做（活躍、任務完成、審核時效三項在緩衝期先做成試行指標報表），這裡先預覽。新人明細與匯出的個資範圍待確認（Q5）。</p></div>
    <div class="m-stats m-stats-5">
      <div class="m-stat"><b class="m-en">${rows.length}</b><small>陪伴中新人</small></div>
      <div class="m-stat"><b class="m-en">${avg('minutes')}</b><small>平均每人使用分鐘</small></div>
      <div class="m-stat"><b class="m-en">${doneRate}%</b><small>任務完成率</small></div>
      <div class="m-stat"><b class="m-en">${avg('waitH')}</b><small>平均等待審核（小時）</small></div>
      <div class="m-stat"><b class="m-en">${avg('passRate')}%</b><small>AI 對練通過率</small></div>
    </div>
    ${pPanel('明細', '', `<details class="m-advanced"><summary>展開每位新人的明細（示範資料為虛構）</summary><div class="m-table-wrap"><table class="m-table"><thead><tr>${P_STAT_COLS.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${P_STAT_COLS.map(([k]) => `<td>${k === 'name' ? `${pEsc(r.name)}${r.live ? '' : '<br><small class="m-muted">尚未開始・示範數字</small>'}` : pEsc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`,
      '<button type="button" class="m-btn-gold" id="p-export">匯出 Excel</button>')}`;
}
function pExport() {
  const rows = pStatRows();
  pDownload(`新人使用統計_${v4cToday()}.csv`, [P_STAT_COLS.map(([, l]) => l), ...rows.map(r => P_STAT_COLS.map(([k]) => r[k]))]);
  pToast('已匯出 CSV，可用 Excel 開啟');
}

/* ---------- 綁定 ---------- */
function pBind(main) {
  const on = (sel, fn) => main.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => fn(b)));
  on('[data-edit-task]', b => { pEditing = { target: b.dataset.editTask }; pRender(); window.scrollTo({ top: 0 }); });
  on('[data-task-draft]', b => { const c = pState().changes.find(x => x.id === b.dataset.taskDraft); if (!c) return; pEditing = c.isNew ? { isNew: true, changeId: c.id } : { target: c.target, changeId: c.id }; pRender(); window.scrollTo({ top: 0 }); });
  on('[data-new-task]', () => { pEditing = { isNew: true, route: pFilter.route || 'dev' }; pRender(); window.scrollTo({ top: 0 }); });
  on('[data-cancel-edit]', () => { pEditing = null; pRender(); });
  const taskForm = document.getElementById('p-task-form');
  if (taskForm) {
    v4cBindTripPickers(taskForm);
    const sync = () => {
      const mode = taskForm.elements.mode?.value;
      const rr = taskForm.querySelector('.m-report-rule'), mr = taskForm.querySelector('.m-manager-rule');
      if (rr) rr.hidden = mode !== 'report';
      if (mr) mr.hidden = mode !== 'manager';
      taskForm.querySelector('.p-daily').hidden = taskForm.elements.freq.value !== 'daily';
    };
    taskForm.querySelectorAll('[name="mode"], [name="freq"]').forEach(r => r.addEventListener('change', sync));
    taskForm.elements.tier.addEventListener('change', () => {
      const params = v4cPublished().params, tier = taskForm.elements.tier.value;
      const [d, lo, hi] = (params.tierCoins || V4C_TIER_COINS)[tier], [ed, elo, ehi] = (params.tierExp || V4C_TIER_EXP)[tier];
      taskForm.elements.coins.value = d; // 換難度時帶入該難度的預設金幣、經驗值
      taskForm.elements.exp.value = ed;
      taskForm.querySelector('[data-coin-range]').textContent = `${lo}～${hi}`;
      taskForm.querySelector('[data-exp-range]').textContent = `${elo}～${ehi}`;
    });
    // 類型「全選」：勾或取消整列；個別勾選時同步全選的狀態
    const careerBox = taskForm.querySelector('[data-careers]');
    const syncAll = () => careerBox.querySelectorAll('[data-career-all]').forEach(all => {
      const boxes = [...careerBox.querySelectorAll(`[name="careers"][value^="${all.dataset.careerAll}:"]`)];
      const n = boxes.filter(x => x.checked).length;
      all.checked = n === boxes.length; all.indeterminate = n > 0 && n < boxes.length;
    });
    careerBox.addEventListener('change', e => {
      const all = e.target.closest('[data-career-all]');
      if (all) careerBox.querySelectorAll(`[name="careers"][value^="${all.dataset.careerAll}:"]`).forEach(x => { x.checked = all.checked; });
      syncAll();
    });
    syncAll();
    taskForm.elements.route?.addEventListener('change', () => {
      careerBox.innerHTML = pCareerChecks(taskForm.elements.route.value, []);
      syncAll();
    });
    taskForm.addEventListener('submit', e => { e.preventDefault(); pSubmitTask(taskForm, e.submitter?.dataset.mode || 'draft'); });
  }
  // 待派順序
  on('[data-panel]', b => { pTaskPanel = b.dataset.panel || null; pOrderWork = null; pOrderChangeId = null; pOrderSel = new Set(); pOrderQ = ''; pOrderFlash = []; pImport = null; pRender(); window.scrollTo({ top: 0 }); });
  // 搜尋：打字時重畫，游標留在搜尋框
  const keepTyping = (id, set) => { const el = main.querySelector('#' + id); if (!el) return; el.addEventListener('input', () => { set(el.value); const at = el.selectionStart; pRender(); const again = document.getElementById(id); again.focus(); again.setSelectionRange(at, at); }); };
  keepTyping('p-task-q', v => { pFilter.q = v; pPage = 1; });
  keepTyping('p-order-q', v => { pOrderQ = v; });
  on('[data-page]', b => { pPage = Number(b.dataset.page); pRender(); main.querySelector('.p-task-table')?.scrollIntoView({ block: 'start' }); });
  // 換路線時清掉類型篩選，避免「銷售」配到開發的類型
  on('[data-pill]', b => { const k = b.dataset.pill; pFilter[k] = b.dataset.value; if (k === 'route') pFilter.career = ''; pPage = 1; pRender(); });
  on('[data-toggle-changes]', () => { pShowChanges = !pShowChanges; pRender(); });
  // 調整順序：重畫後保留清單的捲動位置，並把剛移動的任務捲到看得到的地方
  const orderRedraw = () => {
    const top = main.querySelector('.p-order-scroll')?.scrollTop || 0;
    pRender();
    const box = document.querySelector('.p-order-scroll');
    if (!box) return;
    box.scrollTop = top;
    const first = box.querySelector('.is-flash');
    if (first) { const b = box.getBoundingClientRect(), f = first.getBoundingClientRect(); if (f.top < b.top + 40 || f.bottom > b.bottom) box.scrollTop += f.top - b.top - box.clientHeight / 3; }
    pOrderFlash = [];
  };
  on('[data-order-route]', b => { pOrderRoute = b.dataset.orderRoute; pOrderSel = new Set(); pOrderQ = ''; pRender(); });
  on('[data-order-reset]', () => { pOrderWork[pOrderRoute] = [...(v4cPublished().order[pOrderRoute] || [])]; pOrderSel = new Set(); pRender(); });
  main.querySelectorAll('[data-order-pick]').forEach(c => c.addEventListener('change', () => { if (c.checked) pOrderSel.add(c.dataset.orderPick); else pOrderSel.delete(c.dataset.orderPick); orderRedraw(); }));
  main.querySelector('[data-order-pick-all]')?.addEventListener('change', e => { main.querySelectorAll('[data-order-pick]').forEach(c => { if (e.target.checked) pOrderSel.add(c.dataset.orderPick); else pOrderSel.delete(c.dataset.orderPick); }); orderRedraw(); });
  main.querySelectorAll('[data-order-pos]').forEach(inp => {
    const go = () => { const n = parseInt(inp.value, 10); const id = inp.dataset.orderPos; const list = pOrderWork[pOrderRoute]; if (!n || n - 1 === list.indexOf(id)) { inp.value = list.indexOf(id) + 1; return; } pOrderMove(pOrderRoute, [id], n - 1); orderRedraw(); };
    inp.addEventListener('change', go);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  });
  on('[data-order-bulk]', b => {
    const how = b.dataset.orderBulk, list = pOrderWork[pOrderRoute], ids = list.filter(id => pOrderSel.has(id));
    if (how === 'clear') { pOrderSel = new Set(); return orderRedraw(); }
    if (how === 'pos') { const n = parseInt(document.getElementById('p-bulk-pos').value, 10); if (!n || n < 1) return pToast('請填要移到第幾位'); pOrderMove(pOrderRoute, ids, n - 1); }
    else pOrderMove(pOrderRoute, ids, how === 'top' ? 0 : list.length);
    orderRedraw();
  });
  // 拖曳：拖勾選中的任務時，勾選的會一起移動
  let dragIds = null;
  main.querySelectorAll('[data-order-row]').forEach(tr => {
    tr.addEventListener('dragstart', e => { const id = tr.dataset.orderRow; dragIds = pOrderSel.has(id) ? pOrderWork[pOrderRoute].filter(x => pOrderSel.has(x)) : [id]; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); tr.classList.add('is-dragging'); });
    tr.addEventListener('dragend', () => tr.classList.remove('is-dragging'));
    tr.addEventListener('dragover', e => { if (!dragIds) return; e.preventDefault(); const r = tr.getBoundingClientRect(); tr.classList.toggle('drop-before', e.clientY < r.top + r.height / 2); tr.classList.toggle('drop-after', e.clientY >= r.top + r.height / 2); });
    tr.addEventListener('dragleave', () => tr.classList.remove('drop-before', 'drop-after'));
    tr.addEventListener('drop', e => {
      e.preventDefault();
      if (!dragIds) return;
      const target = tr.dataset.orderRow, after = tr.classList.contains('drop-after');
      if (!dragIds.includes(target)) { const rest = pOrderWork[pOrderRoute].filter(id => !dragIds.includes(id)); pOrderMove(pOrderRoute, dragIds, rest.indexOf(target) + (after ? 1 : 0)); }
      dragIds = null; orderRedraw();
    });
  });
  on('[data-order-save]', b => pSaveOrder(b.dataset.orderSave));
  on('[data-order-cancel]', () => { pOrderWork = null; pOrderChangeId = null; pTaskPanel = null; pRender(); });
  // 匯入
  on('[data-template]', pTemplate);
  main.querySelector('[data-import-file]')?.addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    // 12/7：中文版 Excel 另存的 CSV 預設是 Big5；先試 UTF-8，讀不出來改用 Big5
    reader.onload = () => { const buf = reader.result; let text; try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { text = new TextDecoder('big5').decode(buf); } pImport = pCheckImport(f.name, text.replace(/^\uFEFF/, '')); pRender(); };
    reader.readAsArrayBuffer(f);
  });
  on('[data-import-save]', b => pSaveImport(b.dataset.importSave));
  on('[data-import-clear]', () => { pImport = null; pRender(); });
  // 適性測驗
  const quizWork = () => { if (!pQuizWork) { pQuizWork = pClone(v4cPublished().quiz); pQuizChangeId = null; } return pQuizWork; };
  on('[data-q-edit]', b => { const i = Number(b.dataset.qEdit); pQuizBackup = pClone(quizWork()[i]); pQuizEdit = i; pRender(); window.scrollTo({ top: 0 }); });
  on('[data-q-del]', b => {
    const i = Number(b.dataset.qDel), w = quizWork(), q = w[i];
    // 12/7 Q10 定案：所有題目都可以刪；刪掉「能接受的代價」「啟動意願」時，同分比較跳過該步驟。只擋整類刪光
    if (w.filter(x => x.part === q.part).length <= 1) return pToast('每一類至少要留一題');
    if (!confirm(`確定刪除第 ${i + 1} 題？`)) return; w.splice(i, 1); pRender();
  });
  on('[data-q-add]', b => {
    const w = quizWork(), part = b.dataset.qAdd;
    const q = { id: Math.max(0, ...w.map(x => x.id), ...V4C_BASE_QUIZ.map(x => x.id)) + 1, part, facet: '', type: 'single', targetCount: 1, category: '', title: '', hint: P_QHINT.single, options: pQuizTypes(part).map(k => ({ key: k, headline: '', rawText: '' })) };
    const last = w.map(x => x.part).lastIndexOf(part);
    w.splice(last + 1, 0, q);
    pQuizBackup = null; pQuizEdit = last + 1; pRender(); window.scrollTo({ top: 0 });
  });
  on('[data-q-done]', () => { pQuizCollect(); const q = pQuizWork[pQuizEdit]; if (!q.title.trim()) return pToast('請填寫題目'); if (q.options.some(o => !v4qHead(q, o).trim())) return pToast('選項小標不可空白'); if (q.options.some(o => !v4qText(o))) return pToast('選項說明不可空白'); const ke = pQuizKeyErrors(q); if (ke.length) return pToast(ke[0]); pQuizEdit = null; pQuizBackup = null; pRender(); });
  on('[data-q-cancel]', () => { if (pQuizBackup) pQuizWork[pQuizEdit] = pQuizBackup; else pQuizWork.splice(pQuizEdit, 1); pQuizEdit = null; pQuizBackup = null; pRender(); });
  on('[data-quiz-edit]', b => { const c = pState().changes.find(x => x.id === b.dataset.quizEdit); if (!c) return; pQuizWork = pClone(c.after); pQuizChangeId = c.id; pQuizEdit = null; if (typeof adminGo === 'function') adminGo('quiz', true); else pGo('quiz', true); });
  on('[data-quiz-cancel]', () => { if (!confirm('放棄這次所有題目的修改？')) return; pQuizWork = null; pQuizChangeId = null; pRender(); });
  on('[data-quiz-save]', b => pQuizSave(b.dataset.quizSave));
  const quizForm = document.getElementById('p-quiz-form');
  if (quizForm) {
    quizForm.addEventListener('change', e => {
      if (e.target.tagName !== 'SELECT') return pQuizCollect();
      const q = pQuizWork[pQuizEdit];
      pQuizCollect();
      if (e.target.dataset.k === 'type') { q.hint = P_QHINT[q.type]; if (q.type === 'worst') q.facet = 'worst'; else if (q.facet === 'worst') q.facet = ''; }
      if (e.target.dataset.k === 'part') pQuizFitOptions(q);
      pRender();
    });
  }
  // 參數
  const paramsForm = document.getElementById('p-params-form');
  paramsForm?.addEventListener('submit', e => { e.preventDefault(); pSubmitParams(paramsForm, e.submitter?.dataset.mode || 'draft'); });
  // 草稿、核准
  on('[data-submit]', b => {
    const state = pState(); const c = state.changes.find(x => x.id === b.dataset.submit);
    if (c?.type === 'quiz') { const e = pQuizValidate(c.after); if (e.length) return pToast(e[0]); }
    if (c) { c.status = 'pending'; c.submittedAt = new Date().toISOString(); c.feedback = c.feedback || ''; v4cSave(state); pToast('已送 PO 核准'); pRender(); }
  });
  // 繼續修改：系統參數、待派順序的草稿或被退回的單，更新同一張
  on('[data-resume]', b => {
    const c = pState().changes.find(x => x.id === b.dataset.resume && ['draft', 'returned'].includes(x.status));
    if (!c) return;
    if (c.type === 'params') pParamsChangeId = c.id;
    else {
      const order = v4cPublished().order;
      pOrderWork = Object.fromEntries(Object.keys(V4C_ROUTES).map(r => { const cur = order[r] || [], list = (c.after || {})[r] || []; return [r, [...list.filter(id => cur.includes(id)), ...cur.filter(id => !list.includes(id))]]; }));
      pOrderChangeId = c.id; pOrderSel = new Set(); pOrderQ = ''; pOrderFlash = []; pTaskPanel = 'order';
    }
    pShowChanges = false; pRender(); window.scrollTo({ top: 0 });
  });
  on('[data-params-cancel]', () => { pParamsChangeId = null; pRender(); });
  on('[data-drop]', b => { if (!confirm('確定刪除這張變更單？')) return; const state = pState(); state.changes = state.changes.filter(x => x.id !== b.dataset.drop); v4cSave(state); pToast('已刪除'); pRender(); });
  on('[data-approve]', b => pDecide(b.dataset.approve, true));
  on('[data-return]', b => pDecide(b.dataset.return, false, b.closest('.m-card').querySelector('[data-feedback]')?.value.trim()));
  on('[data-restore]', b => {
    const n = Number(b.dataset.restore);
    const state = pState();
    if (state.changes.some(c => c.type === 'restore' && c.status === 'pending')) return pToast('已有還原在等 PO 核准');
    state.changes.push(pNewChange({ type: 'restore', restoreTo: n, snapshot: v4cVersion(n, state), status: 'pending', submittedAt: new Date().toISOString(), note: `還原到 v${n}` }));
    v4cSave(state);
    pToast(`已送出還原到 v${n}，等 PO 核准`);
    pRender();
  });
  document.getElementById('p-export')?.addEventListener('click', pExport);
  main.querySelectorAll('[data-rk]').forEach(s => s.addEventListener('change', () => { pRk[s.dataset.rk] = s.value; pRender(); }));
  // 總覽
  main.querySelector('#p-ov-x')?.addEventListener('change', e => { pOvX = e.target.value; pRender(); });
  main.querySelector('#p-ov-y')?.addEventListener('change', e => { pOvY = e.target.value; pRender(); });
  on('[data-ov-cohort]', b => { pOvCohort = b.dataset.ovCohort; pOvFrom = ''; pOvTo = ''; pRender(); });
  ['p-ov-from', 'p-ov-to'].forEach(id => main.querySelector('#' + id)?.addEventListener('change', e => { if (id === 'p-ov-from') pOvFrom = e.target.value; else pOvTo = e.target.value; pRender(); }));
  on('[data-go]', b => adminGo(b.dataset.go));
}

// 版本紀錄（第二批）、使用統計（第三批）還沒開發，不放進選單；程式先保留
const P_VIEWS = { home: pOverviewView, rookies: pRookiesView, tasks: pTasksView, quiz: pQuizView, params: pParamsView, approvals: pApprovalsView };
// 12/7：變更單種類對應的頁面（總覽的待辦按鈕用）
function pTypeView(c) { return !c ? 'tasks' : c.type === 'quiz' ? 'quiz' : c.type === 'params' ? 'params' : 'tasks'; }
// 12/7：有還沒存的修改（換頁、切身分前提醒）
function pHasWork() {
  if (pEditing || pImport || pQuizWork) return true;
  const pf = document.getElementById('p-params-form');
  if (pf && [...pf.elements].some(el => el.tagName === 'INPUT' && el.value !== el.defaultValue)) return true;
  if (pOrderWork) { const pub = v4cPublished(); return Object.keys(pOrderWork).some(r => JSON.stringify(pOrderWork[r]) !== JSON.stringify(pub.order[r] || [])); }
  return false;
}
// 放棄還沒存的修改（切換身分時確認後使用）
function pDropWork() {
  pEditing = null; pImport = null; pQuizWork = null; pQuizEdit = null; pQuizBackup = null; pQuizChangeId = null;
  pOrderWork = null; pOrderChangeId = null; pParamsChangeId = null; pTaskPanel = null;
  document.getElementById('p-params-form')?.reset();
}
function pPendingCount() { return pState().changes.filter(c => c.status === 'pending').length; }
function pRender() {
  const main = document.getElementById('m-main');
  main.innerHTML = P_VIEWS[pView]();
  pBind(main);
  const n = pPendingCount();
  const badge = document.querySelector('[data-count="approvals"]');
  if (badge) { badge.textContent = n || ''; badge.hidden = !n; }
}
function pGo(view, keepWork) {
  if (!P_VIEWS[view]) return false;
  pView = view;
  pEditing = null;
  pImport = null;
  pOrderWork = null; pOrderSel = new Set(); pOrderQ = ''; pPage = 1;
  pTaskPanel = null;
  pOrderChangeId = null; pParamsChangeId = null;
  pShowChanges = false;
  if (!keepWork) { pQuizWork = null; pQuizChangeId = null; pQuizEdit = null; pQuizBackup = null; }
  pRender();
  return true;
}
