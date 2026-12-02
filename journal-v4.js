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

}

function v4RenderJournalPanels(tab) {
  const panels = [
    ['assigned', '店長指派', '.mt-member-panel'],
    ['survey', '社區勘查', '#fl-community-task'],
    ['queue', '其他任務', '#v4-journal-queue'],
    ['report', '今日行程', '#v4-report-card']
  ];
  const pending = v4ManagerPending();
  for (const [key, title, selector] of panels) {
    const panel = tab.querySelector(selector);
    if (!panel) continue;
    let details = panel.closest('.v4-journal-panel');
    if (!details) {
      details = document.createElement('details');
      details.className = 'v4-journal-panel';
      const summary = document.createElement('summary');
      const name = document.createElement('span');
      name.textContent = title;
      const indicator = document.createElement('span');
      indicator.className = 'v4-journal-indicator';
      indicator.setAttribute('aria-hidden', 'true');
      summary.append(name, indicator);
      details.append(summary, panel);
      tab.append(details);
    }
    if (key === 'assigned') details.querySelector('summary > span').textContent = pending ? `${title}（${pending} 件待辦）` : title;
  }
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
  const actionText = status === 'returned' ? '修改回報' : statusText ? '查看任務' : slot.type === 'navigate_map' ? '前往地圖' : '開始任務';
  hero.innerHTML = `
    <div class="v4-journal-mission-top">
      <span class="v4-journal-kicker">${v4Esc(v4SlotKind(slot).label)}</span>
      ${statusText ? `<span class="v4-journal-status">${statusText}</span>` : ''}
      <span class="squad-city-symbol is-quest" aria-hidden="true"></span>
    </div>
    <h3>${v4Esc(slot.title)}</h3>
    ${slot.desc ? `<p>${v4Esc(slot.desc)}</p>` : ''}
    <div class="v4-journal-rewards" aria-label="任務獎勵">
      <span>金幣 +${slot.rewardCoins || 150}</span><span>EXP +${slot.rewardExp || 20}</span>
    </div>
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
  v4RenderStrips(routeKey, slots.filter(slot => slot !== current));
  v4RenderJournalPanels(tab);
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
    else if (typeof v4InPool === 'function' && !v4InPool(slot.id) && !v4Safe(() => v4VerifyLoad().reviews[slot.id], null)) right = '<span class="v4-lock">⏳ 待派入</span>';
    else right = `<button type="button" class="v4-btn-gold v4-strip-btn" onclick="openTaskActionModal('${routeKey}', '${slot.id}')">執行</button>`;
    const waiting = right.includes('待派入');
    return `<div class="v4-strip is-${kind} ${slot.isHidden || waiting ? 'is-locked' : ''} ${slot.isCompleted ? 'is-done' : ''}">
      <div class="v4-strip-body"><small>${v4Esc(label)} <i>${reward}</i> <i class="v4-exp">+${slot.rewardExp || 20} EXP</i></small>
      <b>${v4Esc(slot.title)}</b>${slot.isHidden && slot.desc ? `<span>${v4Esc(slot.desc)}</span>` : ''}</div>${right}</div>`;
  });
  container.innerHTML = strips.join('') || '<p class="v4-journal-empty">目前沒有其他任務。</p>';
  container.classList.add('v4-board');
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

/* ---------- 包裝既有函式（DOMContentLoaded 最後執行，位於其他包裝的最外層） ---------- */
v4BuildJournal();

window.addEventListener('DOMContentLoaded', () => {
  // 其他檔案在 DOMContentLoaded 會 prepend 路線摘要；把日誌標題放回最上面
  const tab = document.getElementById('tab-tasks');
  const head = document.getElementById('v4-journal-head');
  if (tab && head) tab.prepend(head);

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
    const result = originalSwitchTab.call(this, tabId, ...rest);
    if (tabId === 'tab-tasks' && !document.getElementById('tab-tasks').classList.contains('hidden')) v4RenderJournal();
    return result;
  };
  v4RenderJournal();
});
