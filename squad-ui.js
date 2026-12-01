/* =========================================================
   Character-driven UI V1.0：三個核心畫面
   1. APP 開場封面、示範登入與載入
   2. 開發與銷售夥伴的推薦結果、銷售路線選單
   3. 首頁 Dashboard（主城）：成長狀態／今日陪伴／情境提醒／今日任務／下一步行動
   - 沿用 V4 的包裝方式：只「讀」既有資料、包裝既有畫面函式，原本行為照常執行。
   - 不改測評計分、推薦結果、任務、EXP、遊戲幣、收藏、銷售雙軌與任何既有存檔。
   - sessionStorage 記住本次分頁是否完成示範登入。
     不使用 sinyi- 前綴，示範新人切換不會打包它。
   - 回滾：index.html 移除本檔與 squad-*.js／*.css 引用即可回到原畫面。
   ========================================================= */
const SQUAD_SPLASH_KEY = 'squad-demo-login-v1';
const SQUAD_REMEMBER_KEY = 'squad-remember-demo-v1';
const SQUAD_DEMO_ACCOUNT = { username: 'demo', password: 'Sinyi1234' };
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
  const el = document.createElement('div');
  el.id = 'squad-splash';
  el.className = 'sq-scope';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'squad-splash-title');
  el.innerHTML = `<h1 id="squad-splash-title" class="squad-splash-cover">
      <img src="${squadEsc(squadAsset('cover').src)}" alt="${squadEsc(SQUAD_WORLD.appName)}" width="450" height="800" fetchpriority="high">
    </h1>
    <div class="squad-splash-action">
      <button type="button" class="squad-entry-button squad-splash-go" aria-haspopup="dialog">
        <span class="squad-entry-mark" aria-hidden="true"></span><span>開始冒險</span>
      </button>
    </div>
    <dialog class="squad-login" aria-labelledby="squad-login-title">
      <header class="squad-login-header">
        <h2 id="squad-login-title">冒險者登入</h2>
        <button type="button" class="squad-login-close" aria-label="關閉登入">×</button>
      </header>
      <form class="squad-login-form">
        <label>帳號<input name="username" autocomplete="off" autocapitalize="none" spellcheck="false" required autofocus></label>
        <div class="squad-password-field">
          <label for="squad-demo-password">密碼</label>
          <div class="squad-password-control">
            <input id="squad-demo-password" name="password" type="password" autocomplete="off" aria-describedby="squad-login-error" required>
            <button type="button" class="squad-password-toggle" aria-label="顯示密碼" aria-controls="squad-demo-password" aria-pressed="false">
              <span class="squad-password-eye" aria-hidden="true"></span>
            </button>
          </div>
        </div>
        <label class="squad-login-remember"><input type="checkbox" name="remember">記住帳號和密碼</label>
        <p id="squad-login-error" class="squad-login-error" role="alert"></p>
        <button type="submit" class="squad-entry-button squad-login-submit">登入</button>
        <dl class="squad-login-demo">
          <div><dt>測試帳號</dt><dd>${squadEsc(SQUAD_DEMO_ACCOUNT.username)}</dd></div>
          <div><dt>測試密碼</dt><dd>${squadEsc(SQUAD_DEMO_ACCOUNT.password)}</dd></div>
        </dl>
      </form>
      <section class="squad-login-loading" hidden>
        <p class="squad-loading-status" role="status" tabindex="-1">正在載入適性測驗…</p>
        <div class="squad-loading-caption"><span>Loading</span><span class="squad-loading-percent" aria-hidden="true">0%</span></div>
        <progress class="squad-loading-bar" max="100" value="0" aria-label="適性測驗載入進度"></progress>
      </section>
      <section class="squad-quiz-intro" hidden>
        <p>接下來有 <strong>${officialQuestions.length} 題</strong>工作情境。你的答案會用來推薦適合你的<strong>開發路線（找屋主）</strong>與<strong>銷售路線（找買方）</strong>，並配對陪你起步的夥伴。</p>
        <p>依照直覺選出你會採取的做法。有些題目會請你排出前兩名，有些可以複選。沒有標準答案。</p>
        <button type="button" class="squad-entry-button squad-login-submit">開始測驗</button>
      </section>
    </dialog>`;
  const blocked = Array.from(shell.children).filter(child => !child.inert);
  blocked.forEach(child => { child.inert = true; });
  shell.appendChild(el);
  const start = el.querySelector('.squad-splash-go');
  const dialog = el.querySelector('.squad-login');
  const form = dialog.querySelector('form');
  const { username, password, remember } = form.elements;
  const error = dialog.querySelector('.squad-login-error');
  const dismiss = dialog.querySelector('.squad-login-close');
  const loading = dialog.querySelector('.squad-login-loading');
  const intro = dialog.querySelector('.squad-quiz-intro');
  const startTest = intro.querySelector('button');
  const togglePassword = dialog.querySelector('.squad-password-toggle');
  const setPasswordVisible = visible => {
    password.type = visible ? 'text' : 'password';
    togglePassword.setAttribute('aria-pressed', String(visible));
    togglePassword.setAttribute('aria-label', visible ? '隱藏密碼' : '顯示密碼');
  };
  const clearError = () => {
    error.textContent = '';
    password.removeAttribute('aria-invalid');
  };

  start.addEventListener('click', () => {
    form.reset();
    setPasswordVisible(false);
    clearError();
    remember.checked = squadSafe(() => localStorage.getItem(SQUAD_REMEMBER_KEY) === '1', false);
    if (remember.checked) {
      username.value = SQUAD_DEMO_ACCOUNT.username;
      password.value = SQUAD_DEMO_ACCOUNT.password;
    }
    dialog.showModal();
    username.focus();
  });
  togglePassword.addEventListener('click', () => setPasswordVisible(password.type === 'password'));
  dismiss.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => { if (form.hidden) event.preventDefault(); });
  dialog.addEventListener('close', () => { if (!form.hidden) start.focus({ preventScroll: true }); });
  form.addEventListener('input', clearError);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.hidden) return;
    if (username.value.trim() !== SQUAD_DEMO_ACCOUNT.username || password.value !== SQUAD_DEMO_ACCOUNT.password) {
      error.textContent = '帳號或密碼有誤，請使用下方的測試帳密。';
      password.setAttribute('aria-invalid', 'true');
      password.focus();
      return;
    }

    // 固定示範帳號只需記錄偏好；輸入值不寫入瀏覽器儲存。
    squadSafe(() => remember.checked
      ? localStorage.setItem(SQUAD_REMEMBER_KEY, '1')
      : localStorage.removeItem(SQUAD_REMEMBER_KEY));
    form.reset();
    form.hidden = true;
    dismiss.hidden = true;
    loading.hidden = false;
    dialog.querySelector('h2').textContent = '準備進入試煉';
    loading.querySelector('.squad-loading-status').focus();
    squadLoadAptitude(loading, () => {
      loading.hidden = true;
      dialog.querySelector('h2').textContent = '適性測驗說明';
      intro.hidden = false;
      startTest.focus();
    });
  });
  startTest.addEventListener('click', () => {
    try { sessionStorage.setItem(SQUAD_SPLASH_KEY, '1'); } catch { /* 此分頁仍可繼續 */ }
    dialog.close();
    blocked.forEach(child => { child.inert = false; });
    el.inert = true;
    formalQuizOpen();
    if (squadReduced()) { el.remove(); return; }
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 260);
  });
  el.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !dialog.open) {
      event.preventDefault();
      start.focus({ preventScroll: true });
    }
  });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

