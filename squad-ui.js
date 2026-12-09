/* =========================================================
   Character-driven UI V1.0：三個核心畫面
   1. APP 開場封面、示範登入與載入
   2. 開發與銷售夥伴的推薦結果、銷售路線選單
   3. 主城：角色、功能捷徑、主線與冒險入口
   - 沿用 V4 的包裝方式：只「讀」既有資料、包裝既有畫面函式，原本行為照常執行。
   - 不改測評計分、推薦結果、任務、EXP、遊戲幣、收藏、銷售雙軌與任何既有存檔。
   - 每次開啟頁面都驗證示範帳密；可選擇記住自動帶入偏好。
   - 回滾：index.html 移除本檔與 squad-*.js／*.css 引用即可回到原畫面。
   ========================================================= */
const SQUAD_REMEMBER_KEY = 'squad-remember-demo-v1';
const SQUAD_DEMO_ACCOUNT = { username: 'demo', password: 'Sinyi1234' };
const squadReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const squadEsc = text => String(text ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
function squadSafe(fn, fallback) { try { const v = fn(); return v === undefined || v === null ? fallback : v; } catch { return fallback; } }

/* ---------- 1. 開場封面 ---------- */
function squadShowSplash() {
  const shell = document.getElementById('app-shell');
  if (!shell || document.getElementById('squad-splash')) return;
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
  const enter = completed => {
    dialog.close();
    blocked.forEach(child => { child.inert = false; });
    el.inert = true;
    if (completed) {
      document.getElementById('screen-quiz-flow').classList.add('hidden');
      switchTab('tab-lobby');
      document.getElementById('squad-city-title')?.focus({ preventScroll: true });
    } else {
      formalQuizOpen();
    }
    if (squadReduced()) { el.remove(); return; }
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 260);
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
    const status = loading.querySelector('.squad-loading-status');
    dialog.querySelector('h2').textContent = isQuizCompleted ? '準備返回主城' : '準備進入試煉';
    status.textContent = isQuizCompleted ? '正在載入主城…' : '正在載入適性測驗…';
    loading.querySelector('progress').setAttribute('aria-label', isQuizCompleted ? '主城載入進度' : '適性測驗載入進度');
    status.focus();
    squadShowLoading(loading, () => {
      if (isQuizCompleted) { enter(true); return; }
      loading.hidden = true;
      dialog.querySelector('h2').textContent = '適性測驗說明';
      intro.hidden = false;
      startTest.focus();
    });
  });
  startTest.addEventListener('click', () => enter(false));
  el.addEventListener('keydown', event => {
    if (event.key === 'Tab' && !dialog.open) {
      event.preventDefault();
      start.focus({ preventScroll: true });
    }
  });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

