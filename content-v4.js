/* =========================================================
   遊戲內容設定（新人 APP、店長後台、PM 後台共用）
   - 系統任務與系統參數的「預設值」寫在這裡。
   - PM 在 PM 後台修改 → 產生「變更單」→ PO 核准後才生效（可設定生效日）。
   - 目前生效的內容＝預設值依序套上已核准、已到生效日的變更單。
   - 尚未接資料庫：變更單存在 localStorage 的 sinyi-v4-content-v1。
   ========================================================= */
const V4_CONTENT_KEY = 'sinyi-v4-content-v1';

// 日報表的行程分類（新人 KEY 日報表、店長審核後產生的「行程資料表」使用同一套分類）：行程項目 → 行程方式 → 經營行為。
// 公開版只放示意分類；真實分類放在本機的 trip-catalog.local.js（不上傳），存在時優先使用。
// 一筆行程的代碼＝「項目|方式|行為」；行為寫 * 代表該方式下全部行為；第 3 欄是行程項目說明
const V4C_TRIP_SAMPLE = [
  ['社區經營', { 面訪: ['拜訪社區管理員', '住戶互動', '社區派報'], 非面訪: ['電話關懷'], 基礎作業: ['整理社區資料'] }, '示意分類：在負責的社區經營人脈'],
  ['屋主開發', { 面訪: ['拜訪屋主', '查看屋況'], 非面訪: ['電話詢問在售狀態'], 基礎作業: ['準備開發資料'] }, '示意分類：開發有意出售的屋主'],
  ['買方服務', { 面訪: ['需求訪談', '帶看'], 非面訪: ['電話聯繫', '約看'], 基礎作業: ['整理買方資料'] }, '示意分類：服務有購屋需求的客戶']
];
const V4C_TRIP = (typeof window !== 'undefined' && window.V4C_TRIP_LOCAL) || V4C_TRIP_SAMPLE;
const v4cTripLabel = key => { const [item, mode, act] = String(key).split('|'); return `${item}・${mode}・${act === '*' ? '全部' : act}`; };
const v4cRuleText = (trips, min) => `${(trips || []).map(v4cTripLabel).join('、') || '（未設定）'} 累計 ≥ ${min || 1} 筆`;
// 一天的日報：{ 行程代碼: 筆數 }；規則可含 * 代表該方式全部行為
function v4cTripCount(values, trips) {
  let sum = 0;
  for (const [key, n] of Object.entries(values || {})) {
    const [item, mode] = key.split('|');
    if ((trips || []).some(t => t === key || t === `${item}|${mode}|*`)) sum += Number(n) || 0;
  }
  return sum;
}
const V4C_TIERS = { S: ['小', 20], M: ['中', 40], L: ['大', 80] };
const V4C_SKILLS = {
  hard_know: { label: '專業', items: { tax: '稅務', mortgage: '貸款', contract: '契據', law: '不動產法規', market: '商圈行情' } },
  soft_dev: { label: '開發', items: { dev_local: '地緣深耕', dev_track: '踩線', dev_resource: '資源盤點', dev_brand: '個人品牌' } },
  soft_sal: { label: '銷售', items: { sal_stranger: '陌生獲客', sal_present: '物件介紹', sal_resource: '資源盤點', sal_market: '行銷' } }
};
const V4C_ROUTES = { dev: '開發路線', sal: '銷售路線', com: '冒險基本功' };
// 職業（適性測驗推薦的起步類型）：開發 5 種、銷售 4 種；冒險基本功只有共用版（C0-02）
const V4C_CAREERS = {
  dev: { A: '社區經營型', B: '商圈經營型', C: '網路社群經營型', D: '人脈經營型', F: '市場物件經營型' },
  sal: { A: '社區經營型', B: '商圈經營型', C: '網路社群經營型', D: '人脈經營型' }
};
const V4C_TYPE_NAMES = { A: '社區', B: '商圈', C: '網路社群', D: '人脈', F: '市場物件' };
// 各難度的金幣［預設, 最小, 最大］（暫定，待 PM 12 月底定案，PRD Q2）；經驗值第一批固定（Q1）
const V4C_TIER_COINS = { S: [150, 100, 200], M: [200, 150, 250], L: [300, 250, 400] };
// 12/4：經驗值也改成各難度一個範圍，PM 在範圍內調整［預設, 最小, 最大］（範圍暫定，待 PRD Q1 定案）
const V4C_TIER_EXP = { S: [20, 10, 30], M: [40, 30, 60], L: [80, 60, 120] };
// 能力名稱加上分類，避免開發、銷售的「資源盤點」分不出來
const v4cSkillLabel = key => { for (const g of Object.values(V4C_SKILLS)) if (g.items[key]) return `${g.items[key]}（${g.label}）`; return key; };

