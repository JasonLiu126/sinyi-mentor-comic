/* =========================================================
   V4 冒險日誌（#tab-tasks）＋委託詳情外觀
   - 任務資料、完成判定、領獎全部沿用 routeTasksData 與既有函式，
     這裡只負責重畫外觀；按鈕仍呼叫 openTaskActionModal / handleHeroAction。
   ========================================================= */

// 章節名稱設定檔：依路線填 4 個名稱（I、II、III、👑）。留空字串＝改用任務標題。
const V4_CHAPTER_NAMES = {
  dev: ['', '', '', '首張委託'],
  sal: ['', '', '', '首張委託'],
  com: ['', '', '', '冒險者認證']
};
const V4_ROMAN = ['I', 'II', 'III'];

function v4RouteKey() { return v4Safe(() => currentActiveRouteKey, 'dev'); }

// 一條路線的章節：主線／支線依序為 I～III，隱藏任務或全破＝👑
function v4Chapters(routeKey) {
  const slots = v4Safe(() => routeTasksData[routeKey].slots, []);
  const mains = slots.filter(s => /^(主線|支線)/.test(String(s.tag || '')));
  const hidden = slots.find(s => String(s.tag || '').startsWith('隱藏'));
  const currentIndex = mains.findIndex(s => !s.isCompleted);
  const names = V4_CHAPTER_NAMES[routeKey] || [];
  const chapters = mains.slice(0, 3).map((slot, i) => ({
    label: V4_ROMAN[i], name: names[i] || slot.title, slot,
    state: slot.isCompleted ? 'done' : i === currentIndex ? 'current' : 'locked'
  }));
  const allMainDone = mains.length > 0 && mains.every(s => s.isCompleted);
  chapters.push({
    label: '👑', name: names[3] || hidden?.title || '章節完成', slot: hidden || null, crown: true,
    state: hidden ? (hidden.isCompleted ? 'done' : !hidden.isHidden && allMainDone ? 'current' : 'locked') : (allMainDone ? 'done' : 'locked')
  });
  return chapters;
}

function v4SlotKind(slot) {
  const tag = String(slot.tag || '');
  if (tag.startsWith('隱藏')) return { kind: 'hidden', label: '隱藏任務' };
  if (tag.startsWith('支線')) return { kind: 'side', label: tag };
  return { kind: 'main', label: tag };
}

/* ---------- 建立容器 ---------- */
function v4BuildJournal() {
  const tab = document.getElementById('tab-tasks');
  if (!tab || document.getElementById('v4-journal-head')) return;
  const head = document.createElement('div');
  head.id = 'v4-journal-head';
  head.className = 'v4-section-head';
  head.innerHTML = '<h2>冒險日誌</h2>';
  tab.prepend(head);

  const routeSwitch = document.getElementById('route-tab-dev')?.parentElement;
  if (routeSwitch) {
    routeSwitch.id = 'v4-route-switch';
    routeSwitch.setAttribute('role', 'group');
    routeSwitch.setAttribute('aria-label', '切換路線');
  }
  const chapters = document.createElement('ol');
  chapters.id = 'v4-chapters';
  chapters.setAttribute('aria-label', '章節進度');
  (routeSwitch || head).after(chapters);

  // 12/8：第一層分「系統任務／店長指派」兩個分頁
  const tabs = document.createElement('div');
  tabs.id = 'v4-journal-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', '任務分類');
  tabs.innerHTML = `<button type="button" role="tab" data-pane="system">系統任務</button>
    <button type="button" role="tab" data-pane="assigned">店長指派<b class="v4-jtab-count" hidden></b></button>`;
  tabs.addEventListener('click', event => {
    const btn = event.target.closest('[data-pane]');
    if (btn) v4JournalShow(btn.dataset.pane);
  });
  head.after(tabs);
  [routeSwitch, chapters, document.getElementById('tasks-hero-card')].forEach(el => el?.classList.add('v4-pane-system'));
}