function squadShowLoading(loading, onDone) {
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

const squadSalesSilhouettes = new Map();
async function squadPrepareSalesSilhouette(code) {
  const source = await squadLoadSalesArtwork();
  const art = document.createElement('canvas');
  art.width = 535;
  art.height = 802;
  const { width, height } = art;
  const ctx = art.getContext('2d', { willReadFrequently: true });
  const left = { A: 0, B: 492, C: 980, D: 1426 }[code];
  ctx.drawImage(source, left, 0, width, height, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  const marks = new Uint32Array(width * height);
  const queue = new Uint32Array(marks.length);
  let region = 0;
  let mainRegion = 0;
  let mainSize = 0;
  let size = 0;
  function visit(pixel) {
    if (marks[pixel] || !pixels.data[pixel * 4 + 3]) return;
    marks[pixel] = region;
    queue[size++] = pixel;
  }
  // 裁幅邊緣偶爾會帶到隔壁角色的道具，保留此裁幅最大的連續角色輪廓。
  for (let start = 0; start < marks.length; start++) {
    if (marks[start] || !pixels.data[start * 4 + 3]) continue;
    region++;
    size = 0;
    visit(start);
    for (let i = 0; i < size; i++) {
      const pixel = queue[i];
      const x = pixel % width;
      if (x > 0) visit(pixel - 1);
      if (x < width - 1) visit(pixel + 1);
      if (pixel >= width) visit(pixel - width);
      if (pixel < width * (height - 1)) visit(pixel + width);
    }
    if (size > mainSize) {
      mainSize = size;
      mainRegion = region;
    }
  }
  for (let pixel = 0; pixel < marks.length; pixel++) {
    if (marks[pixel] !== mainRegion) pixels.data[pixel * 4 + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
  return art;
}

async function squadPaintSalesCharacter(canvas, code) {
  canvas.dataset.paintCode = code;
  try {
    if (!squadSalesSilhouettes.has(code)) squadSalesSilhouettes.set(code, squadPrepareSalesSilhouette(code));
    const art = await squadSalesSilhouettes.get(code);
    if (!canvas.isConnected || canvas.dataset.paintCode !== code) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(art, 0, 0, canvas.width, canvas.height);
    canvas.dataset.ready = 'true';
  } catch {
    if (canvas.dataset.paintCode === code) canvas.classList.add('is-fallback');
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

/* ---------- 3. 主城 ---------- */
function squadBuildDash() {
  const lobby = document.getElementById('tab-lobby');
  if (!lobby || document.getElementById('squad-dash')) return;
  document.getElementById('app-shell')?.classList.add('squad-home-on');

  const dash = document.createElement('div');
  dash.id = 'squad-dash';
  dash.className = 'sq-scope';
  dash.innerHTML = `
    <header class="squad-city-intro">
      <!-- 12/8 PO：主城不顯示「尋路者公會／萬境城」招牌；標題只給螢幕報讀與焦點用 -->
      <h1 id="squad-city-title" class="squad-city-sr" tabindex="-1">主城</h1>
      <!-- 12/8 PO：通知太小不顯眼 → 主城上方放「公會告示板」，一直顯示（取代右上鈴鐺），點了開通知中心 -->
      <button type="button" class="squad-notice-board" id="squad-notice-board">
        <span class="squad-notice-pin" aria-hidden="true"></span>
        <span class="squad-notice-kicker">公會告示板 <b id="squad-notice-count"></b></span>
        <span class="squad-notice-line"><span id="squad-notice-icon" aria-hidden="true"></span><strong id="squad-notice-title"></strong></span>
        <span class="squad-notice-more" id="squad-notice-more"></span>
      </button>
      <button type="button" class="squad-city-draw" data-city-action="summon">
        <span class="squad-city-draw-art" aria-hidden="true">
          <img src="${squadEsc(v4FigArt('tony_ninja'))}" alt="" decoding="async">
          <img src="${squadEsc(v4FigArt('tony_detective'))}" alt="" decoding="async">
        </span>
        <strong>抽 IP <span aria-hidden="true">›</span></strong>
      </button>
    </header>
    <div class="squad-city-stage">
      <div class="squad-city-shortcuts">
        <button type="button" class="squad-city-shortcut" data-city-action="profile">
          <span class="squad-city-symbol is-profile" aria-hidden="true"></span><b>能力值</b>
        </button>
        <button type="button" class="squad-city-shortcut" data-city-action="adventure">
          <span class="squad-city-symbol is-map" aria-hidden="true"></span><b>地圖</b>
        </button>
      </div>
      <div class="squad-city-duo" aria-label="你的雙路線夥伴">
        <button type="button" class="squad-city-hero is-dev" data-city-action="hero" aria-haspopup="dialog" aria-label="查看開發夥伴">
          <span class="squad-city-figure"><img id="squad-city-art" alt="" decoding="async"></span>
          <span class="squad-city-name" id="squad-city-name"></span>
        </button>
        <button type="button" class="squad-city-hero is-sal" data-city-action="sales" aria-haspopup="dialog" aria-label="查看銷售夥伴">
          <span class="squad-city-figure"><canvas id="squad-city-sales-art" class="squad-duo-sales" width="535" height="802" aria-hidden="true"></canvas></span>
          <span class="squad-city-name" id="squad-city-sales-name"></span>
        </button>
      </div>
      <div class="squad-city-shortcuts">
        <button type="button" class="squad-city-shortcut" data-city-action="school">
          <span class="squad-city-symbol is-trial" aria-hidden="true"></span><b>小學堂</b>
        </button>
        <button type="button" class="squad-city-shortcut" data-city-action="roleplay">
          <span class="squad-city-symbol is-roleplay" aria-hidden="true"></span><b>AI 對練</b>
        </button>
      </div>
    </div>
    <button type="button" class="squad-entry-button squad-city-quest" data-city-action="quests">
      <span class="squad-city-quest-icon squad-city-symbol is-quest" aria-hidden="true"></span>
      <span class="squad-city-quest-text">
        <span class="squad-city-quest-heading">任務 <span class="squad-city-badge" id="squad-city-assigned" hidden></span></span>
        <span id="squad-city-quest-title"></span>
      </span>
      <small class="squad-city-quest-progress">主線 <span id="squad-city-quest-count"></span></small>
      <span class="squad-city-quest-arrow" aria-hidden="true">›</span>
    </button>
    <dialog class="squad-login squad-city-dialog" aria-labelledby="squad-city-dialog-title">
      <header class="squad-login-header">
        <h2 id="squad-city-dialog-title"></h2>
        <button type="button" class="squad-login-close" aria-label="關閉">×</button>
      </header>
      <div class="squad-city-dialog-body"></div>
    </dialog>`;
  lobby.appendChild(dash);
  dash.querySelector('#squad-notice-board').addEventListener('click', () => { if (typeof v4OpenNotify === 'function') v4OpenNotify(); });
  squadRenderNoticeBoard();

  const dialog = dash.querySelector('dialog');
  const showDetails = (title, content) => {
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.squad-city-dialog-body').innerHTML = content;
    dialog.showModal();
  };
  const openAcademy = subtab => {
    switchAcademySubtab(subtab);
    switchTab('tab-academy');
  };
  const actions = {
    quests: () => {
      // 12/8：有店長指派待辦時，進冒險日誌直接開「店長指派」分頁，否則開「系統任務」
      const pane = dash.querySelector('.squad-city-quest').classList.contains('is-assigned') ? 'assigned' : 'system';
      if (typeof v4JournalOpen === 'function') v4JournalOpen(pane); else switchTab('tab-tasks');
    },
    profile: () => switchTab('tab-handbook'),
    // 12/7 PO 決議：抽 IP 第一階段不做，入口保留但顯示即將開放
    summon: () => switchTab('tab-showcase'),
    school: () => openAcademy('school'),
    roleplay: () => openAcademy('roleplay'),
    adventure: () => v4GoAdventure(),
    hero: () => {
      const buddy = squadForDevCode(v4DevCode());
      if (!buddy) return;
      const line = squadLine(buddy.id, 'greet', { name: v4Player().name }, 0);
      showDetails(buddy.name, `<div class="squad-duo-bio">
        <p class="squad-duo-bio-role">開發 · ${squadEsc(buddy.role)}</p>
        <p>${squadEsc(buddy.trait)}</p><blockquote>「${squadEsc(line)}」</blockquote>
      </div>`);
    },
    sales: () => {
      const code = v4SalCode();
      const buddy = squadForSalCode(code);
      if (!buddy) return;
      showDetails(buddy.name, `<div class="squad-duo-bio">
        <p class="squad-duo-bio-role">銷售 · ${squadEsc(salStyleDefinitions[code].name)}</p>
        <p>${squadEsc(buddy.guidance)}</p><blockquote>「${squadEsc(buddy.quote)}」</blockquote>
      </div>`);
    }
  };
  dialog.querySelector('.squad-login-close').onclick = () => dialog.close();
  dash.querySelectorAll('[data-city-action]').forEach(button => {
    button.onclick = actions[button.dataset.cityAction];
  });
}

// 公會告示板：顯示最重要的一則未讀通知。任務列已經會顯示店長指派，所以審核結果、退回、獎勵優先
const SQUAD_NOTICE_ORDER = ['returned', 'closed', 'approved', 'report', 'assigned', 'remind'];
function squadRenderNoticeBoard() {
  const board = document.getElementById('squad-notice-board');
  if (!board) return;
  const items = squadSafe(() => v4NotifyLoad()?.items || [], []) || [];
  const unread = items.filter(i => !i.read);
  const icon = type => (typeof V4_NOTIFY_ICON !== 'undefined' && V4_NOTIFY_ICON[type]) || '🔔';
  board.classList.toggle('is-quiet', !unread.length);
  if (!unread.length) { // 沒有未讀：告示板留著，顯示最近一則已讀通知（灰階），沒有通知時顯示沒有新消息
    const last = items[items.length - 1];
    board.dataset.type = '';
    board.querySelector('#squad-notice-icon').textContent = last ? icon(last.type) : '📌';
    board.querySelector('#squad-notice-title').textContent = last ? last.title : '目前沒有新消息';
    board.querySelector('#squad-notice-count').textContent = '';
    board.querySelector('#squad-notice-more').textContent = items.length ? '沒有新消息・點我看全部通知 ›' : '有新消息會貼在這裡';
    board.setAttribute('aria-label', '公會告示板，沒有新消息');
    return;
  }
  const rank = i => { const r = SQUAD_NOTICE_ORDER.indexOf(i.type); return r < 0 ? 99 : r; };
  const top = unread.slice().sort((a, b) => rank(a) - rank(b) || (a.at < b.at ? 1 : -1))[0];
  board.dataset.type = top.type;
  board.querySelector('#squad-notice-icon').textContent = icon(top.type);
  board.querySelector('#squad-notice-title').textContent = top.title;
  board.querySelector('#squad-notice-count').textContent = unread.length > 1 ? `${unread.length} 則新消息` : '新消息';
  board.querySelector('#squad-notice-more').textContent = unread.length > 1 ? `還有 ${unread.length - 1} 則・點我看全部 ›` : '點我查看 ›';
  board.setAttribute('aria-label', `公會告示板，${unread.length} 則未讀：${top.title}`);
}

// 目前業務還沒做的店長指派（進行中），期限近的在前、沒期限的排最後
function squadAssignedTodo() {
  return squadSafe(() => {
    const state = typeof managerTaskState !== 'undefined' ? managerTaskState
      : JSON.parse(localStorage.getItem('sinyi-formal-manager-tasks-v1') || 'null');
    if (!state || !Array.isArray(state.tasks)) return [];
    return state.tasks
      .filter(t => t.member === (state.active || 'self') && (t.status === 'todo' || (t.status === 'done' && !t.rewarded)))
      .sort((a, b) => ((b.status === 'done') - (a.status === 'done')) || ((a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : 0));
  }) || [];
}

function squadRenderDash() {
  const dash = document.getElementById('squad-dash');
  if (!dash) return;
  const buddy = squadForDevCode(v4DevCode());
  const art = dash.querySelector('#squad-city-art');
  if (buddy && art.dataset.character !== buddy.id) {
    art.dataset.character = buddy.id;
    art.src = squadAsset(buddy.id).src;
    dash.style.setProperty('--city-portrait', `url("${art.src}")`);
    dash.querySelector('#squad-city-name').textContent = buddy.name;
    dash.querySelector('.squad-city-hero.is-dev').setAttribute('aria-label', `查看${buddy.name}的角色介紹`);
  }
  const salesCode = v4SalCode();
  const sales = squadForSalCode(salesCode);
  const salesArt = dash.querySelector('#squad-city-sales-art');
  if (sales && salesArt.dataset.paintCode !== salesCode) {
    salesArt.className = `squad-duo-sales is-${salesCode.toLowerCase()}`;
    dash.querySelector('#squad-city-sales-name').textContent = sales.name;
    dash.querySelector('.squad-city-hero.is-sal').setAttribute('aria-label', `查看${sales.name}的角色介紹`);
    squadPaintSalesCharacter(salesArt, salesCode);
  }

  const quest = v4CurrentMainQuest();
  const questBtn = dash.querySelector('.squad-city-quest');
  const progress = dash.querySelector('.squad-city-quest-progress');
  // 12/7 PO 決議（試做）：有店長指派且還沒做的任務時，主城任務列優先顯示它
  const assigned = squadAssignedTodo();
  if (assigned.length) {
    const next = assigned[0];
    questBtn.classList.add('is-assigned');
    dash.querySelector('#squad-city-quest-title').textContent = `店長指派｜${next.status === 'done' ? '可領取獎勵：' : ''}${next.title}`;
    progress.textContent = next.status === 'done' ? '可領獎' : next.due ? `期限 ${next.due.slice(5).replace('-', '/')}` : '店長指派';
  } else {
    questBtn.classList.remove('is-assigned');
    // 12/8：任務頁改成進行中任務清單，主城也改顯示「進行中 N」＋排第一的任務
    const items = typeof v4QuestItems === 'function' ? squadSafe(() => v4QuestItems()) || [] : [];
    if (items.length) {
      dash.querySelector('#squad-city-quest-title').textContent = (items[0].status === 'approved' ? '可領取獎勵：' : '') + items[0].slot.title;
      progress.innerHTML = `進行中 <span id="squad-city-quest-count">${items.length}</span>`;
    } else {
      dash.querySelector('#squad-city-quest-title').textContent = quest.current?.title || '目前沒有進行中的任務';
      progress.innerHTML = `主線 <span id="squad-city-quest-count">${quest.done} / ${quest.total}</span>`;
    }
  }
  const badge = dash.querySelector('#squad-city-assigned');
  const pending = assigned.length;
  badge.textContent = pending > 9 ? '9+' : pending;
  badge.setAttribute('aria-label', `${pending} 件店長指派任務待完成`);
  badge.hidden = pending <= 0;
}


/* ---------- 包裝既有畫面函式 ---------- */
(function squadInit() {
  if (typeof v4RenderAwaken === 'function') {
    const original = v4RenderAwaken;
    v4RenderAwaken = function (...args) { const r = original.apply(this, args); squadSafe(squadRenderFound); return r; };
  }
  squadBuildDash();
  document.getElementById('squad-back-home').onclick = () => {
    switchTab('tab-lobby');
    document.getElementById('squad-city-title')?.focus({ preventScroll: true });
  };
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