// 系統任務預設值：判定方式、日報規則、難度、成長能力（[分類, 技能, 權重]，最多 3 項，權重合計 1）
// native：社區勘查沿用既有流程（店長在後台審核勘查內容）
const V4C_BASE_TASKS = {
  dev_m_01: { route: 'dev', title: '完成 D1 大樓的社區勘查', mode: 'manager', native: true, tier: 'M', abilities: [['soft_dev', 'dev_local', 0.5], ['hard_know', 'market', 0.5]] },
  dev_m_02: { route: 'dev', title: '實地走訪，辨識主力大樓生活機能', mode: 'report', trips: ['社區經營|面訪|拜訪社區管理員'], min: 1, tier: 'S', abilities: [['soft_dev', 'dev_local', 0.6], ['soft_dev', 'dev_track', 0.4]] },
  dev_m_03: { route: 'dev', title: '整理社區筆記與三個想請教的問題', mode: 'manager', tier: 'M', abilities: [['hard_know', 'market', 0.6], ['soft_dev', 'dev_local', 0.4]] },
  dev_m_04: { route: 'dev', title: '社區管理員破冰並獲得第一手情資', mode: 'manager', tier: 'M', abilities: [['soft_dev', 'dev_local', 1]] },
  sal_m_01: { route: 'sal', title: '接收可聯繫的舊買資源並了解現況', mode: 'manager', tier: 'M', abilities: [['soft_sal', 'sal_resource', 0.6], ['soft_dev', 'dev_resource', 0.4]] },
  sal_m_02: { route: 'sal', title: '準備釐清需求的問題清單', mode: 'manager', tier: 'S', abilities: [['soft_sal', 'sal_present', 1]] },
  sal_m_03: { route: 'sal', title: '完成首次電話或訊息聯繫', mode: 'report', trips: ['買方服務|非面訪|電話聯繫'], min: 1, tier: 'S', abilities: [['soft_sal', 'sal_resource', 0.5], ['soft_sal', 'sal_stranger', 0.5]] },
  sal_m_04: { route: 'sal', title: '久未互動舊買重新回應並同意看屋', mode: 'report', trips: ['買方服務|非面訪|約看', '買方服務|面訪|帶看'], min: 1, tier: 'L', abilities: [['soft_sal', 'sal_present', 0.6], ['soft_sal', 'sal_resource', 0.4]] },
  com_m_01: { route: 'com', title: '嘗試一次陌生接觸，練習非主力技能', mode: 'report', trips: ['社區經營|面訪|社區派報', '屋主開發|面訪|拜訪屋主'], min: 1, tier: 'S', abilities: [['soft_sal', 'sal_stranger', 1]] },
  com_m_02: { route: 'com', title: '比較相鄰兩個生活圈的環境差異', mode: 'manager', tier: 'M', abilities: [['hard_know', 'market', 1]] },
  com_m_03: { route: 'com', title: '追蹤所選生活圈的一項新市場訊號', mode: 'manager', tier: 'M', abilities: [['hard_know', 'market', 0.5], ['soft_dev', 'dev_track', 0.5]] }
};
// 12/3 PRD：每個任務另有任務內容（給新人看）、提交提示、審核說明（給店長）、金幣、頻率、上下架、適用類型
// 12/4：拿掉「職業專屬版本」；要給不同類型不同內容，就開不同任務、各自勾適用類型
const V4C_TASK_DEFAULTS = { desc: '', hint: '', reviewNote: '', freq: 'once', startAt: '', endAt: '', active: true, careers: [] };
// careers：適用類型（可複選），代碼「路線:類型」如 dev:A、sal:D；空陣列＝全部類型。開發任務只能選開發類型、銷售任務只能選銷售類型
// 12/4：冒險基本功是全部人通用，不讓 PM 選類型（一律空陣列＝全部）
const v4cCareerOptions = route => route === 'com' ? [] : [route];
const v4cCareerLabel = code => { const [p, c] = String(code).split(':'); return `${p === 'dev' ? '開發' : '銷售'}・${(V4C_CAREERS[p] || {})[c] || c}`; };
const v4cCareersText = list => (list && list.length) ? list.map(v4cCareerLabel).join('、') : '全部類型';
// 新人符合任務的適用類型嗎？careerOf(路線) 回傳新人該路線的類型代碼
const v4cCareerMatch = (t, careerOf) => !t.careers || !t.careers.length || !careerOf || t.careers.some(code => { const [p, c] = code.split(':'); return careerOf(p) === c; });
const v4cDefaults = () => JSON.parse(JSON.stringify(V4C_TASK_DEFAULTS));
const V4C_BASE_DESC = {
  dev_m_01: '到冒險地圖上的社區實地勘查，記錄社區規模、管理方式與住戶組成，送店長審核。',
  dev_m_02: '實地走訪主力大樓周邊，辨識生活機能；日報表有拜訪社區管理員的行程即完成。',
  dev_m_03: '整理這個社區的觀察筆記，並寫下三個想請教店長或學長的問題。',
  dev_m_04: '和社區管理員建立關係，取得第一手的在售或搬遷訊息。',
  sal_m_01: '接收店長提供、可聯繫的舊買名單，了解每位買方目前的狀況。',
  sal_m_02: '準備一份釐清買方需求的問題清單，送店長確認。',
  sal_m_03: '對舊買完成第一次電話或訊息聯繫；日報表有電話聯繫的行程即完成。',
  sal_m_04: '讓久未互動的舊買重新回應，並約到看屋。',
  com_m_01: '嘗試一次陌生接觸（派報或拜訪屋主），練習非主力的技能。',
  com_m_02: '比較相鄰兩個生活圈的環境差異，寫成重點送店長。',
  com_m_03: '追蹤你選的生活圈的一項新市場訊號，說明它代表什麼。'
};
// 預設任務的適用類型（示意，依任務內容先分；PM 可在後台改）。沒列的＝全部類型
const V4C_BASE_CAREERS = {
  dev_m_01: ['dev:A', 'dev:B'], dev_m_02: ['dev:A', 'dev:B'], dev_m_03: ['dev:A'], dev_m_04: ['dev:A'],
  sal_m_01: ['sal:D'], sal_m_03: ['sal:D'], sal_m_04: ['sal:D']
};
for (const [id, t] of Object.entries(V4C_BASE_TASKS)) Object.assign(t, v4cDefaults(), { desc: V4C_BASE_DESC[id] || '', coins: V4C_TIER_COINS[t.tier][0], exp: V4C_TIER_EXP[t.tier][0], careers: V4C_BASE_CAREERS[id] || [] },t.mode === 'manager' ? { hint: '用文字說明你做了什麼、看到什麼。' } : {});
// 待派順序：每條路線一份清單，任務庫依三條路線輪流派入（RB-13：PM 可調整，調整也要 PO 核准）
const V4C_BASE_ORDER = { dev: ['dev_m_01', 'dev_m_02', 'dev_m_03', 'dev_m_04'], sal: ['sal_m_01', 'sal_m_02', 'sal_m_03', 'sal_m_04'], com: ['com_m_01', 'com_m_02', 'com_m_03'] };
function v4cInterleave(order) {
  const lists = Object.keys(V4C_ROUTES).map(r => (order && order[r]) || []);
  const out = [];
  for (let i = 0; i < Math.max(0, ...lists.map(l => l.length)); i++) lists.forEach(l => { if (l[i]) out.push(l[i]); });
  return out;
}
const V4C_POOL_ORDER = v4cInterleave(V4C_BASE_ORDER);
// 預設任務的編號照預設順序 1、2、3…
for (const list of Object.values(V4C_BASE_ORDER)) list.forEach((id, i) => { if (V4C_BASE_TASKS[id]) V4C_BASE_TASKS[id].no = i + 1; });
// 本機有真實分類時，系統任務改用真實行程
if (typeof window !== 'undefined' && window.V4C_TASK_TRIPS_LOCAL) for (const [id, trips] of Object.entries(window.V4C_TASK_TRIPS_LOCAL)) if (V4C_BASE_TASKS[id]) V4C_BASE_TASKS[id].trips = trips;
// 系統參數預設值
// 11/24：不設店長審核期限；新增任務庫數量 N（新人任務庫一直維持 N 個系統任務，完成一個自動補一個）
// 11/25：不設退回上限（退回幾次都不結束任務）；店長派發金幣上限暫定 500
const V4C_BASE_PARAMS = { poolSize: 5, perDay: 3, expPerDay: 120, active: 5, coinMax: 500, tierCoins: JSON.parse(JSON.stringify(V4C_TIER_COINS)), tierExp: JSON.parse(JSON.stringify(V4C_TIER_EXP)) };
const V4C_PARAM_NAMES = { poolSize: '任務庫數量 N（每位新人同時進行的系統任務）', perDay: '店長每日派發件數上限（每位新人）', expPerDay: '店長每日派發經驗上限（每位新人）', active: '派發任務同時進行中上限', coinMax: '店長派發金幣上限' };

