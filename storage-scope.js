// 12/9 PO：線上第一階段版（/sinyi-mentor-comic/phase1/）跟完整版（/sinyi-mentor-comic/）同一個網域，
// 瀏覽器的 localStorage 是共用的，所以在第一階段版會吃到完整版或之前的紀錄、直接跳過適性測驗。
// 這支檔案要放在所有 script 最前面：只在線上第一階段版把 localStorage 換成「加前綴」的版本，
// 讓第一階段版有自己一份紀錄；每台電腦／瀏覽器第一次開都從頭跑。
// 另外網址加 ?reset=1 會清掉這一版的紀錄（給 UIUX 重新測試用）。本機 4324 不受影響。
(() => {
  if (!/\/phase1\//.test(location.pathname) && !/[?&]p1scope\b/.test(location.search)) return; // 本機可加 ?p1scope 測試
  const P = 'p1:';
  const raw = window.localStorage;
  const own = () => { const out = []; for (let i = 0; i < raw.length; i++) { const k = raw.key(i); if (k && k.startsWith(P)) out.push(k.slice(P.length)); } return out; };
  const api = {
    getItem: k => raw.getItem(P + k),
    setItem: (k, v) => raw.setItem(P + k, String(v)),
    removeItem: k => raw.removeItem(P + k),
    clear: () => own().forEach(k => raw.removeItem(P + k)),
    key: i => own()[i] ?? null,
    get length() { return own().length; }
  };
  const scoped = new Proxy(api, {
    get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? raw.getItem(P + k) ?? undefined : undefined),
    set: (t, k, v) => { raw.setItem(P + k, String(v)); return true; },
    deleteProperty: (t, k) => { raw.removeItem(P + k); return true; },
    has: (t, k) => k in t || raw.getItem(P + k) !== null,
    ownKeys: () => own(),
    getOwnPropertyDescriptor: (t, k) => raw.getItem(P + k) === null ? undefined : { value: raw.getItem(P + k), enumerable: true, configurable: true, writable: true }
  });
  try { Object.defineProperty(window, 'localStorage', { value: scoped, configurable: true }); } catch { return; }
  const url = new URL(location.href);
  if (url.searchParams.has('reset')) {
    scoped.clear();
    try { sessionStorage.clear(); } catch {}
    url.searchParams.delete('reset');
    history.replaceState(null, '', url);
  }
})();