function squadLoadAptitude(loading, onDone) {
  const progress = loading.querySelector('progress');
  const caption = loading.querySelector('.squad-loading-percent');
  const started = performance.now();
  const duration = 1900;
  function update(now) {
    const percent = Math.min(100, Math.floor((now - started) * 100 / duration));
    if (progress.value !== percent) {
      progress.value = percent;
      caption.textContent = `${percent}%`;
    }
    if (percent < 100) requestAnimationFrame(update);
    else setTimeout(onDone, 180);
  }
  requestAnimationFrame(update);
}

/* ---------- 2. 測評推薦結果 ---------- */
let squadSalesArtwork;
function squadLoadSalesArtwork() {
  if (!squadSalesArtwork) {
    squadSalesArtwork = (async () => {
      const image = new Image();
      image.src = squadAsset('salesLineup').src;
      await image.decode();
      const canvas = document.createElement('canvas');
      const { width, height } = image;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, width, height);
      const data = pixels.data;
      const queue = new Uint32Array(width * height);
      let count = 0;
      // 只清除和圖邊相連的淺色底，角色輪廓內的眼白及服裝維持不透明。
      function clearBackground(pixel) {
        const offset = pixel * 4;
        const min = Math.min(data[offset], data[offset + 1], data[offset + 2]);
        const max = Math.max(data[offset], data[offset + 1], data[offset + 2]);
        if (!data[offset + 3] || min < 225 || max - min > 22) return;
        data[offset + 3] = 0;
        queue[count++] = pixel;
      }
      for (let x = 0; x < width; x++) {
        clearBackground(x);
        clearBackground((height - 1) * width + x);
      }
      for (let y = 0; y < height; y++) {
        clearBackground(y * width);
        clearBackground(y * width + width - 1);
      }
      // 阿拓兩腳之間的白底被輪廓包住，從該處把底色一起清除。
      clearBackground(700 * width + 735);
      for (let index = 0; index < count; index++) {
        const pixel = queue[index];
        const x = pixel % width;
        if (x > 0) clearBackground(pixel - 1);
        if (x < width - 1) clearBackground(pixel + 1);
        if (pixel >= width) clearBackground(pixel - width);
        if (pixel < width * (height - 1)) clearBackground(pixel + width);
      }
      ctx.putImageData(pixels, 0, 0);
      return canvas;
    })();
  }
  return squadSalesArtwork;
}

