/* =========================================================
   Character-driven UI V1.0：三個核心畫面
   1. APP 開場封面（五人集結）
   2. 測評推薦結果：「找到你的開發夥伴！」
   3. 首頁 Dashboard（主城）：成長狀態／今日陪伴／情境提醒／今日任務／下一步行動
   - 沿用 V4 的包裝方式：只「讀」既有資料、包裝既有畫面函式，原本行為照常執行。
   - 不改測評計分、推薦結果、任務、EXP、遊戲幣、收藏、銷售雙軌與任何既有存檔。
   - 新增的唯一儲存：sessionStorage「squad-splash-seen」（本次分頁看過封面就不再顯示）。
     不使用 sinyi- 前綴，示範新人切換不會打包它。
   - 回滾：index.html 移除本檔與 squad-*.js／*.css 引用即可回到原畫面。
   ========================================================= */
const SQUAD_SPLASH_KEY = 'squad-splash-seen';
const squadReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const squadEsc = text => String(text ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
function squadSafe(fn, fallback) { try { const v = fn(); return v === undefined || v === null ? fallback : v; } catch { return fallback; } }

function squadArtHTML(key, { cls = '', alt = '' } = {}) {
  const a = squadAsset(key);
  if (!a.src) return '';
  return `<img class="${cls}" src="${squadEsc(a.src)}" alt="${squadEsc(alt)}" decoding="async">${a.isPreview ? '<span class="sq-preview-tag" title="從五人合圖裁切的暫用預覽，非正式素材">預覽素材</span>' : ''}`;
}

/* ---------- 1. 開場封面 ---------- */
function squadSplashSeen() {
  if (new URLSearchParams(location.search).get('splash') === '1') return false;
  try { return sessionStorage.getItem(SQUAD_SPLASH_KEY) === '1'; } catch { return false; }
}
function squadShowSplash() {
  const shell = document.getElementById('app-shell');
  if (!shell || document.getElementById('squad-splash') || squadSplashSeen()) return;
  const names = SQUAD_CHARACTERS.map(c => `<li style="--sq-c:${c.color}"><b>${squadEsc(c.name)}</b><small>${squadEsc(c.role)}</small></li>`).join('');
  const el = document.createElement('div');
  el.id = 'squad-splash';
  el.className = 'sq-scope';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'squad-splash-title');
  el.innerHTML = `<div class="sq-burst" aria-hidden="true"></div><div class="sq-dots" aria-hidden="true"></div>
    <div class="squad-splash-inner">
      <span class="sq-badge sq-badge--gold squad-splash-kicker">${squadEsc(SQUAD_WORLD.city)}・${squadEsc(SQUAD_WORLD.guild)}</span>
      <h1 id="squad-splash-title" class="squad-splash-logo">${squadEsc(SQUAD_WORLD.appName)}</h1>
      <p class="squad-splash-tag">${squadEsc(SQUAD_WORLD.tagline)}</p>
      <div class="squad-splash-group" role="img" aria-label="五位開發夥伴集結：巴洛、奇洛、露米、琪克、雷克">${
        ['barlow', 'rex', 'kiki', 'kiro', 'lumi'].map(id => `<img class="is-${id}" src="${squadEsc(squadAsset(id).src)}" alt="">`).join('')
      }${squadAsset('barlow').isPreview ? '<span class="sq-preview-tag" title="從五人合圖裁切的暫用預覽，非正式素材">預覽素材・合圖裁切</span>' : ''}</div>
      <ul class="squad-splash-names" aria-label="開發夥伴">${names}</ul>
      <button type="button" class="sq-btn sq-btn--lg sq-btn--block squad-splash-go">開始冒險 ▶</button>
      <p class="squad-splash-note">你是小隊的第六位成員</p>
    </div>`;
  const plaza = squadAsset('plaza').src;
  if (plaza) { el.classList.add('has-plaza'); el.style.backgroundImage = "url('" + plaza + "')"; }
  shell.appendChild(el);
  const close = () => {
    try { sessionStorage.setItem(SQUAD_SPLASH_KEY, '1'); } catch { /* 無法存就只關閉 */ }
    document.removeEventListener('keydown', onKey);
    if (squadReduced()) { el.remove(); return; }
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 260);
  };
  const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } };
  el.querySelector('.squad-splash-go').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  setTimeout(() => el.querySelector('.squad-splash-go')?.focus({ preventScroll: true }), 50);
}

