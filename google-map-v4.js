const v4GoogleMap = (() => {
  const storageKey = 'sinyi-google-maps-browser-key';
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const published = location.origin === 'https://jasonliu126.github.io' && location.pathname.startsWith('/sinyi-mentor-comic/');
  const showSettings = local && new URLSearchParams(location.search).get('mapSettings') === '1';
  let tab, canvas, settings;
  let frame, loadTimeout, selected, publishedConfig;

  function readKey() {
    try { return sessionStorage.getItem(storageKey) || ''; }
    catch { return ''; }
  }

  function showStatus(message) {
    if (settings) settings.querySelector('[role="status"]').textContent = message;
  }

  function closeMap() {
    clearTimeout(loadTimeout);
    frame?.remove();
    frame = null;
    tab.classList.remove('has-google-map', 'is-google-loading');
  }

  function showFailure(message) {
    closeMap();
    showStatus(message);
    if (settings) settings.open = true;
  }

  function build(mapTab, stage, card) {
    if (!local && !published) return;
    tab = mapTab;
    canvas = document.createElement('div');
    canvas.id = 'v4-google-map';
    canvas.className = 'v4-map-stage';
    canvas.setAttribute('aria-label', 'Google 地圖');
    const layers = document.createElement('div');
    layers.id = 'v4-map-layers';
    stage.before(layers);
    layers.append(stage, canvas);
    if (showSettings) buildSettings(card);

    window.addEventListener('message', event => {
      if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
      switch (event.data?.type) {
        case 'sinyi-map-ready':
          clearTimeout(loadTimeout);
          tab.classList.remove('is-google-loading');
          tab.classList.add('has-google-map');
          select(selected);
          showStatus('已連接 Google 地圖，可點選地標查看社區資料。');
          break;
        case 'sinyi-map-marker-click':
          v4SelectMarketCommunity(event.data.id, { reveal: true });
          break;
        case 'sinyi-map-auth-error':
          showFailure('Google 驗證未通過。請檢查金鑰、網站限制和帳單設定。');
          break;
        case 'sinyi-map-load-error':
          showFailure('無法顯示 Google 地圖，已切回示意地圖。');
          break;
      }
    });
  }

  function buildSettings(card) {
    settings = document.createElement('details');
    settings.id = 'v4-google-settings';
    settings.innerHTML = `<summary>Google 地圖設定</summary>
      <form><label for="v4-google-key">瀏覽器 API 金鑰</label>
      <input id="v4-google-key" type="password" autocomplete="off" spellcheck="false" required>
      <button type="submit">連接 Google 地圖</button></form>
      <button type="button" data-google-reset>切回示意地圖</button>
      <p role="status"></p>`;
    card.after(settings);
    settings.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const input = settings.querySelector('input');
      const key = input.value.trim();
      if (!key) return;
      try { sessionStorage.setItem(storageKey, key); }
      catch { showStatus('瀏覽器無法儲存設定，請允許此網站使用工作階段儲存。'); return; }
      input.value = '';
      connect(key);
    });
    settings.querySelector('[data-google-reset]').addEventListener('click', () => {
      try { sessionStorage.removeItem(storageKey); } catch { /* unavailable */ }
      closeMap();
      showStatus('已切回示意地圖。');
    });
  }

  function readPublishedKey() {
    return fetch('./google-maps-config.json', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(config => typeof config?.browserKey === 'string' ? config.browserKey.trim() : '')
      .catch(() => '');
  }

  async function load() {
    if (!canvas || frame || tab.classList.contains('hidden')) return;
    if (published) publishedConfig ??= readPublishedKey();
    const key = local ? readKey() : await publishedConfig;
    if (key && !frame && !tab.classList.contains('hidden')) connect(key);
  }

  function connect(key) {
    closeMap();
    tab.classList.add('is-google-loading');
    showStatus('正在載入 Google 地圖…');
    const nextFrame = document.createElement('iframe');
    nextFrame.title = 'Google 地圖';
    nextFrame.src = './google-map-frame.html?v=sq28';
    nextFrame.addEventListener('load', () => {
      if (frame === nextFrame) {
        nextFrame.contentWindow.postMessage({ type: 'sinyi-map-connect', key, markers: v4MarketMap.markerData, selected }, location.origin);
      }
    }, { once: true });
    frame = nextFrame;
    loadTimeout = setTimeout(() => {
      if (frame === nextFrame) showFailure('Google 地圖載入逾時。請確認網路連線後重試。');
    }, 15000);
    canvas.append(nextFrame);
  }

  function select(id, pan = false) {
    selected = id;
    if (frame && tab.classList.contains('has-google-map')) {
      frame.contentWindow.postMessage({ type: 'sinyi-map-select', id, pan }, location.origin);
    }
  }

  return { build, load, select };
})();