async function squadPaintSalesCharacter(canvas, code) {
  try {
    const image = await squadLoadSalesArtwork();
    if (!canvas.isConnected) return;
    const left = { A: 0, B: 492, C: 980, D: 1426 }[code];
    canvas.getContext('2d').drawImage(image, left, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    canvas.dataset.ready = 'true';
  } catch {
    canvas.classList.add('is-fallback');
  }
}

function squadRenderFound() {
  const block = document.getElementById('v4-awaken');
  const devCode = currentSelectedDevCode === 'E' ? 'D' : currentSelectedDevCode;
  const salCode = currentSelectedSalCode;
  const dev = squadForDevCode(devCode);
  const sal = squadForSalCode(salCode);
  if (!block || !dev || !sal) return;

  const pair = {
    dev: { ...dev, lane: '開發', route: devStyleDefinitions[devCode], quote: squadLine(dev.id, 'result'),
      art: `<img src="${squadEsc(squadAsset(dev.id).src)}" alt="">` },
    sal: { ...sal, lane: '銷售', route: salStyleDefinitions[salCode],
      art: `<canvas class="squad-duo-sales is-${salCode.toLowerCase()}" width="535" height="802" aria-hidden="true"></canvas>` }
  };
  block.innerHTML = `<section class="squad-duo sq-scope" aria-labelledby="squad-duo-title">
    <header class="squad-duo-heading"><h2 id="squad-duo-title" tabindex="-1">你的雙路線夥伴</h2><p>點擊角色查看介紹</p></header>
    <div class="squad-duo-stage">
      ${Object.entries(pair).map(([key, character]) => `<button type="button" class="squad-duo-character is-${key}" data-profile="${key}" aria-haspopup="dialog" aria-label="查看${squadEsc(character.name)}的角色介紹">
        <span class="squad-duo-art">${character.art}</span>
        <span class="squad-duo-caption" style="--duo-accent:${character.color}">
          <small>${character.lane}</small><strong>${squadEsc(character.name)}</strong><span>${squadEsc(character.route.name)}</span>
        </span>
      </button>`).join('')}
    </div>
    <div class="squad-duo-actions">
      <button type="button" class="sq-btn" data-route="dev">更換開發夥伴</button>
      <button type="button" class="sq-btn" data-route="sal">更換銷售夥伴</button>
    </div>
    <button type="button" class="v4-back-to-quiz" onclick="v4BackToQuestions()">返回上一題</button>
  </section>
  <dialog class="squad-login squad-duo-profile" aria-labelledby="squad-duo-profile-title">
    <header class="squad-login-header">
      <h2 id="squad-duo-profile-title"></h2>
      <button type="button" class="squad-login-close" aria-label="關閉角色介紹">×</button>
    </header>
    <div class="squad-duo-bio"></div>
  </dialog>`;
  squadPaintSalesCharacter(block.querySelector('.squad-duo-sales'), salCode);
  const profile = block.querySelector('.squad-duo-profile');
  profile.querySelector('button').onclick = () => profile.close();
  block.querySelectorAll('[data-profile]').forEach(button => {
    button.onclick = () => {
      const character = pair[button.dataset.profile];
      profile.querySelector('h2').textContent = character.name;
      profile.querySelector('.squad-duo-bio').innerHTML = `
        <p class="squad-duo-bio-role">${character.lane} · ${squadEsc(character.route.name)}</p>
        <blockquote>「${squadEsc(character.quote)}」</blockquote>
        <p>${squadEsc(character.trait)}</p>
        <p>${squadEsc(character.guidance || character.route.desc)}</p>`;
      profile.showModal();
    };
  });
  block.querySelectorAll('[data-route]').forEach(button => {
    button.onclick = () => openChangeRouteModal(button.dataset.route);
  });
}

function squadSalesPortrait(character) {
  return `<span class="squad-sales-portrait" style="--sq-portrait-x:${character.portraitX};--sq-sales-color:${character.color}" aria-hidden="true"></span>`;
}

const SQUAD_ROUTE_PORTRAITS = {
  dev: { A: '7% 3%', B: '30% 16%', C: '76% 29%', D: '54% 54%', F: '97% 4%' },
  sal: { A: '8% 0%', B: '36% 6%', C: '65.5% 5%', D: '97% 10%' }
};
function squadRouteOptionContent(type, code, route, selected) {
  const character = type === 'dev' ? squadForDevCode(code) : squadForSalCode(code);
  const position = SQUAD_ROUTE_PORTRAITS[type][code];
  return `<span class="route-picker-portrait is-${type}" style="--route-portrait-position:${position};--route-color:${character.color}" aria-hidden="true"></span>
    <span class="route-picker-copy">
      <span class="route-picker-name"><strong>${squadEsc(character.name)}</strong>${selected ? '<span class="route-picker-selected">已選</span>' : ''}</span>
      <span class="route-picker-type">${squadEsc(route.name)}</span>
      <span class="route-picker-description">${squadEsc(character.guidance || route.desc)}</span>
    </span>`;
}

function squadSalesRoster() {
  const profiles = Object.entries(SQUAD_SALES_CHARACTERS).map(([code, character]) => `
    <li class="squad-sales-profile">
      ${squadSalesPortrait(character)}
      <div>
        <h3>${squadEsc(character.name)} <small>${squadEsc(salStyleDefinitions[code].name)}</small></h3>
        <p class="squad-sales-quote">「${squadEsc(character.quote)}」</p>
        <p>${squadEsc(character.trait)}</p>
        <p>${squadEsc(character.guidance)}</p>
      </div>
    </li>`).join('');
  return `<details class="sq-panel squad-sales-roster">
    <summary>銷售夥伴介紹</summary>
    <img class="squad-sales-lineup" src="${squadEsc(squadAsset('salesLineup').src)}" alt="由左至右：岑朵、阿拓、沐可、溫叔" width="1961" height="802" loading="lazy">
    <ul>${profiles}</ul>
  </details>`;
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

    ${squadSalesRoster()}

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
  const salesPartner = squadForSalCode(sal);
  const salesRoute = squadSafe(() => salStyleDefinitions[sal].name, '—');
  set('squad-sal-route', salesPartner ? `${salesPartner.name} · ${salesRoute}` : salesRoute);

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
