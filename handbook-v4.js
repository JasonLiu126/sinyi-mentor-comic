/* =========================================================
   V4 角色頁（#tab-handbook）：角色立繪、六角雷達、三格等級、裝備欄、天賦樹
   - 分數與等級沿用 handbookDatabase / calculateLevelFromScore，只重畫外觀。
   - 天賦點、點天賦、真的換裝屬於 P2，這裡不實作。
   ========================================================= */

// 雷達六軸：[顯示名, 分類, 技能 key]
const V4_RADAR_AXES = [
  ['稅務', 'hard_know', 'tax'],
  ['貸款', 'hard_know', 'mortgage'],
  ['契據', 'hard_know', 'contract'],
  ['地緣深耕', 'soft_dev', 'dev_local'],
  ['踩線', 'soft_dev', 'dev_track'],
  ['人脈', 'soft_dev', 'dev_resource']
];
// 夥伴裝備（依五人合圖的造型特徵命名，暫定）
const V4_OUTFITS = { A: '巴洛的守護腰帶', B: '奇洛的紅色圍巾', C: '琪克的星星外套', D: '露米的愛心背帶', E: '露米的愛心背帶', F: '雷克的單片眼鏡' };
const V4_HB_GROUP = { hard: 'hard_know', dev: 'soft_dev', sal: 'soft_sal' };
let v4HandbookTab = 'hard';

function v4Skill(groupKey, key) {
  return v4Safe(() => handbookDatabase[groupKey].items.find(i => i.key === key), null);
}
// 數值＝技能 EXP ÷ 該級上限（Lv.n 上限 n×50）
function v4SkillRatio(item) {
  if (!item) return 0;
  const lv = calculateLevelFromScore(item.score);
  return Math.max(0.04, Math.min(1, item.score / (lv * 50)));
}
function v4GroupLevel(groupKey) {
  const total = v4Safe(() => handbookDatabase[groupKey].items.reduce((s, i) => s + i.score, 0), 0);
  return calculateLevelFromScore(total);
}