/* ---------- 2. 測評推薦結果 ---------- */
function squadRenderFound() {
  const card = document.getElementById('card-recommendation');
  const block = document.getElementById('v4-awaken');
  if (!card || !block) return;
  card.classList.add('squad-awaken');
  const code = squadSafe(() => currentSelectedDevCode, 'A');
  const c = squadForDevCode(code);
  block.querySelector('.squad-found')?.remove();
  if (!c) return;
  const devName = squadSafe(() => devStyleDefinitions[code].name, '');
  block.style.setProperty('--sq-c', c.color);
  const plaza = squadAsset('plaza').src;
  if (plaza) block.style.backgroundImage = "linear-gradient(180deg, rgba(23,104,229,.35) 0%, rgba(23,104,229,.88) 38%, #1768E5 62%), url('" + plaza + "')";
  const found = document.createElement('div');
  found.className = 'squad-found sq-scope';
  found.style.setProperty('--sq-c', c.color);
  found.style.setProperty('--sq-c-ink', c.colorInk);
  found.innerHTML = `<div class="squad-found-head"><span class="sq-badge sq-badge--gold">開發夥伴配對</span><h2>找到你的開發夥伴！</h2></div>
    <div class="squad-found-card">
      <div class="squad-found-art"><div class="sq-burst" aria-hidden="true"></div>${squadArtHTML(c.id, { alt: `${c.name}（${c.role}）` })}</div>
      <div class="squad-found-info">
        <b class="squad-found-name">${squadEsc(c.name)}<small>${squadEsc(c.en)}</small></b>
        <span class="squad-found-role">${squadEsc(c.role)}</span>
        <p>${squadEsc(c.trait)}</p>
        <small class="squad-found-route">對應開發路線：${squadEsc(devName)}</small>
      </div>
    </div>
    <div class="sq-bubble sq-bubble--up squad-found-say"><span class="sq-bubble-name">${squadEsc(c.name)}</span>${squadEsc(squadLine(c.id, 'result'))}<span class="sq-bubble-note">台詞暫定</span></div>`;
  const title = block.querySelector('.v4-awaken-title');
  if (title) title.replaceWith(found); else block.prepend(found);
}

/* ---------- 3. 首頁 Dashboard ---------- */
let squadSayIndex = 0;
function squadBuildDash() {
  const lobby = document.getElementById('tab-lobby');
  if (!lobby || document.getElementById('squad-dash')) return;
  document.getElementById('app-shell')?.classList.add('squad-home-on');
  const dash = document.createElement('div');
  dash.id = 'squad-dash';
  dash.className = 'sq-scope';
  dash.innerHTML = `
    <section class="sq-panel squad-status" aria-label="成長狀態">
      <div class="squad-status-top">
        <div class="squad-lv"><small>Lv.</small><b id="squad-lv">1</b></div>
        <div class="squad-status-main">
          <div class="squad-hello"><b id="squad-name">新星</b><span class="squad-guild">${squadEsc(SQUAD_WORLD.guild)}</span></div>
          <div class="sq-bar" role="progressbar" aria-label="EXP" aria-valuemin="0" aria-valuemax="60" id="squad-exp-bar"><i id="squad-exp-fill" style="width:0%"></i></div>
          <small class="squad-exp-text" id="squad-exp-text">EXP 0 / 60</small>
        </div>
      </div>
      <div class="squad-routes">
        <span class="squad-route"><small>開發</small><b id="squad-dev-route">—</b></span>
        <span class="squad-route"><small>銷售</small><b id="squad-sal-route">—</b></span>
      </div>
    </section>

    <section class="sq-panel squad-buddy" id="squad-buddy" aria-label="今日陪伴角色">
      <div class="squad-buddy-art" id="squad-buddy-art"></div>
      <div class="squad-buddy-main">
        <div class="squad-buddy-tag"><span class="sq-badge sq-badge--blue">今日陪伴</span><b id="squad-buddy-name"></b><small id="squad-buddy-role"></small></div>
        <button type="button" class="sq-bubble squad-buddy-say" id="squad-buddy-say" aria-live="polite" title="換一句"></button>
      </div>
    </section>

    <section class="squad-next" id="squad-next" aria-label="下一步行動">
      <div class="sq-panel-title squad-next-title"><b>下一步行動</b></div>
    </section>

    <section class="sq-panel squad-alerts" aria-label="情境提醒">
      <div class="sq-panel-title"><b>情境提醒</b></div>
      <div id="squad-alert-list"></div>
    </section>

    <section class="sq-panel squad-today" aria-label="今日任務">
      <div class="sq-panel-title"><b>今日任務</b><small id="squad-today-count"></small></div>
      <div id="squad-task-list"></div>
    </section>


    <section class="sq-panel squad-party" aria-label="我的夥伴隊伍">
      <div class="sq-panel-title"><b>我的收藏夥伴</b><button type="button" class="squad-link" onclick="switchTab('tab-showcase')">編隊 ›</button></div>
      <div class="squad-party-row" id="squad-party-row"></div>
    </section>`;
  lobby.appendChild(dash);
  // 既有「出發冒險／全部任務」整塊搬進「下一步行動」（節點與 id 不變，v4RenderLobby 照常更新）
  const floor = lobby.querySelector('.v4-lobby-floor');
  if (floor) document.getElementById('squad-next').appendChild(floor);
  document.getElementById('squad-buddy-say').addEventListener('click', () => { squadSayIndex++; squadRenderBuddyLine(); });
}