const v4cClone = v => JSON.parse(JSON.stringify(v));
function v4cLoad() {
  try { const v = JSON.parse(localStorage.getItem(V4_CONTENT_KEY) || 'null'); if (v && v.version === 1) return { changes: v.changes || [], staff: v.staff || [] }; } catch { /* 讀不到就用預設 */ }
  return { changes: [], staff: [] };
}
function v4cSave(state) {
  try { localStorage.setItem(V4_CONTENT_KEY, JSON.stringify({ version: 1, ...state })); return true; } catch { return false; }
}
const v4cToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// 已核准的變更單（依核准順序），可只取到第 n 版
function v4cApproved(state = v4cLoad()) {
  return state.changes.filter(c => c.status === 'approved').sort((a, b) => String(a.approvedAt).localeCompare(String(b.approvedAt)));
}
// 變更單種類（第一批）：task 新增或修改任務、import Excel 匯入（多筆一張）、order 待派順序、quiz 適性測驗（整份題庫一張）、params 系統參數；restore 還原屬第二批
// 12/4：任務編號（給人看的）＝路線字首＋流水號，例如 開001、銷012、基003；核准新增時依路線接著編，之後不會變
const V4C_NO_PREFIX = { dev: '開', sal: '銷', com: '基' };
const v4cTaskNo = t => (t && t.no ? `${V4C_NO_PREFIX[t.route] || ''}${String(t.no).padStart(3, '0')}` : '');
function v4cApplyTask(out, target, after, isNew) {
  if (isNew) {
    out.tasks[target] = { ...v4cDefaults(), ...v4cClone(after) };
    const route = out.tasks[target].route;
    out.tasks[target].no = Math.max(0, ...Object.values(out.tasks).filter(t => t.route === route && t.no).map(t => t.no)) + 1;
    if (!(out.order[route] || []).includes(target)) (out.order[route] ||= []).push(target);
  } else if (out.tasks[target]) out.tasks[target] = { ...out.tasks[target], ...v4cClone(after) };
}
function v4cFold(changes) {
  const out = { tasks: v4cClone(V4C_BASE_TASKS), params: v4cClone(V4C_BASE_PARAMS), order: v4cClone(V4C_BASE_ORDER), quiz: v4cClone(V4C_BASE_QUIZ), quizVersion: 1 };
  for (const c of changes) {
    if (c.type === 'task' && c.target) v4cApplyTask(out, c.target, c.after, c.isNew);
    else if (c.type === 'import') (c.items || []).forEach(it => it.target && v4cApplyTask(out, it.target, it.after, it.isNew));
    // 調整順序只排序：送出後才新增的任務沒在這張單裡，接在該路線最後
    else if (c.type === 'order') for (const [r, list] of Object.entries(c.after || {})) {
      const cur = out.order[r] || [];
      out.order[r] = [...list.filter(id => cur.includes(id)), ...cur.filter(id => !list.includes(id))];
    }
    else if (c.type === 'quiz') { out.quiz = v4cClone(c.after); out.quizVersion += 1; }
    else if (c.type === 'params') out.params = { ...out.params, ...v4cClone(c.after) };
    else if (c.type === 'restore' && c.snapshot) Object.assign(out, v4cClone(c.snapshot));
  }
  return out;
}
// 新人看到的標題與內容（12/4 拿掉職業專屬版本後，各類型都看同一份）
function v4cTaskText(t) {
  return { title: (t && t.title) || '', desc: (t && t.desc) || '' };
}
// 任務庫的待派清單：三條路線輪流，只取上架、單次的任務；每天重複的任務另外派、不佔 N 個名額（C0-07）
function v4cPoolOrder(pub = v4cPublished(), careerOf = null) {
  return v4cInterleave(pub.order).filter(id => pub.tasks[id] && pub.tasks[id].active !== false && pub.tasks[id].freq !== 'daily' && v4cCareerMatch(pub.tasks[id], careerOf));
}
/* ---------- 適性測驗：作答中沿用開始作答時的版本（RC-07） ---------- */
const V4_QUIZ_INUSE_KEY = 'sinyi-v4-quiz-inuse-v1';
function v4cQuizStart(restart = false) {
  try {
    if (!restart) { const saved = JSON.parse(localStorage.getItem(V4_QUIZ_INUSE_KEY) || 'null'); if (saved && Array.isArray(saved.quiz) && saved.quiz.length) return saved.quiz; }
    const pub = v4cPublished();
    localStorage.setItem(V4_QUIZ_INUSE_KEY, JSON.stringify({ version: pub.quizVersion, quiz: pub.quiz }));
    return pub.quiz;
  } catch { return v4cClone(V4C_BASE_QUIZ); }
}
const v4cQuizVersionInUse = () => { try { return JSON.parse(localStorage.getItem(V4_QUIZ_INUSE_KEY) || 'null')?.version || 1; } catch { return 1; } };
// 目前生效的內容：已核准且已到生效日
function v4cPublished(state = v4cLoad()) {
  const today = v4cToday();
  return v4cFold(v4cApproved(state).filter(c => !c.effectiveAt || c.effectiveAt <= today));
}
// 版本 n（第 n 張生效的變更單之後）的完整內容，供還原用
function v4cVersion(n, state = v4cLoad()) {
  return v4cFold(v4cApproved(state).slice(0, n));
}