/* ---------- 分頁切換 ---------- */
let v4JournalPane = 'system';
let v4JournalNextPane = null;
function v4JournalShow(pane) {
  v4JournalPane = pane === 'assigned' ? 'assigned' : 'system';
  const tab = document.getElementById('tab-tasks');
  if (!tab) return;
  tab.dataset.pane = v4JournalPane;
  document.querySelectorAll('#v4-journal-tabs [data-pane]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.pane === v4JournalPane)));
}
// 從主城等入口指定要開哪一頁（預設系統任務）
function v4JournalOpen(pane) {
  v4JournalNextPane = pane;
  switchTab('tab-tasks');
  v4JournalShow(pane);
  document.getElementById('app-main-scroll')?.scrollTo(0, 0);
}
function v4AssignTodoCount() {
  if (typeof squadAssignedTodo === 'function') return squadAssignedTodo().length;
  return v4ManagerPending();
}

function v4RenderJournalPanels(tab) {
  // 系統任務頁：社區勘查、接下來、行程資料表（不再是摺疊區）
  const blocks = [
    ['survey', '', '#fl-community-task'],
    ['queue', '接下來', '#v4-journal-queue'],
    ['report', '', '#v4-report-card']
  ];
  for (const [key, title, selector] of blocks) {
    const panel = tab.querySelector(selector);
    if (!panel || panel.closest('.v4-journal-block')) continue;
    const box = document.createElement('section');
    box.className = `v4-journal-block v4-pane-system is-${key}`;
    if (title) {
      const h = document.createElement('h3');
      h.className = 'v4-journal-block-title';
      h.textContent = title;
      box.append(h);
    }
    box.append(panel);
    tab.append(box);
  }
  // 店長指派頁
  const member = tab.querySelector('.mt-member-panel');
  if (member && !member.closest('#v4-assigned-pane')) {
    const pane = document.createElement('section');
    pane.id = 'v4-assigned-pane';
    pane.className = 'v4-pane-assigned';
    pane.setAttribute('aria-label', '店長指派任務');
    pane.append(member);
    tab.append(pane);
  }
  v4GroupAssignCards();
  const count = v4AssignTodoCount();
  const badge = document.querySelector('#v4-journal-tabs .v4-jtab-count');
  if (badge) { badge.hidden = !count; badge.textContent = count > 9 ? '9+' : String(count); }
  const assignedTab = document.querySelector('#v4-journal-tabs [data-pane="assigned"]');
  assignedTab?.setAttribute('aria-label', count ? `店長指派，${count} 件待完成` : '店長指派');
}

// 店長指派卡片：依狀態分組（待完成 → 審核中 → 已完成／已結束），補類型、期限、退回標籤
function v4GroupAssignCards() {
  const list = document.getElementById('mt-member-list');
  const state = v4Safe(() => managerTaskState, null);
  if (!list || !state || list.querySelector('.v4-atags, .v4-assign-group, .v4-assign-ended')) return; // 已分組過（managerRender 重畫才會清掉）
  const cards = [...list.querySelectorAll(':scope > .mt-card')];
  if (!cards.length) return;
  // 先補判定方式／日報表「完成」按鈕（開機時 managerRender 比這層包裝早跑，可能還沒補）
  if (typeof v4DecorateAssignCards === 'function') v4Safe(() => v4DecorateAssignCards(), null);
  const tasks = state.tasks.filter(t => t.member === state.active && t.status !== 'cancelled').slice().reverse();
  if (cards.length !== tasks.length) return;
  const today = v4Safe(() => managerToday(), new Date().toISOString().slice(0, 10));
  const dayDiff = due => Math.round((Date.parse(due) - Date.parse(today)) / 86400000);
  const groups = { claim: [], todo: [], review: [], ended: [] };
  cards.forEach((card, i) => {
    const t = tasks[i];
    const returned = t.status === 'todo' && !!t.feedback;
    const tags = [];
    if (t.category) tags.push(`<span class="v4-atag is-cat">${v4Esc(t.category)}</span>`);
    if (returned) tags.push('<span class="v4-atag is-returned">退回補正</span>');
    if (t.status === 'todo' && t.due) {
      const d = dayDiff(t.due);
      tags.push(d < 0 ? '<span class="v4-atag is-late">已逾期</span>' : d === 0 ? '<span class="v4-atag is-soon">今天到期</span>' : `<span class="v4-atag ${d <= 2 ? 'is-soon' : ''}">剩 ${d} 天</span>`);
    }
    const top = card.querySelector('.mt-card-top');
    if (top && tags.length) top.insertAdjacentHTML('beforeend', `<span class="v4-atags">${tags.join('')}</span>`);
    card.classList.toggle('is-returned', returned);
    const key = t.status === 'done' && !t.rewarded ? 'claim' : t.status === 'todo' ? 'todo' : t.status === 'review' ? 'review' : 'ended';
    groups[key].push({ card, t, returned });
  });
  groups.todo.sort((a, b) => (b.returned - a.returned) || ((a.t.due || '9999') < (b.t.due || '9999') ? -1 : (a.t.due || '9999') > (b.t.due || '9999') ? 1 : 0));
  list.innerHTML = '';
  const head = (label, n) => { const h = document.createElement('h3'); h.className = 'v4-assign-group'; h.textContent = `${label} ${n}`; list.append(h); };
  if (groups.claim.length) { head('可領取獎勵', groups.claim.length); groups.claim.forEach(g => list.append(g.card)); }
  if (groups.todo.length) { head('待完成', groups.todo.length); groups.todo.forEach(g => list.append(g.card)); }
  if (groups.review.length) { head('審核中', groups.review.length); groups.review.forEach(g => list.append(g.card)); }
  if (groups.ended.length) {
    const box = document.createElement('details');
    box.className = 'v4-assign-ended';
    box.innerHTML = `<summary>已完成／已結束 ${groups.ended.length}<span class="v4-journal-indicator" aria-hidden="true"></span></summary>`;
    groups.ended.forEach(g => box.append(g.card));
    list.append(box);
  }
  if (!groups.claim.length && !groups.todo.length && !groups.review.length) list.insertAdjacentHTML('afterbegin', '<p class="mt-empty">目前沒有要做的店長指派任務。店長派發後會直接出現在這裡，不用接取。</p>');
}

// 12/8 簡化：路線改成「開發／銷售／基本功」小切換，選中路線的夥伴・類型寫在右邊
function v4RenderRouteLabels(routeKey) {
  const info = {
    dev: ['開發', v4Safe(() => squadForDevCode(v4DevCode()).name, ''), v4Safe(() => devStyleDefinitions[formalActiveDevCode].name, '')],
    sal: ['銷售', v4Safe(() => squadForSalCode(v4SalCode()).name, ''), v4Safe(() => salStyleDefinitions[formalActiveSalCode].name, '')],
    com: ['基本功', '', '全部人通用']
  };
  for (const [key, [lane, buddy, name]] of Object.entries(info)) {
    const btn = document.getElementById('route-tab-' + key);
    if (!btn) continue;
    if (btn.textContent !== lane) btn.textContent = lane;
    btn.classList.add('v4-route-btn', 'is-' + key);
    btn.setAttribute('aria-label', `${lane}路線${buddy ? '，' + buddy : ''}${name ? '・' + name : ''}`);
  }
  const sw = document.getElementById('v4-route-switch');
  if (!sw) return;
  let cap = document.getElementById('v4-route-caption');
  if (!cap) { cap = document.createElement('span'); cap.id = 'v4-route-caption'; sw.append(cap); }
  const [, buddy, name] = info[routeKey] || info.dev;
  cap.textContent = [buddy, name].filter(Boolean).join('・');
}

function v4RenderJournalMission(routeKey, slot) {
  const hero = document.getElementById('tasks-hero-card');
  if (!hero) return;
  if (!slot) {
    hero.innerHTML = '<span class="v4-journal-kicker">路線進度</span><h3>目前沒有待執行的任務</h3>';
    return;
  }
  const status = typeof v4VerifyStatus === 'function' ? v4VerifyStatus(slot) : null;
  const statusLabels = { pending: '審核中', returned: '待補正', waiting: '待同步', closed: '已結束' };
  const isWaiting = !status && typeof v4InPool === 'function' && !v4InPool(slot.id);
  const statusText = statusLabels[status] || (isWaiting ? '待派入' : '');
  const landmarks = document.querySelector('#fl-community-task p')?.textContent.trim() || '';
  const actionText = status === 'returned' ? '修改回報' : statusText ? '查看任務' : slot.type === 'navigate_map' ? '前往地圖' : '開始任務';
  // 12/8 簡化：第一行「主線 n／總數」＋獎勵一行字；長說明留在任務詳情
  const mains = v4Safe(() => routeTasksData[routeKey].slots, []).filter(s => /^(主線|支線)/.test(String(s.tag || '')));
  const idx = mains.indexOf(slot);
  const progress = idx >= 0 ? `主線 ${idx + 1}／${mains.length}` : v4SlotKind(slot).label;
  hero.innerHTML = `
    <div class="v4-journal-mission-top">
      <span class="v4-journal-progress">${v4Esc(progress)}</span>
      ${statusText ? `<span class="v4-journal-status">${statusText}</span>` : ''}
      <span class="v4-journal-reward-line">+${slot.rewardCoins || 150} 金幣・+${slot.rewardExp || 20} EXP</span>
    </div>
    <h3>${v4Esc(slot.title)}</h3>
    ${slot.type === 'navigate_map' && landmarks ? `<p class="v4-journal-landmarks">${v4Esc(landmarks)}</p>` : ''}
    <button type="button" class="v4-journal-start">${actionText} <span aria-hidden="true">›</span></button>`;
  hero.querySelector('button').onclick = () => {
    if (statusText) openTaskActionModal(routeKey, slot.id);
    else handleHeroAction(routeKey);
  };
}

/* ---------- 重畫 ---------- */
function v4RenderJournal() {
  const tab = document.getElementById('tab-tasks');
  if (!tab) return;
  const routeKey = v4RouteKey();

  ['dev', 'sal', 'com'].forEach(k => document.getElementById('route-tab-' + k)?.setAttribute('aria-pressed', String(k === routeKey)));
  v4RenderRouteLabels(routeKey);
  tab.dataset.route = routeKey;
  v4JournalShow(v4JournalPane);

  // 章節列
  const chapters = v4Chapters(routeKey);
  const list = document.getElementById('v4-chapters');
  if (list) {
    list.innerHTML = chapters.map(ch => `<li class="v4-ch is-${ch.state} ${ch.crown ? 'is-crown' : ''}" ${ch.state === 'current' ? 'aria-current="step"' : ''}>
      <span class="v4-ch-orb" aria-hidden="true">${ch.state === 'done' ? '✓' : ch.label}</span>
      <span class="v4-journal-visually-hidden">${v4Esc(ch.name)} · ${{done:'已完成',current:'進行中',locked:'未解鎖'}[ch.state]}</span></li>`).join('');
  }

  const slots = v4Safe(() => routeTasksData[routeKey].slots, []);
  const current = slots.find(slot => !slot.isCompleted && !slot.isHidden);
  v4RenderJournalMission(routeKey, current);
  tab.dataset.heroMap = current?.type === 'navigate_map' ? '1' : '';
  v4RenderStrips(routeKey, slots.filter(slot => slot !== current));
  v4RenderJournalPanels(tab);
  v4RenderQuestList(tab);
}

/* ---------- 12/8：系統任務改成「進行中任務」清單（任務庫 N 個，跨三條路線）---------- */
let v4QuestFilter = 'all';
const V4_ROUTE_LANE = { dev: '開發', sal: '銷售', com: '基本功' };
function v4QuestRouteText(rk) {
  if (rk === 'dev') return `開發・${v4Safe(() => devStyleDefinitions[formalActiveDevCode].name, '')}`;
  if (rk === 'sal') return `銷售・${v4Safe(() => salStyleDefinitions[formalActiveSalCode].name, '')}`;
  return '基本功';
}
function v4QuestItems() {
  const state = v4Safe(() => v4VerifyLoad(), null);
  const inPool = id => typeof v4InPool === 'function' ? v4InPool(id, state || undefined) : false;
  const order = v4Safe(() => v4PoolOrder().map(([, s]) => s.id), []);
  const rank = { approved: -1, returned: 0, ready: 1, map: 1, waiting: 2, pending: 3 };
  return v4Safe(() => v4AllSlots(), [])
    .filter(([, s]) => !s.isCompleted && !s.isHidden && inPool(s.id))
    .map(([rk, s]) => {
      const st = typeof v4VerifyStatus === 'function' ? v4VerifyStatus(s) : null;
      if (st === 'closed') return null;
      const daily = typeof v4IsDaily === 'function' && v4IsDaily(s.id);
      return { rk, slot: s, status: st || (s.type === 'navigate_map' ? 'map' : 'ready'), daily };
    })
    .filter(Boolean)
    .sort((a, b) => (rank[a.status] - rank[b.status]) || (order.indexOf(a.slot.id) - order.indexOf(b.slot.id)));
}
function v4RenderQuestList(tab) {
  const block = tab.querySelector('.v4-journal-block.is-queue');
  if (!block) return;
  let list = document.getElementById('v4-quest-list');
  if (!list) {
    const filter = document.createElement('div');
    filter.id = 'v4-quest-filter';
    filter.setAttribute('role', 'group');
    filter.setAttribute('aria-label', '依路線篩選');
    filter.addEventListener('click', event => {
      const btn = event.target.closest('[data-filter]');
      if (!btn) return;
      v4QuestFilter = btn.dataset.filter;
      v4RenderQuestList(tab);
    });
    list = document.createElement('div');
    list.id = 'v4-quest-list';
    list.addEventListener('click', event => {
      const card = event.target.closest('[data-quest-id]');
      if (!card) return;
      const { questId: id, questRoute: rk, questStatus: st } = card.dataset;
      if (st === 'approved' && typeof v4ClaimTask === 'function') v4ClaimTask(rk, id);
      else if (st === 'map') { v4Safe(() => switchRoute(rk), null); handleHeroAction(rk); }
      else openTaskActionModal(rk, id);
    });
    block.querySelector('.v4-journal-block-title')?.after(filter);
    filter.after(list);
  }
  const items = v4QuestItems();
  const poolCount = items.filter(i => !i.daily).length;
  const size = typeof V4_POOL_SIZE !== 'undefined' ? V4_POOL_SIZE : 5;
  const title = block.querySelector('.v4-journal-block-title');
  if (title) title.innerHTML = `進行中任務 <span>${poolCount}／${size}</span><small>完成一個會自動補上新任務</small>`;
  const counts = { all: items.length, dev: 0, sal: 0, com: 0 };
  items.forEach(i => counts[i.rk]++);
  if (!['all', 'dev', 'sal', 'com'].includes(v4QuestFilter) || (v4QuestFilter !== 'all' && !counts[v4QuestFilter])) v4QuestFilter = 'all';
  document.getElementById('v4-quest-filter').innerHTML = [['all', '全部'], ['dev', '開發'], ['sal', '銷售'], ['com', '基本功']]
    .map(([k, l]) => `<button type="button" data-filter="${k}" aria-pressed="${k === v4QuestFilter}" ${k !== 'all' && !counts[k] ? 'disabled' : ''}>${l} <span>${counts[k]}</span></button>`).join('');
  const shown = items.filter(i => v4QuestFilter === 'all' || i.rk === v4QuestFilter);
  const landmarks = document.querySelector('#fl-community-task p')?.textContent.trim() || '';
  const statusHtml = {
    approved: '<span class="v4-quest-claim">領取獎勵</span>',
    ready: '',
    map: '<span class="v4-quest-state is-map">地圖任務</span>',
    waiting: '<span class="v4-quest-state">日報表自動判定</span>',
    pending: '<span class="v4-quest-state">審核中</span>',
    returned: '<span class="v4-quest-state is-returned">退回補正</span>'
  };
  list.innerHTML = shown.length ? shown.map(({ rk, slot, status, daily }) => `
    <button type="button" class="v4-quest is-${rk} is-${status}" data-quest-id="${v4Esc(slot.id)}" data-quest-route="${rk}" data-quest-status="${status}">
      <span class="v4-quest-route">${v4Esc(v4QuestRouteText(rk))}${daily ? '・每天' : ''}</span>
      <b class="v4-quest-title">${v4Esc(slot.title)}</b>
      <span class="v4-quest-meta">${status === 'map' && landmarks ? v4Esc(landmarks) + '・' : ''}+${slot.rewardCoins || 150} 金幣・+${slot.rewardExp || 20} EXP</span>
      ${statusHtml[status] || ''}
    </button>`).join('') : '<p class="v4-journal-empty">目前沒有進行中的任務。</p>';
}

// 2-4 懸賞板：所有挑戰改成圖釘羊皮紙條（按鈕仍呼叫既有函式）
function v4RenderStrips(routeKey, slots) {
  const container = document.getElementById('tasks-slots-container');
  if (!container) return;
  // 每個功能只保留一個入口：公會長指派在下方「額外任務」面板操作、每日修練（阿義學長）已移除，這裡不再重複列出
  const strips = slots.map(slot => {
    const { kind, label } = v4SlotKind(slot);
    const reward = `+${slot.rewardCoins || 150}`;
    let right;
    if (slot.isHidden) right = '<span class="v4-lock">未解鎖</span>';
    else if (slot.isCompleted) right = '<span class="v4-stamp-done">已完成</span>';
    // 11/24：不用接任務。任務庫裡的任務直接「執行」；還在待派清單的顯示「待派入」
    else if (typeof v4InPool === 'function' && !v4InPool(slot.id) && !v4Safe(() => v4VerifyLoad().reviews[slot.id], null)) right = '<span class="v4-lock">待派入</span>';
    else right = `<button type="button" class="v4-btn-gold v4-strip-btn" onclick="openTaskActionModal('${routeKey}', '${slot.id}')">執行</button>`;
    const waiting = right.includes('待派入');
    return `<div class="v4-strip is-${kind} ${slot.isHidden || waiting ? 'is-locked' : ''} ${slot.isCompleted ? 'is-done' : ''}" data-v4-slot-id="${v4Esc(slot.id)}">
      <div class="v4-strip-body"><small>${v4Esc(label)} <i>${reward}</i> <i class="v4-exp">+${slot.rewardExp || 20} EXP</i></small>
      <b>${slot.isHidden ? '隱藏任務' : v4Esc(slot.title)}</b></div>${right}</div>`;
  });
  container.innerHTML = strips.join('') || '<p class="v4-journal-empty">目前沒有其他任務。</p>';
  container.classList.add('v4-board');
  // 12/8 簡化：整列可點開任務詳情（金幣、EXP、判定方式都在詳情裡）
  container.onclick = event => {
    if (event.target.closest('button')) return;
    const strip = event.target.closest('.v4-strip');
    if (!strip || strip.querySelector('.v4-lock')?.textContent.trim() === '未解鎖') return;
    const id = strip.dataset.v4SlotId;
    if (id) openTaskActionModal(routeKey, id);
  };
}

/* ---------- 委託詳情 Modal（2-3）：沿用既有內容，補標頭、獎勵、勾選進度 ---------- */
function v4DecorateTaskModal(routeKey, taskId) {
  const modal = document.getElementById('modal-task-action');
  if (!modal || modal.classList.contains('hidden')) return;
  const slot = v4Safe(() => routeTasksData[routeKey].slots.find(s => s.id === taskId), null);
  if (!slot) return;
  const panel = modal.firstElementChild;
  panel.classList.add('v4-quest-modal');
  panel.querySelector('button[aria-label="關閉任務視窗"]')?.parentElement.classList.add('v4-modal-close');
  let meta = document.getElementById('v4-task-meta');
  if (!meta) {
    meta = document.createElement('div');
    meta.id = 'v4-task-meta';
    document.getElementById('modal-task-title').before(meta);
  }
  // 任務標籤（#modal-task-tag）是既有程式要讀的元素：只搬位置、不可被 innerHTML 清掉
  let tag = document.getElementById('modal-task-tag');
  if (!tag) { tag = document.createElement('span'); tag.id = 'modal-task-tag'; tag.textContent = slot.tag || ''; }
  tag.classList.add('v4-tag-main');
  let reward = meta.querySelector('.v4-meta-reward');
  if (!reward) { reward = document.createElement('span'); reward.className = 'v4-en v4-meta-reward'; meta.appendChild(reward); }
  reward.textContent = `+${slot.rewardCoins || 150} · +${slot.rewardExp || 20}EXP`;
  if (tag.parentElement !== meta) meta.prepend(tag);
  [...meta.childNodes].forEach(n => { if (n.nodeType === 3) n.remove(); });

  const items = slot.checkItems;
  const content = document.getElementById('modal-task-content');
  if (Array.isArray(items) && content) {
    const progress = document.createElement('div');
    progress.className = 'v4-task-progress';
    const update = () => {
      const done = items.filter(i => i.checked).length;
      progress.innerHTML = `<div><span>現場確認 ${items.length} 項</span><b class="v4-en">${done} / ${items.length}</b></div><div class="v4-expbar"><i style="width:${Math.round(done / items.length * 100)}%"></i></div>`;
    };
    update();
    content.prepend(progress);
    content.addEventListener('change', () => setTimeout(update, 0));
  }
}

/* ---------- 12/8 任務詳情：依 PM 後台任務欄位（RB-01～RB-17）只顯示新人需要的內容 ----------
   顯示：分類（路線・類型／每天）、標題、任務內容、完成條件（判定方式＋門檻＋進度）、獎勵、狀態、回報欄（店長審核）
   不顯示：難度、審核說明（給店長看）、陪伴對話、原型示範說明、現場確認進度 */
function v4DetailEsc(t) { return typeof v4Esc === 'function' ? v4Esc(t) : String(t ?? ''); }
function v4RenderTaskDetail(routeKey, id) {
  const modal = document.getElementById('modal-task-action');
  if (!modal || modal.classList.contains('hidden')) return;
  const slot = v4Safe(() => routeTasksData[routeKey].slots.find(s => s.id === id), null);
  const cfg = typeof V4_TASK_VERIFY !== 'undefined' ? V4_TASK_VERIFY[id] : null;
  if (!slot || !cfg) return;
  const panel = modal.firstElementChild;
  const content = document.getElementById('modal-task-content');
  if (!panel || !content) return;
  panel.classList.add('v4-detail');
  const state = v4VerifyLoad();
  const inPool = v4InPool(id, state);
  const status = v4VerifyStatus(slot);
  const review = state.reviews[id];
  const daily = v4IsDaily(id);

  // 標頭色帶：分類＋標題＋關閉鈕（顏色跟任務清單的路線色條一致）
  panel.dataset.lane = routeKey;
  let kicker = document.getElementById('v4-detail-kicker');
  if (!kicker) {
    const head = panel.querySelector('button[aria-label="關閉任務視窗"]')?.parentElement;
    const text = document.createElement('div');
    text.className = 'v4-detail-headtext';
    kicker = document.createElement('span');
    kicker.id = 'v4-detail-kicker';
    text.append(kicker, document.getElementById('modal-task-title'));
    head?.prepend(text);
  }
  kicker.textContent = v4QuestRouteText(routeKey) + (daily ? '・每天' : '');
  panel.querySelector('.v4-verify-box')?.remove();

  // 完成條件
  let cond = '', progress = '';
  if (cfg.mode === 'report') {
    const p = v4ReportProgress(cfg, state.accepted[id], state);
    cond = `<p>日報表有「${v4DetailEsc((cfg.trips || []).map(v4cTripLabel).join('、'))}」行程，${state.accepted[id] ? `從派入日（${state.accepted[id]}）起` : '派入後'}累計 ${p.need} 筆</p>
      <p class="v4-detail-note">照常 KEY 日報表，店長審核、行程資料表同步後自動完成，不用另外送出</p>`;
    if (state.accepted[id]) progress = `<div class="v4-detail-progress"><span>目前 ${p.have} / ${p.need} 筆</span><div class="v4-expbar"><i style="width:${Math.min(100, Math.round(p.have / p.need * 100))}%"></i></div></div>`;
  } else if (cfg.native) {
    const marks = document.querySelector('#fl-community-task p')?.textContent.trim() || '';
    cond = `<p>到冒險地圖勘查 D1 大樓，記錄社區規模、管理方式與住戶組成，送出後由店長審核</p>${marks ? `<p class="v4-detail-note">${v4DetailEsc(marks)}</p>` : ''}
      <button type="button" class="v4-detail-go" data-v4-go-map>前往地圖</button>`;
  } else {
    cond = '<p>用文字回報你做了什麼、看到什麼，店長審核通過後完成</p>';
  }
  if (daily) cond += `<p class="v4-detail-note">每天重複：今天這一筆完成後，明天再派下一筆${cfg.endAt ? `（派到 ${v4DetailEsc(cfg.endAt)}）` : ''}</p>`;

  // 狀態
  let banner = '';
  if (!inPool && !status) banner = '<p class="v4-detail-status">還在待派清單，完成手上的任務後會自動補上</p>';
  else if (status === 'approved') banner = `<p class="v4-detail-status is-approved">${cfg.mode === 'report' ? '日報表已達標' : '店長已核可'}！領取獎勵吧</p>`;
  else if (status === 'pending') banner = '<p class="v4-detail-status">審核中：已送出，等店長審核</p>';
  else if (status === 'returned') banner = `<p class="v4-detail-status is-returned">退回補正：${v4DetailEsc(review?.feedback || '請修改後再送出')}</p>`;
  else if (status === 'closed') banner = '<p class="v4-detail-status is-returned">任務已結束</p>';

  // 獎勵
  const exp = cfg.exp || V4_TIER_EXP[cfg.tier] || slot.rewardExp || 20;
  const coins = cfg.coins || slot.rewardCoins || 150;
  const growth = (cfg.abilities || []).map(([, k, w]) => `${V4_SKILL_NAMES[k] || k} ${Math.round(w * 100)}%`).join('・');

  // 回報（店長審核、非地圖任務）
  const canWrite = cfg.mode === 'manager' && !cfg.native && inPool && !['pending', 'closed', 'approved'].includes(status);
  const prevNote = document.getElementById('task-note-textarea')?.value || '';
  const draft = status === 'returned' ? (review?.content || '') : (slot.type === 'input_notes' ? prevNote : '');
  const report = canWrite ? `<section class="v4-detail-sec"><h3>回報內容</h3>
      <textarea id="task-note-textarea" rows="4" placeholder="${v4DetailEsc(cfg.hint || '用文字說明你做了什麼、看到什麼。')}"></textarea>
      <p class="v4-detail-note">請勿填寫客戶個資</p></section>` : '';

  content.innerHTML = `${banner}
    <section class="v4-detail-sec"><h3>任務內容</h3><p>${v4DetailEsc(cfg.desc || slot.desc || '')}</p></section>
    <section class="v4-detail-sec is-cond"><h3>完成條件</h3>${cond}${progress}</section>
    <section class="v4-detail-sec is-reward"><h3>獎勵</h3><div class="v4-detail-chips"><span class="is-coin">金幣 +${coins}</span><span class="is-exp">EXP +${exp}</span></div>${growth ? `<p class="v4-detail-note">成長：${v4DetailEsc(growth)}</p>` : ''}</section>
    ${report}`;
  const note = document.getElementById('task-note-textarea');
  if (note) note.value = draft;
  content.querySelector('[data-v4-go-map]')?.addEventListener('click', () => {
    closeModal('modal-task-action');
    if (typeof switchRoute === 'function') switchRoute(routeKey);
    if (typeof handleHeroAction === 'function') handleHeroAction(routeKey);
  });

  // 送出鈕：日報表判定不用送出；地圖任務在地圖上完成；審核中／結束時隱藏
  const submit = panel.querySelector(':scope > button:last-of-type');
  if (submit) {
    const hide = (cfg.mode === 'report' && status !== 'approved') || (cfg.native && !slot.targetBuildingId) || !inPool || status === 'pending' || status === 'closed';
    submit.hidden = hide;
    if (!hide && (!cfg.native || status === 'approved')) submit.textContent = status === 'approved' ? '領取獎勵' : status === 'returned' ? '修改後重新送出' : '送出給店長審核';
  }
}
// 店長審核任務一律用文字回報：送出時把勾選型任務暫時當成文字回報
function v4DetailSubmit(original, args) {
  const slot = v4Safe(() => activeTaskInModal.slot, null);
  const cfg = slot && typeof V4_TASK_VERIFY !== 'undefined' ? V4_TASK_VERIFY[slot.id] : null;
  const note = document.getElementById('task-note-textarea');
  if (!cfg || cfg.native || cfg.mode !== 'manager' || !note || slot.type === 'input_notes') return original.apply(this, args);
  if (!note.value.trim()) { showCustomToast('請先填寫回報內容。', '✍️'); return; }
  const type = slot.type;
  slot.type = 'input_notes';
  try { return original.apply(this, args); } finally { slot.type = type; }
}
window.addEventListener('load', () => {
  const originalOpen = openTaskActionModal;
  openTaskActionModal = function (routeKey, id, ...rest) {
    const result = originalOpen.call(this, routeKey, id, ...rest);
    v4RenderTaskDetail(routeKey, id);
    return result;
  };
  const originalSubmit = submitCurrentTaskDemo;
  submitCurrentTaskDemo = function (...args) { return v4DetailSubmit.call(this, originalSubmit, args); };
});

/* ---------- 包裝既有函式（DOMContentLoaded 最後執行，位於其他包裝的最外層） ---------- */
v4BuildJournal();

window.addEventListener('DOMContentLoaded', () => {
  // 其他檔案在 DOMContentLoaded 會 prepend 路線摘要；把日誌標題放回最上面
  const tab = document.getElementById('tab-tasks');
  const head = document.getElementById('v4-journal-head');
  if (tab && head) { tab.prepend(head); const tabs = document.getElementById('v4-journal-tabs'); if (tabs) head.after(tabs); }

  const originalRoute = switchRoute;
  switchRoute = function (...args) {
    const result = originalRoute.apply(this, args);
    v4RenderJournal();
    return result;
  };
  const originalTaskModal = openTaskActionModal;
  openTaskActionModal = function (routeKey, taskId, ...rest) {
    const result = originalTaskModal.call(this, routeKey, taskId, ...rest);
    v4DecorateTaskModal(routeKey, taskId);
    return result;
  };
  if (typeof managerRender === 'function') {
    const originalManagerRender = managerRender;
    managerRender = function (...args) {
      const result = originalManagerRender.apply(this, args);
      const tab = document.getElementById('tab-tasks');
      if (tab) v4RenderJournalPanels(tab);
      return result;
    };
  }
  const originalSwitchTab = switchTab;
  switchTab = function (tabId, ...rest) {
    // 每次進冒險日誌預設「系統任務」；入口有指定時（v4JournalOpen）改開指定頁
    if (tabId === 'tab-tasks') { v4JournalPane = v4JournalNextPane || 'system'; v4JournalNextPane = null; }
    const result = originalSwitchTab.call(this, tabId, ...rest);
    if (tabId === 'tab-tasks' && !document.getElementById('tab-tasks').classList.contains('hidden')) v4RenderJournal();
    return result;
  };
  v4RenderJournal();
});
