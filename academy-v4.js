/* =========================================================
   V4 試煉（#tab-academy）：試煉之塔（6-1～6-4）＋實戰對練 VS／戰鬥中／結算（6-5～6-7）
   - 題目、補課影片、重答、AI 對練評分全部沿用既有函式；這裡只重排與換外觀。
   - 試煉之塔不鎖關（既有沒有答錯次數限制），HP 只顯示 3 顆心。
   ========================================================= */
const V4_TOWER_NAMES = { tax: '稅務塔', mortgage: '貸款塔', contract: '契據塔', law: '法規塔', market: '行情塔' };

/* ---------- 試煉之塔 ---------- */
// 只讀舊糖果地圖裡的節點（塔的按鈕刻意不用同樣的 onclick，避免被既有程式的 querySelector 誤抓）
function v4StageNode(n) { return document.querySelector(`.v4-old-candy [onclick="launchSchoolStage(${n})"], #academy-subtab-school-view > .rounded-3xl [onclick="launchSchoolStage(${n})"]`); }
function v4StageInfo(n) {
  const node = v4StageNode(n);
  if (!node) return null;
  const badge = node.firstElementChild?.textContent.trim() || '';
  const caption = node.lastElementChild?.textContent.trim() || '';
  const stars = (badge.match(/⭐/g) || []).length;
  const passed = /✓/.test(badge) || stars > 0;
  return { n, caption, badge, stars: /✓/.test(badge) ? 3 : stars, passed, pending: badge.includes('補課') };
}

function v4BuildTower() {
  const view = document.getElementById('academy-subtab-school-view');
  if (!view || document.getElementById('v4-tower')) return;
  const candy = v4StageNode(1)?.closest('.rounded-3xl');
  if (candy) candy.classList.add('v4-old-candy');
  const tower = document.createElement('section');
  tower.id = 'v4-tower';
  tower.innerHTML = `<div class="v4-tower-head"><div><small class="v4-en">TRIAL TOWER</small><b class="v4-serif" id="v4-tower-name">稅務塔</b></div>
      <div class="v4-hp" aria-label="生命 3 顆（不扣關卡）">♥♥♥</div></div>
    <div class="v4-tower-body" id="v4-tower-floors"></div>
    <div class="v4-tower-foot"><p class="v4-parch" id="v4-tower-tip">答錯沒關係，看完補課短片就能重答！</p>
      <button type="button" class="v4-btn-gold" id="v4-tower-go">挑戰 1F</button></div>`;
  (candy || view.lastElementChild).before(tower);
  for (const [dom, name] of Object.entries(V4_TOWER_NAMES)) {
    const btn = document.getElementById('school-dom-' + dom);
    if (btn && !btn.dataset.v4) { btn.dataset.v4 = '1'; btn.textContent = btn.textContent.trim().split(/\s+/)[0] + ' ' + name; }
  }
  view.firstElementChild?.setAttribute('id', 'v4-tower-tabs');
  // 既有程式會改動舊節點的徽章與文字（formal-training），觀察後同步塔的樓層
  if (candy) new MutationObserver(() => v4RenderTower()).observe(candy, { subtree: true, childList: true, characterData: true });
}

function v4RenderTower() {
  const floors = document.getElementById('v4-tower-floors');
  if (!floors) return;
  const domain = v4Safe(() => currentSchoolDomain, 'tax');
  document.getElementById('v4-tower-name').textContent = V4_TOWER_NAMES[domain] || '試煉之塔';
  Object.keys(V4_TOWER_NAMES).forEach(k => document.getElementById('school-dom-' + k)?.setAttribute('aria-pressed', String(k === domain)));
  const infos = [1, 2, 3, 4, 5, 6].map(v4StageInfo).filter(Boolean);
  const current = infos.find(i => !i.passed) || infos[infos.length - 1];
  floors.innerHTML = infos.slice().reverse().map(info => {
    const boss = info.n === 6;
    const state = info.passed ? 'passed' : info === current ? 'current' : 'locked';
    const stars = '★'.repeat(info.stars) + `<i>${'★'.repeat(3 - info.stars)}</i>`;
    return `<button type="button" class="v4-floor is-${state} ${boss ? 'is-boss' : ''}" data-v4-stage="${info.n}" aria-label="${info.n}F ${v4Esc(info.caption)}">
      <span class="v4-floor-no v4-en">${boss ? '👑' : info.n + 'F'}</span>
      <span class="v4-floor-name">${boss ? 'BOSS・' : ''}${v4Esc(info.caption)}</span>
      <span class="v4-floor-state">${state === 'passed' ? `<span class="v4-stars">${stars}</span>` : state === 'current' ? (info.pending ? '待補課' : '▶ 挑戰中') : '🔒'}</span></button>`;
  }).join('');
  floors.querySelectorAll('[data-v4-stage]').forEach(btn => { btn.onclick = () => launchSchoolStage(Number(btn.dataset.v4Stage)); });
  const go = document.getElementById('v4-tower-go');
  go.textContent = current ? `挑戰 ${current.n === 6 ? 'BOSS' : current.n + 'F'}` : '挑戰';
  go.onclick = () => current && launchSchoolStage(current.n);
  document.getElementById('v4-tower-tip').textContent = current?.pending ? '先看補課短片，再回來重答這一關。' : current?.n === 6 ? 'BOSS 關！把前面學到的全部用上。' : '答錯沒關係，看完補課短片就能重答！';
}

/* ---------- 實戰對練 VS（12/9 漫畫風改版）----------
   上方：對戰卡（我 vs 對手剪影、目標、對手名片）＋出陣
   設定：改成 5 個清楚的步驟（選對手／對手個性／練習目標／標的物件／對練方式），全部用大顆按鈕選；
   原本的下拉選單、單選鈕仍留在頁面上當狀態來源（隱藏），既有對練邏輯不動。 */