/* ---------- 後台用：行程分類選擇器（店長後台、PM 後台共用） ---------- */
const v4cEsc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function v4cTripPickerHTML(name, selected = []) {
  return `<div class="m-trip-picker" data-name="${name}"><input type="hidden" name="${name}" value="${v4cEsc(JSON.stringify(selected))}">
    <div class="m-trip-chips"></div>
    <div class="m-trip-selects"><select data-level="item" aria-label="行程項目">${V4C_TRIP.map(([item]) => `<option>${v4cEsc(item)}</option>`).join('')}</select>
      <select data-level="mode" aria-label="行程方式"></select><select data-level="act" aria-label="經營行為"></select>
      <button type="button" class="m-btn-ghost" data-add-trip>加入</button></div><small class="m-muted m-trip-desc"></small></div>`;
}
function v4cBindTripPickers(root) {
  root.querySelectorAll('.m-trip-picker').forEach(picker => {
    const hidden = picker.querySelector('input[type=hidden]');
    const [itemSel, modeSel, actSel] = ['item', 'mode', 'act'].map(l => picker.querySelector(`[data-level=${l}]`));
    const modes = () => (V4C_TRIP.find(([item]) => item === itemSel.value) || V4C_TRIP[0])[1];
    const fillActs = () => { actSel.innerHTML = '<option value="*">（此方式全部行為）</option>' + (modes()[modeSel.value] || []).map(a => `<option>${v4cEsc(a)}</option>`).join(''); };
    const fillModes = () => { modeSel.innerHTML = Object.keys(modes()).map(m => `<option>${m}</option>`).join(''); fillActs(); const d = picker.querySelector('.m-trip-desc'); if (d) d.textContent = (V4C_TRIP.find(([item]) => item === itemSel.value) || [])[2] || ''; };
    const list = () => { try { return JSON.parse(hidden.value) || []; } catch { return []; } };
    const draw = () => {
      picker.querySelector('.m-trip-chips').innerHTML = list().map((k, i) => `<span class="m-trip-chip">${v4cEsc(v4cTripLabel(k))}<button type="button" data-del-trip="${i}" aria-label="移除">×</button></span>`).join('') || '<span class="m-muted">尚未選擇行程</span>';
      picker.querySelectorAll('[data-del-trip]').forEach(b => b.addEventListener('click', () => { const l = list(); l.splice(Number(b.dataset.delTrip), 1); hidden.value = JSON.stringify(l); draw(); }));
    };
    itemSel.addEventListener('change', fillModes);
    modeSel.addEventListener('change', fillActs);
    picker.querySelector('[data-add-trip]').addEventListener('click', () => {
      const key = `${itemSel.value}|${modeSel.value}|${actSel.value}`;
      const l = list();
      if (!l.includes(key)) l.push(key);
      hidden.value = JSON.stringify(l);
      draw();
    });
    fillModes();
    draw();
  });
}