function squadBuddy() { return squadForDevCode(squadSafe(() => v4DevCode(), 'A')); }

function squadLines() {
  const c = squadBuddy();
  if (!c) return [];
  const p = squadSafe(() => v4Player(), { name: '新星' });
  const quest = squadSafe(() => v4CurrentMainQuest(), { current: null });
  const target = squadSafe(() => v4TargetBuilding(), null);
  const pending = squadSafe(() => v4ManagerPending(), 0);
  const vars = { name: p.name, quest: quest.current?.title || '', target: target?.name || '', count: pending };
  const lines = [];
  if (quest.current) lines.push(squadLine(c.id, 'quest', vars));
  if (target && quest.current) lines.push(squadLine(c.id, 'target', vars));
  if (pending > 0) lines.push(squadLine(c.id, 'manager', vars));
  if (!quest.current) lines.push(squadLine(c.id, 'done', vars));
  lines.push(squadLine(c.id, 'greet', vars, 0), squadLine(c.id, 'greet', vars, 1));
  return lines.filter(Boolean);
}
function squadRenderBuddyLine() {
  const say = document.getElementById('squad-buddy-say');
  const c = squadBuddy();
  if (!say || !c) return;
  const lines = squadLines();
  say.innerHTML = `${squadEsc(lines[squadSayIndex % lines.length] || '')}<span class="sq-bubble-note">點一下換一句・台詞暫定</span>`;
}