const V4_RP_TAG_GROUPS = [
  ['溝通節奏', ['個性急躁', '話少冷淡', '強勢主導', '猶豫不決', '健談多話']],
  ['關注焦點', ['在意費用/服務費', '專注合約細節', '對行情敏銳', '重視家庭意見', '注重屋況瑕疵']],
  ['心態與防禦', ['對仲介極度防備', '被同業騙過/有負面經驗', '只看大品牌', '不急著賣/買(佛系)']]
];
let v4RpCustomOpen = -1; // 正在新增自訂個性的組別
let v4RpCustomGroup = {}; // 自訂個性 → 所屬組別
function v4RpGoalText() {
  const sel = document.getElementById('rp-goal-select');
  const t = v4Safe(() => currentSelectedRPTemplate, {}) || {};
  if (sel?.value === 'custom') return document.getElementById('rp-custom-goal-input')?.value.trim() || '自訂目標';
  return sel?.value || t.goal || '';
}
// 12/9：對戰卡用一句白話情境＋「你的任務」把對手和本場目標串起來
const V4_RP_STORY = {
  t1: '對方把房子放在 591 自己賣，接過太多仲介電話，很排斥仲介。',
  t2: '對方簽專任一個月還沒賣掉，朋友建議改簽好幾家一般約。',
  t3: '對方想用新青安買第一間房，但不相信貸得到八成五、也怕寬限期被砍。',
  t4: '對方看上一間房，卻擔心附近的宮廟和變電所，怕以後難轉手。',
  t5: '對方很喜歡一間房，但家裡長輩想再看一次，也怕出價太低被退斡旋。'
};
const V4_RP_MISSION = {
  '預約實體帶看 / 碰面': '讓對方願意跟你約時間見面',
  '簽立委託 (轉任/續約)': '讓對方願意簽（或續簽）委託給你',
  '化解稅費/新青安疑慮': '把稅費、貸款講清楚，讓對方放心',
  '引導下斡旋 / 簽要約': '引導對方下斡旋或簽要約'
};
function v4RpMission() {
  const goal = v4RpGoalText();
  return V4_RP_MISSION[goal] || goal;
}
function v4BuildVS() {
  const setup = document.getElementById('rp-setup-screen');
  if (!setup || document.getElementById('v4-vs')) return;
  setup.classList.add('v4-rp-setup');
  const vs = document.createElement('div');
  vs.id = 'v4-vs';
  const cfg = document.createElement('div');
  cfg.id = 'v4-rp-config';
  cfg.hidden = true;
  setup.prepend(vs, cfg);
  const start = setup.querySelector('[onclick="startRPSessionFromSetup()"]');
  if (start) { start.classList.add('v4-start-battle'); start.innerHTML = '<span>出陣！開始對練</span>'; cfg.after(start); }
}
function v4RenderVS() {
  const vs = document.getElementById('v4-vs');
  if (!vs) return;
  const t = v4Safe(() => currentSelectedRPTemplate, {}) || {};
  const tags = v4Safe(() => rpSelectedTags, []);
  const open = document.getElementById('rp-setup-screen').classList.contains('v4-show-settings');
  const stars = Math.max(1, Math.min(3, tags.length - 2));
  // 對戰區只在第一次或換角色時重畫，避免每次點選都重播進場動畫
  const art = v4ClassArt(v4DevCode());
  if (vs.dataset.art !== art) {
    vs.dataset.art = art;
    vs.innerHTML = `<div class="rpv-arena">
      <img class="rpv-me" src="${art}" alt="我的角色">
      <div class="rpv-foe" aria-hidden="true"></div>
      <b class="rpv-mark" aria-hidden="true">VS</b>
    </div>
    <div class="rpv-card"></div>`;
  }
  const foe = vs.querySelector('.rpv-foe');
  if (foe && foe.dataset.id !== (t.id || '')) { foe.dataset.id = t.id || ''; foe.innerHTML = v4RpFace(t.id, false); }
  vs.querySelector('.rpv-card').innerHTML = `
      <div class="rpv-name"><b>${v4Esc(t.clientName || '對手')}</b><span class="rpv-stars" aria-label="難度 ${stars} 星"><small>難度</small>${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></span></div>
      <p class="rpv-sit">${v4Esc(V4_RP_STORY[t.id] || t.title || '')}</p>
      <p class="rpv-mission"><small>任務</small><b>${v4Esc(v4RpMission())}</b></p>
      ${v4RpPropRef.state === 'ok' || v4RpPropRef.state === 'url' ? `<p class="rpv-prop"><small>物件</small>${v4Esc(v4RpPropRef.label.replace(/^物編 \S+：/, ''))}</p>` : ''}
      <div class="rpv-foot"><p class="rpv-traits"><small>個性</small>${tags.map(v4Esc).join('・')}</p>
        <button type="button" class="rpv-swap" aria-expanded="${open}" onclick="v4ToggleRPSettings()">${open ? '收起 ▲' : '調整 ▼'}</button></div>`;
  v4RenderRPConfig();
}
function v4ToggleRPSettings() {
  const setup = document.getElementById('rp-setup-screen');
  setup.classList.toggle('v4-show-settings');
  v4RenderVS();
  if (setup.classList.contains('v4-show-settings')) document.getElementById('v4-rp-config')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function v4RenderRPConfig() {
  const box = document.getElementById('v4-rp-config');
  if (!box) return;
  const open = document.getElementById('rp-setup-screen').classList.contains('v4-show-settings');
  box.hidden = !open;
  if (!open) return;
  const t = v4Safe(() => currentSelectedRPTemplate, {}) || {};
  const tags = v4Safe(() => rpSelectedTags, []);
  const templates = v4Safe(() => rpOfficialTemplates, []);
  const goalSel = document.getElementById('rp-goal-select');
  const propSel = document.getElementById('rp-property-select');
  const preset = V4_RP_TAG_GROUPS.flatMap(([, list]) => list);
  // 自訂個性歸在新增時所在的那一組；不知道組別的（舊資料）放在最後一組
  const customIn = gi => tags.filter(x => !preset.includes(x) && (v4RpCustomGroup[x] ?? V4_RP_TAG_GROUPS.length - 1) === gi);
  const chip = (on, label, call, extra = '') => `<button type="button" class="rpc-chip${extra}" aria-pressed="${on}" onclick="${call}">${on ? '<i aria-hidden="true">✓</i>' : ''}${v4Esc(label)}</button>`;
  const q = s => v4Esc(JSON.stringify(s));
  const step = (n, title, note, body) => `<section class="rpc-step"><h4><b>${n}</b>${title}${note ? `<span>${note}</span>` : ''}</h4>${body}</section>`;
  const addBox = gi => v4RpCustomOpen === gi
    ? `<span class="rpc-add"><input id="v4-rp-tag-input" class="rpc-input" type="text" maxlength="12" placeholder="${['例如：講話很快', '例如：很愛殺價', '例如：怕被騙'][gi] || '自訂個性'}" onkeydown="if(event.key==='Enter')v4RpAddTag(${gi})"><button type="button" onclick="v4RpAddTag(${gi})">加入</button></span>`
    : `<button type="button" class="rpc-chip is-add" onclick="v4RpOpenAdd(${gi})">＋ 自訂</button>`;
  const ref = v4RpPropRef;
  box.innerHTML = [
    step(1, '選對手', '', `<div class="rpc-foes">${templates.map(x => `
      <button type="button" class="rpc-foe" aria-pressed="${x.id === t.id}" onclick="v4RpPickFoe('${x.id}')">
        <i class="rpc-foe-face">${v4RpFace(x.id, true)}</i><b>${v4Esc(x.clientName)}</b><span>${v4Esc(x.title)}</span></button>`).join('')}</div>`),
    step(2, '對手個性', `已選 <b class="${tags.length < 3 ? 'is-low' : ''}">${tags.length}</b>／5・至少 3 項`, V4_RP_TAG_GROUPS.map(([label, list], gi) => `
      <div class="rpc-group"><small>${label}</small><div class="rpc-chips">${list.map(x => chip(tags.includes(x), x, `v4RpTag(${q(x)})`)).join('')}${customIn(gi).map(x => chip(true, x, `v4RpTag(${q(x)})`)).join('')}${addBox(gi)}</div></div>`).join('')),
    step(3, '練習目標', '', `<div class="rpc-chips">${[...(goalSel?.options || [])].map(o => chip(goalSel.value === o.value, o.value === 'custom' ? '自訂目標' : o.textContent.trim(), `v4RpGoal(${q(o.value)})`)).join('')}</div>
      ${goalSel?.value === 'custom' ? `<input class="rpc-input is-block" type="text" placeholder="例如：讓客戶願意提供權狀影本" value="${v4Esc(document.getElementById('rp-custom-goal-input')?.value || '')}" oninput="document.getElementById('rp-custom-goal-input').value=this.value;v4RpRefreshGoal()">` : ''}`),
    step(4, '標的物件', '選填', `<div class="rpc-add is-wide"><input id="v4-rp-prop-input" class="rpc-input" type="text" inputmode="url" placeholder="貼上物件網址或輸入物編" value="${v4Esc(ref.input)}" onkeydown="if(event.key==='Enter')v4RpSetProp()"><button type="button" onclick="v4RpSetProp()">帶入</button></div>
      <p class="rpc-prop ${ref.state ? 'is-' + ref.state : ''}">${ref.state === 'ok' || ref.state === 'url' ? `<b>${v4Esc(ref.label)}</b><button type="button" onclick="v4RpClearProp()">清除</button>` : ref.state === 'miss' ? v4Esc(ref.label) : '不填就用通用情境練習，例如：5362PZ'}</p>`)
  ].join('');
}
// 標的物件：網址或物編。物編（或網址裡的物編）在地圖快照找得到就顯示物件摘要；網址找不到物編也照樣帶入
let v4RpPropRef = { input: '', label: '', state: '' };
function v4RpPropLabel(c) {
  const r = c.matchedListing;
  return r ? `${c.name} ${r[0]} 樓・${r[1]} 坪・${Number(r[3]).toLocaleString()} 萬` : c.name;
}
function v4RpSetProp() {
  const raw = document.getElementById('v4-rp-prop-input')?.value.trim() || '';
  if (!raw) { v4RpClearProp(); return; }
  const isUrl = /^https?:\/\//i.test(raw);
  let code = raw;
  if (isUrl) {
    const path = v4Safe(() => new URL(raw).pathname, '');
    code = (path.match(/([0-9a-z]{6})(?:\/|\.html?)?$/i) || [])[1] || '';
  }
  const hit = code ? v4Safe(() => v4MarketMap.find(code), null) : null;
  if (hit && hit.matchedListing) v4RpPropRef = { input: raw, label: '物編 ' + (hit.matchedListing[5] || code).toUpperCase() + '：' + v4RpPropLabel(hit), state: 'ok' };
  else if (isUrl) v4RpPropRef = { input: raw, label: '已帶入物件網址', state: 'url' };
  else v4RpPropRef = { input: raw, label: '找不到這個物編，請再確認，或改貼物件網址。', state: 'miss' };
  const sel = document.getElementById('rp-property-select');
  if (sel && v4RpPropRef.state !== 'miss') sel.value = 'none';
  v4RenderVS();
}
function v4RpClearProp() {
  v4RpPropRef = { input: '', label: '', state: '' };
  v4RenderVS();
}
function v4RpPickFoe(id) {
  const t = v4Safe(() => rpOfficialTemplates.find(x => x.id === id), null);
  if (!t) return;
  selectRPTemplate(t);
  handleGoalSelectChange();
}
function v4RpTag(tag) { toggleRPTag(tag); }
function v4RpOpenAdd(gi) {
  v4RpCustomOpen = gi;
  v4RenderRPConfig();
  document.getElementById('v4-rp-tag-input')?.focus();
}
function v4RpAddTag(gi) {
  const input = document.getElementById('v4-rp-tag-input');
  const val = input?.value.trim();
  if (val && !rpSelectedTags.includes(val)) {
    if (rpSelectedTags.length >= 5) { showCustomToast('最多選 5 項個性', '⚠️'); return; }
    rpSelectedTags.push(val);
    v4RpCustomGroup[val] = gi;
  }
  v4RpCustomOpen = -1;
  v4Safe(() => updateSelectedTagsCount(), null);
  v4RenderVS();
}
function v4RpGoal(value) {
  const sel = document.getElementById('rp-goal-select');
  if (!sel) return;
  sel.value = value;
  handleGoalSelectChange();
  v4RenderVS();
  if (value === 'custom') document.querySelector('#v4-rp-config .rpc-input.is-block')?.focus();
}
function v4RpRefreshGoal() {
  const b = document.querySelector('#v4-vs .rpv-mission b');
  if (b) b.textContent = v4RpMission();
}

/* ---------- 戰鬥中（6-6）：心防＝100−信任度、技能卡 ---------- */
let v4LastGuard = null;
// 12/9：五位對手的漫畫人像（半身、黑色描邊）；bg=true 時畫成圓形頭像
const V4_RP_FACES = {
  t1: { // 陳先生：自售屋主，中年、平頭、八字鬍、生氣
    bg: '#ffd3c4', shirt: '#3f9b6b', skin: '#f2c39a',
    hairBack: '',
    hair: '<path d="M31 41C29 25 39 17 50 17s21 8 19 24l-3-8c-6-4-26-4-32 0z" fill="#2a2b33"/><path d="M62 21c4 2 6 6 7 11l-3-3z" fill="#8b93a3"/>',
    face: '<path d="M37 36l9 4M63 36l-9 4" stroke-width="3.5" stroke-linecap="round"/><circle cx="42" cy="45" r="2.3" fill="#132440"/><circle cx="58" cy="45" r="2.3" fill="#132440"/><path d="M40 55q10-6 20 0q-10 3-20 0z" fill="#2a2b33"/><path d="M44 61q6-3 12 0" fill="none" stroke-linecap="round"/>',
    extra: '<path d="M42 70l8 9 8-9" fill="#fff"/><path d="M73 18l4 4m0-4l-4 4M70 24l3-1" stroke="#e8533f" stroke-width="2.5" stroke-linecap="round"/>'
  },
  t2: { // 林小姐：換屋族，長髮、擔心
    bg: '#ffe0ec', shirt: '#f08fb0', skin: '#f7d0b0',
    hairBack: '<path d="M28 46C26 22 39 15 50 15s24 7 22 31l3 27c-9 5-41 5-50 0z" fill="#6b3f2a"/>',
    hair: '<path d="M31 40c2-15 13-21 24-19 9 2 14 8 14 19-7-6-16-9-27-6-4 1-8 3-11 6z" fill="#6b3f2a"/>',
    face: '<path d="M37 38l8-3M63 38l-8-3" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="45" r="2.3" fill="#132440"/><circle cx="58" cy="45" r="2.3" fill="#132440"/><circle cx="37" cy="52" r="3" fill="#f4a3a8" stroke="none"/><circle cx="63" cy="52" r="3" fill="#f4a3a8" stroke="none"/><path d="M45 59q2.5-3 5 0t5 0" fill="none" stroke-linecap="round"/>',
    extra: '<path d="M71 33c-3 4-3 7 0 8 3-1 3-4 0-8z" fill="#7fc4ff" stroke-width="1.8"/>'
  },
  t3: { // 張先生：首購工程師，眼鏡、帽T、冷淡
    bg: '#d6e3ff', shirt: '#8d99ae', skin: '#f2c8a2',
    hairBack: '',
    hair: '<path d="M31 39c-2-16 10-23 21-22 12 1 19 10 17 22l-5-8-4 4-4-6-6 5-5-6-5 6-5-4z" fill="#1d2236"/>',
    face: '<rect x="35" y="40" width="12" height="9" rx="3" fill="rgba(255,255,255,.55)"/><rect x="53" y="40" width="12" height="9" rx="3" fill="rgba(255,255,255,.55)"/><path d="M47 44h6M38 45h6M56 45h6" stroke-linecap="round"/><path d="M45 59h10" stroke-linecap="round"/>',
    extra: '<path d="M30 76c6 8 34 8 40 0" fill="none"/><path d="M45 80v10M55 80v10" stroke-linecap="round"/>'
  },
  t4: { // 黃太太：置產客，燙捲短髮、珍珠項鍊、挑眉
    bg: '#ebdfff', shirt: '#8e5cc7', skin: '#f4caa6',
    hairBack: '<g fill="#4a3434"><circle cx="32" cy="42" r="7"/><circle cx="68" cy="42" r="7"/><circle cx="31" cy="51" r="6"/><circle cx="69" cy="51" r="6"/></g>',
    hair: '<g fill="#4a3434"><circle cx="34" cy="31" r="8"/><circle cx="43" cy="23" r="8"/><circle cx="54" cy="21" r="8"/><circle cx="64" cy="27" r="8"/><circle cx="68" cy="35" r="6"/><circle cx="32" cy="38" r="6"/></g>',
    face: '<path d="M37 37l8-1M55 38q4-5 9-3" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M39 45h6M55 45h6" stroke-width="3" stroke-linecap="round"/><path d="M44 58q6-3 12 0q-6 4-12 0z" fill="#d9485f"/><circle cx="31" cy="55" r="2.5" fill="#ffd13b"/><circle cx="69" cy="55" r="2.5" fill="#ffd13b"/>',
    extra: '<g fill="#fff" stroke-width="1.5"><circle cx="40" cy="75" r="2.6"/><circle cx="45" cy="78" r="2.6"/><circle cx="50" cy="79" r="2.6"/><circle cx="55" cy="78" r="2.6"/><circle cx="60" cy="75" r="2.6"/></g>'
  },
  t5: { // 王先生：首購新婚，開心、旁分、襯衫
    bg: '#d6f3e6', shirt: '#4f8cf0', skin: '#f3c7a0',
    hairBack: '',
    hair: '<path d="M31 41c-2-18 12-25 23-23 12 2 17 11 15 23-5-10-17-15-29-10-4 2-7 5-9 10z" fill="#3a2a1f"/>',
    face: '<path d="M38 46q4-5 8 0M54 46q4-5 8 0" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M43 56q7 9 14 0z" fill="#fff"/><circle cx="37" cy="52" r="3" fill="#f4a3a8" stroke="none"/><circle cx="63" cy="52" r="3" fill="#f4a3a8" stroke="none"/>',
    extra: '<path d="M42 70l8 8 8-8" fill="#fff"/><path d="M76 20c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#ff6f91" stroke-width="1.6"/>'
  }
};
function v4RpFace(id, round) {
  const f = V4_RP_FACES[id] || V4_RP_FACES.t1;
  const body = `<path d="M14 101c2-21 17-31 36-31s34 10 36 31z" fill="${f.shirt}"/>`;
  const head = `<rect x="44" y="58" width="12" height="14" fill="${f.skin}"/><ellipse cx="32" cy="47" rx="4" ry="5" fill="${f.skin}"/><ellipse cx="68" cy="47" rx="4" ry="5" fill="${f.skin}"/><ellipse cx="50" cy="45" rx="18" ry="21" fill="${f.skin}"/>`;
  const art = `<g stroke="#132440" stroke-width="2.5" stroke-linejoin="round">${f.hairBack}${body}${f.extra}${head}${f.hair}${f.face}</g>`;
  return round
    ? `<svg class="rp-face" viewBox="0 0 100 100" aria-hidden="true"><clipPath id="rpfc-${id}"><circle cx="50" cy="50" r="48"/></clipPath><circle cx="50" cy="50" r="48" fill="${f.bg}"/><g clip-path="url(#rpfc-${id})">${art}</g><circle cx="50" cy="50" r="48" fill="none" stroke="#132440" stroke-width="4"/></svg>`
    : `<svg class="rp-face" viewBox="8 10 84 91" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${art}</svg>`;
}
function v4RpFoeId() { return v4Safe(() => currentSelectedRPTemplate.id, 't1') || 't1'; }
const V4_RP_FOE_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#132440"/><circle cx="20" cy="15" r="7" fill="#fff"/><path d="M7 36c1.5-8 6.5-12 13-12s11.5 4 13 12" fill="#fff"/><text x="20" y="18.5" text-anchor="middle" font-size="9" font-weight="900" fill="#e8533f">?</text></svg>';
// 對話氣泡：換成漫畫對話框（AI 頭像改剪影）
function v4DecorateMessage() {
  const box = document.getElementById('rp-messages-scroll');
  const msg = box?.lastElementChild;
  if (!msg || msg.dataset.rpc) return;
  msg.dataset.rpc = '1';
  const isMe = msg.classList.contains('ml-auto');
  msg.classList.add('rpc-msg', isMe ? 'is-me' : 'is-ai');
  if (!isMe && msg.firstElementChild) msg.firstElementChild.innerHTML = v4RpFace(v4RpFoeId(), true);
  if (isMe && msg.lastElementChild) msg.lastElementChild.innerHTML = `<img src="${v4ClassArt(v4DevCode())}" alt="我">`; // 12/9：自己用角色頭像
}
function v4BuildBattle() {
  const chat = document.getElementById('rp-chat-screen');
  if (!chat || document.getElementById('v4-guard')) return;
  chat.classList.add('v4-rp-chat');
  const guard = document.createElement('div');
  guard.id = 'v4-guard';
  guard.innerHTML = `<div class="v4-guard-top"><span class="v4-serif">心防</span><b class="v4-en" id="v4-guard-val">60</b><span class="v4-en v4-round" id="v4-round">ROUND 1</span></div>
    <div class="v4-guard-bar"><i class="v4-guard-ghost" id="v4-guard-ghost"></i><i class="v4-guard-fill" id="v4-guard-fill"></i></div>`;
  chat.firstElementChild.after(guard);
  // 12/9 漫畫風：表情符號換成手繪圖示，底部兩顆按鈕加樣式
  const avatar = document.getElementById('rp-chat-avatar');
  if (avatar) avatar.innerHTML = V4_RP_FOE_SVG;
  const mic = document.getElementById('rp-mic-btn');
  if (mic) mic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="3" width="7" height="12" rx="3.5" fill="#fff" stroke="#132440" stroke-width="2"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="#132440" stroke-width="2" stroke-linecap="round"/></svg>';
  chat.querySelector('[onclick="backToRPSetup()"]')?.classList.add('rpc-back');
  chat.querySelector('[onclick="concludeRPSession(\'manual\')"]')?.classList.add('rpc-end');
  // 12/9：對練畫面滿版（像聊天 App），返回鍵放在頂欄最左邊，回到設定頁
  const head = chat.firstElementChild;
  if (head && !head.querySelector('.rpc-head-back')) head.insertAdjacentHTML('afterbegin', '<button type="button" class="rpc-head-back" onclick="backToRPSetup()" aria-label="離開對練，回到設定"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
  // 12/9：對練中不能直接回主城（要按結算才結束）；左上角改成「← 重新設定」，底部那顆拿掉，底部導覽列也藏起來
  new MutationObserver(v4RpSyncLock).observe(chat, { attributes: true, attributeFilter: ['class'] });
  v4RpSyncLock();
}
let v4RpLocked = false;
function v4RpSyncLock() {
  const chat = document.getElementById('rp-chat-screen');
  const on = !!chat && !chat.classList.contains('hidden') && !!chat.closest('#tab-academy:not(.hidden)');
  if (on === v4RpLocked) return;
  v4RpLocked = on;
  document.body.classList.toggle('v4-rp-locked', on);
  const btn = document.getElementById('squad-back-home');
  if (!btn) return;
  if (on) { const av = document.getElementById('rp-chat-avatar'); if (av) av.innerHTML = v4RpFace(v4RpFoeId(), true); }
  btn.innerHTML = `<span aria-hidden="true">←</span> ${on ? '重新設定' : '主城'}`;
  btn.setAttribute('aria-label', on ? '離開對練，回到設定' : '返回主城');
}
document.addEventListener('click', event => {
  if (!v4RpLocked || !event.target.closest('#squad-back-home')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  backToRPSetup();
}, true);
function v4RenderGuard() {
  const trust = v4Safe(() => rpTrustMeter, 40);
  const guard = Math.max(0, Math.min(100, 100 - trust));
  const fill = document.getElementById('v4-guard-fill');
  const ghost = document.getElementById('v4-guard-ghost');
  if (!fill) return;
  document.getElementById('v4-guard-val').textContent = guard;
  fill.style.width = guard + '%';
  // 扣下去的那段先留著，再慢慢縮（傷害動畫）
  if (v4LastGuard !== null && guard < v4LastGuard) {
    ghost.style.transition = 'none'; ghost.style.width = v4LastGuard + '%';
    requestAnimationFrame(() => requestAnimationFrame(() => { ghost.style.transition = 'width .9s ease .25s'; ghost.style.width = guard + '%'; }));
    document.getElementById('v4-guard')?.classList.remove('is-hit'); void fill.offsetWidth; document.getElementById('v4-guard')?.classList.add('is-hit');
  } else { ghost.style.transition = 'none'; ghost.style.width = guard + '%'; }
  v4LastGuard = guard;
  const rounds = v4Safe(() => rpChatHistory.filter(m => m.role === 'user' || m.sender === 'user').length, 0);
  document.getElementById('v4-round').textContent = 'ROUND ' + (rounds + 1);
}
function v4DecorateSkills() {
  const box = document.getElementById('rp-quick-tactics');
  if (!box) return;
  box.classList.add('v4-skills');
  [...box.querySelectorAll('button')].forEach((btn, i) => {
    if (btn.dataset.v4) return;
    btn.dataset.v4 = '1';
    btn.classList.add('v4-skill-card');
    // 規格 6-6：技能卡點了把話術帶入輸入框（由玩家按送出），話術內容仍取自既有 sendPresetTactic
    const tacticId = Number((btn.getAttribute('onclick') || '').match(/\d+/)?.[0]);
    if (tacticId) {
      btn.removeAttribute('onclick');
      btn.addEventListener('click', () => {
        const input = document.getElementById('rp-user-input');
        const send = window.sendRPUserMessage;
        window.sendRPUserMessage = text => { if (input && typeof text === 'string') { input.value = text; input.focus(); } };
        try { sendPresetTactic(tacticId); } finally { window.sendRPUserMessage = send; }
      });
    }
    btn.insertAdjacentHTML('afterbegin', `<small>招式 ${i + 1}</small>`);
  });
}

/* ---------- 戰鬥結算（6-7） ---------- */
function v4Grade(score) { return score >= 19 ? 'S' : score >= 15 ? 'A' : score >= 11 ? 'B' : 'C'; }
function v4DecorateReview(reason) {
  const modal = document.getElementById('modal-rp-review');
  const panel = modal?.firstElementChild;
  if (!panel) return;
  panel.classList.add('v4-review', 'rpr');
  // 12/9 漫畫風：標題與各區塊標籤改短、拿掉表情符號
  if (!panel.dataset.rpr) {
    panel.dataset.rpr = '1';
    const h3 = panel.querySelector('h3');
    if (h3) { h3.textContent = '對練覆盤'; h3.nextElementSibling && (h3.nextElementSibling.textContent = '四個面向評分，看看哪裡可以更好'); }
    const setLabel = (id, text, cls) => {
      const box = document.getElementById(id)?.parentElement;
      if (!box) return;
      box.classList.add('rpr-note', cls);
      const label = box.firstElementChild;
      if (label && label !== document.getElementById(id)) label.textContent = text;
    };
    setLabel('rp-review-positive', '做得好', 'is-good');
    setLabel('rp-review-negative', '可以更好', 'is-bad');
    setLabel('rp-review-gold', '店長示範', 'is-gold');
    const rubricTitle = document.getElementById('rubric-score-1')?.closest('.space-y-1')?.previousElementSibling;
    if (rubricTitle) rubricTitle.textContent = '四個面向（各 1～5 分）';
    const claim = panel.querySelector('[onclick="applyRPReviewReward()"]');
    if (claim) claim.classList.add('rpr-claim');
  }
  const score = parseInt(document.getElementById('rp-review-total-score')?.textContent || '0', 10);
  const victory = v4Safe(() => rpTrustMeter, 0) >= 70 || reason === 'success';
  const grade = v4Grade(score);
  const dims = [1, 2, 3, 4].map(i => {
    const el = document.getElementById('rubric-score-' + i);
    const val = parseInt(el?.textContent || '0', 10);
    const label = el?.parentElement?.firstElementChild?.textContent.replace(/^\d\.\s*/, '').replace(/[（(].*$/, '').replace(/[：:]\s*$/, '').trim() || '';
    if (el) {
      el.parentElement.querySelector('.v4-seg')?.remove();
      el.insertAdjacentHTML('beforebegin', `<span class="v4-seg" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= val ? 'on' : ''}"></i>`).join('')}</span>`);
    }
    if (el && label) el.parentElement.firstElementChild.textContent = label; // 12/9：面向名稱只留短名
    return { label, val };
  });
  const mvp = dims.reduce((a, b) => (b.val > a.val ? b : a), dims[0]);
  panel.querySelector('#v4-result')?.remove();
  const loot = document.getElementById('rp-review-points-badge')?.textContent || '';
  const result = document.createElement('div');
  result.id = 'v4-result';
  result.className = victory ? 'is-win' : 'is-lose';
  result.innerHTML = `<div class="v4-result-rays" aria-hidden="true"></div>
    <small>${victory ? '過關！' : score >= 11 ? '還差一點！' : '再挑戰一次'}</small>
    <b class="v4-grade v4-en">${grade}</b><span class="v4-en">${score} / 20</span>
    ${mvp ? `<p class="v4-mvp"><span>最強項</span> ${v4Esc(mvp.label)}</p>` : ''}
    <p class="v4-loot">${v4Esc(loot)}</p>`;
  panel.firstElementChild.after(result);
  // 店長示範話術收進「看示範招式」
  const gold = document.getElementById('rp-review-gold')?.parentElement;
  if (gold && !gold.closest('details.v4-demo')) {
    const details = document.createElement('details');
    details.className = 'v4-demo';
    details.innerHTML = '<summary>看示範招式</summary>';
    gold.before(details);
    details.appendChild(gold);
  }
}


/* ---------- 12/9：AI 對練接 GPT（經本機 server.mjs 代理；沒設定金鑰時沿用原本腳本） ---------- */
const v4RpAI = { enabled: false, busy: false };
fetch('./api/roleplay/status').then(r => r.ok ? r.json() : null).then(s => { v4RpAI.enabled = !!s?.enabled; }).catch(() => {});
function v4RpPersona() {
  const t = v4Safe(() => currentSelectedRPTemplate, {}) || {};
  return {
    name: t.clientName, situation: V4_RP_STORY[t.id] || t.title, traits: v4Safe(() => rpSelectedTags, []),
    intro: t.intro, goal: v4RpGoalText(),
    property: v4RpPropRef.state === 'ok' || v4RpPropRef.state === 'url' ? v4RpPropRef.label : ''
  };
}
async function v4RpAsk(mode) {
  const r = await fetch('./api/roleplay', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, persona: v4RpPersona(), history: v4Safe(() => rpChatHistory, []) })
  });
  if (!r.ok) throw new Error('ai ' + r.status);
  return r.json();
}
function v4RpTyping(on) {
  const box = document.getElementById('rp-messages-scroll');
  box?.querySelector('.rpc-typing')?.remove();
  if (on && box) {
    box.insertAdjacentHTML('beforeend', `<div class="rpc-msg is-ai rpc-typing flex items-start gap-2"><div>${v4RpFace(v4RpFoeId(), true)}</div><div><i></i><i></i><i></i></div></div>`);
    box.scrollTop = box.scrollHeight;
  }
  const input = document.getElementById('rp-user-input');
  const send = document.querySelector('#rp-chat-screen [onclick="sendRPUserMessage()"]');
  if (input) input.disabled = on;
  if (send) send.disabled = on;
}
let v4RpScriptSend = null;
let v4RpScriptConclude = null;
async function v4RpSend(directText = null) {
  if (!v4RpAI.enabled) return v4RpScriptSend(directText);
  if (v4RpAI.busy) return;
  const input = document.getElementById('rp-user-input');
  const text = (directText || input?.value || '').trim();
  if (!text) return;
  if (!directText && input) input.value = '';
  appendChatMessage('user', v4Esc(text));
  v4RpAI.busy = true;
  v4RpTyping(true);
  try {
    const ans = await v4RpAsk('chat');
    v4RpTyping(false);
    if (document.getElementById('rp-chat-screen')?.classList.contains('hidden')) return; // 等待中已離開
    const reply = String(ans.reply || '「……」').slice(0, 300);
    const delta = Math.max(-20, Math.min(20, Math.round(Number(ans.trustDelta) || 0)));
    rpTrustMeter = Math.max(0, Math.min(100, rpTrustMeter + delta));
    updateTrustMeterUI();
    v4RenderGuard();
    appendChatMessage('ai', v4Esc(reply));
    if (ans.goalReached === true || rpTrustMeter >= 70) setTimeout(() => concludeRPSession('success'), 1500);
    else if (rpTrustMeter <= 0) setTimeout(() => concludeRPSession('failed'), 1500);
  } catch {
    v4RpTyping(false);
    showCustomToast('AI 對手暫時沒有回應，請再送一次', '⚠️');
  } finally {
    v4RpAI.busy = false;
    v4RpTyping(false);
    document.getElementById('rp-user-input')?.focus();
  }
}
// 覆盤：先顯示原本的結果框，再用 GPT 的評分與建議填入
async function v4RpConclude(reason) {
  v4RpScriptConclude(reason);
  if (!v4RpAI.enabled) return;
  const ids = ['rp-review-positive', 'rp-review-negative', 'rp-review-gold'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.textContent = 'AI 店長評分中…'; });
  // 12/9：評分完成前先蓋住等第、分數與領獎按鈕，避免先閃出腳本分數
  const panel = document.getElementById('modal-rp-review')?.firstElementChild;
  panel?.querySelector('#v4-rp-loading')?.remove();
  if (panel) {
    panel.classList.add('is-ai-loading');
    panel.firstElementChild.insertAdjacentHTML('afterend', '<div id="v4-rp-loading" role="status"><span class="rpc-typing" aria-hidden="true"><i></i><i></i><i></i></span><b>店長正在看你的對話</b><small>評分好了就會顯示等第與獎勵</small></div>');
  }
  const done = () => { panel?.classList.remove('is-ai-loading'); panel?.querySelector('#v4-rp-loading')?.remove(); };
  try {
    const ans = await v4RpAsk('review');
    const scores = (Array.isArray(ans.scores) ? ans.scores : []).slice(0, 4).map(n => Math.max(1, Math.min(5, Math.round(Number(n) || 1))));
    if (scores.length === 4) {
      scores.forEach((n, i) => { const el = document.getElementById('rubric-score-' + (i + 1)); if (el) el.textContent = `${n} / 5`; });
      const total = scores.reduce((a, b) => a + b, 0);
      document.getElementById('rp-review-total-score').textContent = `${total} / 20`;
      const exp = total >= 17 ? 30 : total >= 12 ? 20 : 2;
      const stars = total >= 17 ? '⭐⭐⭐ 三星大師' : total >= 12 ? '⭐⭐ 二星熟練' : '★ 未過關';
      rpPendingReward = { exp, coins: exp * 5, stars };
      document.getElementById('rp-review-stars').textContent = stars;
      document.getElementById('rp-review-points-badge').textContent = `獲得專業能力值 +${exp} EXP ｜ 🪙 +${exp * 5} 金幣`;
    }
    [ans.positive, ans.negative, ans.gold].forEach((v, i) => { const el = document.getElementById(ids[i]); if (el) el.textContent = String(v || '').slice(0, 200); });
    v4DecorateReview(reason);
  } catch {
    ids.forEach(id => { const el = document.getElementById(id); if (el && el.textContent === 'AI 店長評分中…') el.textContent = 'AI 評分暫時無法取得，先顯示預設評語。'; });
  } finally {
    done();
  }
}

/* ---------- 啟動與包裝 ---------- */
v4BuildTower();
v4BuildVS();
v4BuildBattle();
for (const id of ['modal-school-stage-play']) document.getElementById(id)?.firstElementChild?.classList.add('v4-darkify');

window.addEventListener('DOMContentLoaded', () => {
  document.querySelector('#fl-training-dialog')?.classList.add('v4-darkify');
  const academyTabs = document.getElementById('acad-subtab-school')?.parentElement;
  if (academyTabs) {
    academyTabs.id = 'v4-academy-tabs';
    document.getElementById('acad-subtab-school').textContent = '知識小學堂';
    document.getElementById('acad-subtab-roleplay').textContent = 'AI 實戰對練';
  }
  const wrap = (name, after) => {
    if (typeof window[name] !== 'function') return;
    const original = window[name];
    window[name] = function (...args) { const r = original.apply(this, args); after(...args); return r; };
  };
  wrap('switchSchoolDomain', () => v4RenderTower());
  wrap('switchAcademySubtab', sub => {
    ['school', 'roleplay'].forEach(k => document.getElementById('acad-subtab-' + k)?.setAttribute('aria-pressed', String(k === sub)));
    if (sub === 'roleplay') v4RenderVS(); else v4RenderTower();
  });
  wrap('selectRPTemplate', () => v4RenderVS());
  wrap('toggleRPTag', () => v4RenderVS());
  wrap('handleGoalSelectChange', () => v4RenderVS());
  // 12/9：送出與結算改走 GPT（沒金鑰時內部會退回原本腳本）
  v4RpScriptSend = window.sendRPUserMessage; window.sendRPUserMessage = v4RpSend;
  v4RpScriptConclude = window.concludeRPSession; window.concludeRPSession = v4RpConclude;
  wrap('startRPSessionFromSetup', () => { v4LastGuard = null; v4RenderGuard(); v4DecorateSkills(); });
  wrap('updateTrustMeterUI', () => v4RenderGuard());
  wrap('renderQuickTactics', () => v4DecorateSkills());
  wrap('sendRPUserMessage', () => v4RenderGuard());
  wrap('concludeRPSession', reason => v4DecorateReview(reason));
  wrap('appendChatMessage', () => v4DecorateMessage());
  document.getElementById('rp-goal-select')?.addEventListener('change', v4RenderVS);
  const originalSwitchTab = switchTab;
  switchTab = function (tabId, ...rest) {
    const r = originalSwitchTab.call(this, tabId, ...rest);
    if (tabId === 'tab-academy') { v4RenderTower(); v4RenderVS(); if (typeof switchAcademySubtab === 'function') switchAcademySubtab('roleplay'); } // 12/7：小學堂第一階段不做，學院一律開 AI 對練
    return r;
  };
  document.getElementById('acad-subtab-school')?.setAttribute('aria-pressed', 'true');
  v4RenderTower();
  v4RenderVS();
  v4RenderGuard();
});