// 雷達分類：綜合（上方六軸）／專業／開發／銷售（各分類全部技能）
const V4_RADAR_SHORT = { market: '行情', law: '法規', dev_resource: '資源盤點', sal_resource: '資源盤點' };
let v4RadarCat = 'all';
function v4RadarAxes(cat) {
  if (cat === 'all' || !V4_HB_GROUP[cat]) return V4_RADAR_AXES;
  const group = V4_HB_GROUP[cat];
  return v4Safe(() => handbookDatabase[group].items, []).map(item => [V4_RADAR_SHORT[item.key] || item.name, group, item.key]);
}
function v4RadarSVG(cat = 'all') {
  const axes = v4RadarAxes(cat);
  const n = Math.max(3, axes.length);
  const cx = 110, cy = 110, r = 80;
  const point = (i, k) => {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / n);
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k];
  };
  const ring = k => axes.map((_, i) => point(i, k).map(n => n.toFixed(1)).join(',')).join(' ');
  const values = axes.map(([, g, key]) => v4SkillRatio(v4Skill(g, key)));
  const shape = values.map((v, i) => point(i, v).map(n => n.toFixed(1)).join(',')).join(' ');
  const V4_RADAR_AXES_ = axes;
  const labels = V4_RADAR_AXES_.map(([name], i) => {
    const [x, y] = point(i, 1.22);
    return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${name}</text>`;
  }).join('');
  const spokes = axes.map((_, i) => { const [x, y] = point(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  return `<svg class="v4-radar" viewBox="-14 -6 248 232" role="img" aria-label="能力雷達：${axes.map(([n], i) => n + ' ' + Math.round(values[i] * 100) + '%').join('、')}">
    <g class="v4-radar-grid"><polygon points="${ring(1)}"/><polygon points="${ring(0.66)}"/><polygon points="${ring(0.33)}"/>${spokes}</g>
    <polygon class="v4-radar-shape" points="${shape}"/>${labels}</svg>`;
}

// ===== 2026-12-09 漫畫風改版：角色卡貼紙＋單一分類切換＋兩欄圓環技能卡＋點選才顯示說明 =====
const V4_HB_LANES = {
  all: { label: '綜合' },
  hard: { label: '專業' },
  dev: { label: '開發' },
  sal: { label: '銷售' }
};
let v4HbPick = {}; // 各分類目前選取的技能 key

function v4HbIcon(kind) {
  const s = 'stroke="#132440" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  if (kind === 'star') return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="#FFD13B" ${s}/></svg>`;
  if (kind === 'party') return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 15.2c1-.9 2.2-1.4 3.6-1.4 2.6 0 4.6 1.8 5.2 5.2h-6.7" fill="#F7A98B" ${s}/><circle cx="16" cy="9.5" r="3.1" fill="#F7A98B" ${s}/><path d="M2.6 20c.6-3.9 3-5.9 5.9-5.9s5.3 2 5.9 5.9z" fill="#8FC1FF" ${s}/><circle cx="8.5" cy="8.5" r="3.6" fill="#8FC1FF" ${s}/></svg>`;
  return '';
}

function v4RingSVG(ratio, text) {
  const c = 2 * Math.PI * 25;
  const on = Math.max(0, Math.min(1, ratio)) * c;
  return `<svg class="hb2-ring" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="25" class="hb2-ring-bg"/>
    <circle cx="32" cy="32" r="25" class="hb2-ring-on" stroke-dasharray="${on.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/>
    <text x="32" y="28" text-anchor="middle" class="hb2-ring-lv">Lv</text><text x="32" y="44" text-anchor="middle" class="hb2-ring-num">${text}</text></svg>`;
}

function v4BuildHandbook() {
  const tab = document.getElementById('tab-handbook');
  if (!tab || document.getElementById('v4-hero-card')) return;
  tab.classList.add('hb2');
  tab.firstElementChild?.classList.add('v4-old-hb-summary');
  const hero = document.createElement('section');
  hero.id = 'v4-hero-card';
  hero.className = 'hb2-hero';
  const sw = document.createElement('div');
  sw.id = 'hb2-switch';
  sw.className = 'hb2-switch';
  sw.setAttribute('role', 'tablist');
  sw.setAttribute('aria-label', '能力分類');
  tab.prepend(hero, sw);
  const tabs = document.getElementById('hb-btn-hard')?.parentElement;
  if (tabs) { tabs.id = 'v4-hb-tabs'; tabs.hidden = true; }
  const bubble = document.createElement('div');
  bubble.id = 'hb2-bubble';
  bubble.className = 'hb2-bubble';
  bubble.setAttribute('aria-live', 'polite');
  document.getElementById('handbook-items-list')?.after(bubble);
}

function v4HbGroupStat(cat) {
  const group = V4_HB_GROUP[cat];
  const items = v4Safe(() => handbookDatabase[group].items, []);
  const total = items.reduce((s, i) => s + i.score, 0);
  return { items, total, lv: calculateLevelFromScore(total), ratio: (total % 50) / 50 };
}

function v4RenderHandbook() {
  const hero = document.getElementById('v4-hero-card');
  if (!hero) return;
  const code = v4DevCode();
  const cls = v4ClassOf(code);
  const player = v4Player();
  hero.dataset.lane = v4RadarCat;
  hero.innerHTML = `<div class="hb2-burst" aria-hidden="true"></div>
    <img class="hb2-art" src="${v4ClassArt(code)}" alt="${cls.name}">
    <div class="hb2-id"><span class="hb2-lv" aria-label="等級 ${player.level}"><small>Lv</small>${player.level}</span>
      <span class="hb2-name"><b>${cls.name}</b><small>${cls.role}</small></span></div>
    <div class="hb2-radar">${v4RadarSVG(v4RadarCat)}</div>`;
  document.getElementById('hb2-switch').innerHTML = Object.entries(V4_HB_LANES).map(([k, v]) => {
    const on = v4RadarCat === k;
    const lv = k === 'all' ? '<small>全部</small>' : `<small>Lv${v4HbGroupStat(k).lv}</small>`;
    return `<button type="button" role="tab" class="is-${k}" aria-selected="${on}" onclick="v4SetRadar('${k}')"><b>${v.label}</b>${lv}</button>`;
  }).join('');
  v4RenderTalents(v4RadarCat, true);
}

// 切換分類：雷達、切換列、下方內容一起變
function v4SetRadar(cat) {
  v4RadarCat = cat;
  if (cat !== 'all') v4HandbookTab = cat;
  v4RenderHandbook();
}

function v4HbPickSkill(cat, key) {
  v4HbPick[cat] = key;
  v4RenderTalents(cat, true);
}

function v4RenderTalents(cat, fromHero) {
  if (!fromHero) { v4SetRadar(cat); return; }
  const list = document.getElementById('handbook-items-list');
  const bubble = document.getElementById('hb2-bubble');
  if (!list || !bubble) return;
  list.className = 'hb2-list';
  list.dataset.lane = cat;
  bubble.dataset.lane = cat;

  if (cat === 'all') {
    list.classList.add('is-groups');
    list.innerHTML = ['hard', 'dev', 'sal'].map(k => {
      const st = v4HbGroupStat(k);
      return `<button type="button" class="hb2-tile" data-lane="${k}" onclick="v4SetRadar('${k}')">
        ${v4RingSVG(st.ratio, st.lv)}<b>${V4_HB_LANES[k].label}</b><span>${st.items.length} 項技能</span></button>`;
    }).join('');
    bubble.innerHTML = '<p>點一個分類，看每項技能練到哪了</p>';
    return;
  }

  const { items } = v4HbGroupStat(cat);
  const top = items.reduce((a, b) => (!a || b.score > a.score ? b : a), null);
  const pickKey = items.some(i => i.key === v4HbPick[cat]) ? v4HbPick[cat] : top?.key;
  list.innerHTML = items.map(item => {
    const lv = calculateLevelFromScore(item.score);
    const on = item.key === pickKey;
    return `<button type="button" class="hb2-tile${item.score > 0 ? '' : ' is-zero'}" aria-pressed="${on}" onclick="v4HbPickSkill('${cat}','${item.key}')">
      ${v4RingSVG((item.score % 50) / 50, lv)}<b>${v4Esc(V4_RADAR_SHORT[item.key] || item.name)}</b><span>${item.score % 50}/50</span></button>`;
  }).join('');
  const pick = items.find(i => i.key === pickKey);
  if (!pick) { bubble.innerHTML = ''; return; }
  const need = 50 - (pick.score % 50);
  bubble.innerHTML = `<b>${v4Esc(pick.name)}</b><p>${v4Esc(pick.desc)}</p>
    <span class="hb2-need">再 ${need} EXP 升 Lv${calculateLevelFromScore(pick.score) + 1}</span>${v4HbTasksHtml(pick.key)}`;
}


// ===== 12/9：說明框列出「現在可以練這項能力的任務」，點了直接跳到任務 =====
// 系統任務（進行中的任務池）與店長指派任務一起列；依能力比例估算這項能力可得的 EXP
const V4_HB_TASK_STATE = { approved: '可領獎', claim: '可領獎', map: '地圖任務', waiting: '日報表判定', pending: '審核中', review: '審核中', returned: '退回補正' };
function v4HbTasksFor(skillKey) {
  const rows = [];
  v4Safe(() => v4QuestItems(), []).forEach(({ rk, slot, status }) => {
    const ab = (V4_TASK_VERIFY[slot.id]?.abilities || []).find(([, k]) => k === skillKey);
    if (!ab) return;
    rows.push({ kind: 'sys', id: slot.id, rk, status, title: slot.title, exp: Math.round((slot.rewardExp || 20) * ab[2]) });
  });
  const st = v4Safe(() => v4AssignLoad(), null);
  (st?.tasks || []).filter(t => t.member === st.active).forEach(t => {
    const claim = t.status === 'done' && !t.rewarded;
    if (!claim && t.status !== 'todo' && t.status !== 'review') return;
    const ab = (t.abilities || []).find(([, k]) => k === skillKey);
    if (!ab) return;
    const exp = Number(t.exp) || v4Safe(() => V4_TIER_EXP[t.tier], 20) || 20;
    const status = claim ? 'claim' : t.status === 'todo' && t.feedback ? 'returned' : t.status;
    rows.push({ kind: 'asg', id: t.id, status, title: t.title, exp: Math.round(exp * ab[2]) });
  });
  const rank = s => (s === 'approved' || s === 'claim' ? 0 : s === 'returned' ? 1 : s === 'pending' || s === 'review' || s === 'waiting' ? 3 : 2);
  return rows.sort((a, b) => rank(a.status) - rank(b.status) || b.exp - a.exp);
}
function v4HbTasksHtml(skillKey) {
  const rows = v4HbTasksFor(skillKey);
  if (!rows.length) return '<div class="hb2-tasks is-empty">目前沒有能練這項的任務，完成手上的任務後會補上新任務。</div>';
  return `<div class="hb2-tasks"><h4>可以練這項的任務</h4>${rows.map(r => `
    <button type="button" class="hb2-task is-${r.status}" onclick="v4HbGoTask('${r.kind}','${v4Esc(r.id)}','${r.rk || ''}','${r.status}')">
      <span class="hb2-task-src">${r.kind === 'asg' ? '店長指派' : '系統任務'}</span>
      <b>${v4Esc(r.title)}</b>
      <span class="hb2-task-meta">${V4_HB_TASK_STATE[r.status] ? `<i>${V4_HB_TASK_STATE[r.status]}</i>` : ''}+${r.exp} EXP</span>
    </button>`).join('')}</div>`;
}
// 跳到任務：系統任務照任務列表的點擊行為（可領獎→領取、地圖任務→地圖、其他→任務詳情）；店長指派→切到店長指派分頁並捲到那張卡
function v4HbGoTask(kind, id, rk, status) {
  if (kind === 'sys') {
    if (status === 'approved' && typeof v4ClaimTask === 'function') { v4ClaimTask(rk, id); v4RenderHandbook(); return; }
    if (status === 'map') { v4Safe(() => switchRoute(rk), null); handleHeroAction(rk); return; }
    openTaskActionModal(rk, id); // 詳情開在能力值頁上，關掉就回到這裡
    return;
  }
  if (status === 'claim' && typeof v4ClaimAssigned === 'function') { v4ClaimAssigned(id); v4RenderHandbook(); return; }
  if (typeof v4JournalOpen === 'function') v4JournalOpen('assigned'); else switchTab('tab-tasks');
  v4HbSetReturn(true);
  const st = v4Safe(() => v4AssignLoad(), null);
  const title = st?.tasks.find(t => t.id === id)?.title;
  setTimeout(() => {
    const card = document.querySelector(`#mt-member-list .mt-card[data-id="${CSS.escape(id)}"]`)
      || [...document.querySelectorAll('#mt-member-list .mt-card')].find(c => c.querySelector('h4')?.textContent.trim() === title);
    if (!card) return;
    card.closest('details')?.setAttribute('open', ''); card.querySelector('details')?.setAttribute('open', ''); // 順手展開回報欄
    card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    card.classList.remove('hb2-flash'); void card.offsetWidth; card.classList.add('hb2-flash');
  }, 120);
}


// 12/9：從能力值跳任務後，「返回」要回到能力值
// - 系統任務：詳情直接開在能力值頁上，關掉就回到原畫面（並刷新進度與任務清單）
// - 店長指派：切到任務頁後，左上返回鍵暫時改成「← 能力值」，按了回能力值
let v4HbReturn = false;
function v4HbSetReturn(on) {
  v4HbReturn = on;
  const btn = document.getElementById('squad-back-home');
  if (!btn) return;
  btn.innerHTML = `<span aria-hidden="true">←</span> ${on ? '能力值' : '主城'}`;
  btn.setAttribute('aria-label', on ? '返回能力值' : '返回主城');
}
document.addEventListener('click', event => {
  if (!v4HbReturn || !event.target.closest('#squad-back-home')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  switchTab('tab-handbook');
}, true);
(function v4HbWatchTaskModal() {
  const modal = document.getElementById('modal-task-action');
  if (!modal) return;
  new MutationObserver(() => {
    const handbookOpen = !document.getElementById('tab-handbook')?.classList.contains('hidden');
    if (modal.classList.contains('hidden') && handbookOpen) v4RenderHandbook();
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();

v4BuildHandbook();

window.addEventListener('DOMContentLoaded', () => {
  const originalRender = renderHandbookUI;
  renderHandbookUI = function (...args) {
    const result = originalRender.apply(this, args);
    v4RenderHandbook();
    return result;
  };
  const originalTab = switchHandbookTab;
  switchHandbookTab = function (cat, ...rest) {
    const result = originalTab.call(this, cat, ...rest);
    v4SetRadar(cat);
    return result;
  };
  const originalSwitchTab = switchTab;
  switchTab = function (tabId, ...rest) {
    const result = originalSwitchTab.call(this, tabId, ...rest);
    if (tabId !== 'tab-tasks') v4HbSetReturn(false);
    if (tabId === 'tab-handbook') v4RenderHandbook();
    return result;
  };
  v4RenderHandbook();
});