function squadRenderDash() {
  if (!document.getElementById('squad-dash')) return;
  const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== String(v)) el.textContent = v; };
  const p = squadSafe(() => v4Player(), { name: '新星', level: 1, exp: 0, expPct: 0 });
  set('squad-lv', p.level);
  set('squad-name', p.name);
  const inLevel = ((p.exp % 60) + 60) % 60;
  document.getElementById('squad-exp-fill').style.width = p.expPct + '%';
  document.getElementById('squad-exp-bar').setAttribute('aria-valuenow', String(inLevel));
  set('squad-exp-text', `EXP ${inLevel} / 60・再 ${60 - inLevel} 升 Lv.${p.level + 1}`);
  const dev = squadSafe(() => v4DevCode(), 'A');
  const sal = squadSafe(() => v4SalCode(), 'D');
  set('squad-dev-route', squadSafe(() => devStyleDefinitions[dev].name, '—'));
  set('squad-sal-route', squadSafe(() => salStyleDefinitions[sal].name, '—'));

  // 今日陪伴
  const c = squadBuddy();
  const buddy = document.getElementById('squad-buddy');
  buddy.hidden = !c;
  if (c) {
    buddy.style.setProperty('--sq-c', c.color);
    const art = document.getElementById('squad-buddy-art');
    if (art.dataset.id !== c.id) { art.dataset.id = c.id; art.innerHTML = squadArtHTML(c.id, { alt: `${c.name}（${c.role}）` }); }
    set('squad-buddy-name', c.name);
    set('squad-buddy-role', c.role);
    squadRenderBuddyLine();
  }

  // 情境提醒
  const pending = squadSafe(() => v4ManagerPending(), 0);
  const target = squadSafe(() => v4TargetBuilding(), null);
  const alerts = [];
  if (pending > 0) alerts.push({ icon: '📜', title: `公會長指派 ${pending} 件待完成`, sub: '到冒險日誌查看並回報', act: "switchTab('tab-tasks')" });
  if (target) alerts.push({ icon: '📍', title: `今日目標：${target.name}`, sub: '從冒險地圖出發', act: 'v4GoAdventure()' });
  alerts.push({ icon: '🎁', title: '本期限時召喚 UP 開放中', sub: '到夥伴頁召喚與編隊', act: "switchTab('tab-showcase')" });
  document.getElementById('squad-alert-list').innerHTML = alerts.map(a =>
    `<button type="button" class="sq-row" onclick="${a.act}"><span class="sq-row-icon" aria-hidden="true">${a.icon}</span><span class="sq-row-main"><b>${squadEsc(a.title)}</b><small>${squadEsc(a.sub)}</small></span><span class="sq-row-go" aria-hidden="true">›</span></button>`).join('');

  // 今日任務：目前路線未完成、已解鎖的任務（只讀，最多 3 筆）
  const routeKey = squadSafe(() => currentActiveRouteKey || 'dev', 'dev');
  const open = squadSafe(() => routeTasksData[routeKey].slots.filter(s => !s.isCompleted && !s.isHidden), []);
  set('squad-today-count', `${open.length} 項進行中`);
  document.getElementById('squad-task-list').innerHTML = open.length
    ? open.slice(0, 3).map(s => `<button type="button" class="sq-row" onclick="switchTab('tab-tasks')"><span class="sq-row-icon" aria-hidden="true">${String(s.tag || '').startsWith('主線') ? '⭐' : '🗒️'}</span><span class="sq-row-main"><b>${squadEsc(s.title)}</b><small>${squadEsc(s.tag || '')}${s.rewardExp ? `・EXP +${s.rewardExp}` : ''}${s.rewardCoins ? `・🪙 ${s.rewardCoins}` : ''}</small></span><span class="sq-row-go" aria-hidden="true">›</span></button>`).join('')
    : '<p class="squad-empty">今日任務都完成了！</p>';

  // 收藏夥伴（既有 IP，不由開發夥伴取代）
  const mates = squadSafe(() => v4LobbyPartners(), []);
  const row = document.getElementById('squad-party-row');
  const key = mates.map(m => m.id + ':' + squadSafe(() => getEquippedFigurineStars(m.id), 1)).join(',');
  if (row.dataset.key !== key) {
    row.dataset.key = key;
    row.innerHTML = mates.length
      ? mates.map(m => `<button type="button" class="squad-party-mate" onclick="switchTab('tab-showcase')" aria-label="夥伴 ${squadEsc(m.name)}">${squadSafe(() => v4FigArtHTML(m.id, { alt: '' }), '')}<small>${squadEsc(m.name)}</small></button>`).join('')
      : '<p class="squad-empty">到夥伴頁召喚第一位夥伴吧！</p>';
  }
}

/* ---------- 包裝既有畫面函式 ---------- */
(function squadInit() {
  if (typeof v4RenderAwaken === 'function') {
    const original = v4RenderAwaken;
    v4RenderAwaken = function (...args) { const r = original.apply(this, args); squadSafe(squadRenderFound); return r; };
  }
  squadBuildDash();
  if (typeof v4RenderLobby === 'function') {
    const original = v4RenderLobby;
    v4RenderLobby = function (...args) { const r = original.apply(this, args); squadSafe(squadRenderDash); return r; };
  }
  // 等級／EXP／金幣變動時（既有程式只刷新 HUD），主城開著就同步更新 Dashboard
  if (typeof v4RenderHud === 'function') {
    const original = v4RenderHud;
    v4RenderHud = function (...args) {
      const r = original.apply(this, args);
      if (!document.getElementById('tab-lobby')?.classList.contains('hidden')) squadSafe(squadRenderDash);
      return r;
    };
  }
  squadShowSplash();
  window.addEventListener('DOMContentLoaded', () => {
    squadSafe(squadRenderFound);
    if (!document.getElementById('tab-lobby')?.classList.contains('hidden')) squadSafe(squadRenderDash);
  });
})();
