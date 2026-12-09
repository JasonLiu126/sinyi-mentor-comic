// UI Flow 截圖小工具：用 Chrome headless（手機 375×812、2 倍解析度）開本機 Prototype，依步驟操作並截圖。
// 用法：node cdp.mjs <steps.mjs> [輸出資料夾]
// steps.mjs 匯出 default async function(app)，app 提供 eval / shot / clicks / wait / reload 等方法。
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;
const BASE = process.env.UIFLOW_BASE || 'http://127.0.0.1:4323/'; // 4323 被別的伺服器佔用時，用 UIFLOW_BASE 指到本機漫畫版
const stepsFile = resolve(process.argv[2]);
const outDir = resolve(process.argv[3] || join(import.meta.dirname, '..', 'shots-full'));
mkdirSync(outDir, { recursive: true });
const profile = join(process.env.TEMP || '.', 'uiflow-chrome-profile');
rmSync(profile, { recursive: true, force: true });

const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--window-size=375,812', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getWs() {
  for (let i = 0; i < 50; i++) {
    try { const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const page = list.find(t => t.type === 'page'); if (page) return page.webSocketDebuggerUrl; } catch {}
    await sleep(200);
  }
  throw new Error('chrome not ready');
}

const ws = new WebSocket(await getWs());
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let seq = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, m => m.error ? rej(new Error(method + ': ' + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id, method, params })); });

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });

// 共用判斷：看得到（vis）、沒被蓋住（reach：捲到畫面中再用 elementFromPoint 檢查）、最上層容器（topLayer）
const REACH = `const vis=e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&s.pointerEvents!=='none'};
const reach=e=>{let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:'center'});r=e.getBoundingClientRect();}const x=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),y=Math.min(Math.max(r.top+Math.min(r.height/2,20),1),innerHeight-1);const h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h)||h.contains(e));};
const topLayer=()=>{const d=[...document.querySelectorAll('dialog[open],[role=dialog],.fixed')].filter(x=>{const r=x.getBoundingClientRect();return r.width>200&&r.height>200&&getComputedStyle(x).display!=='none'&&getComputedStyle(x).visibility!=='hidden'&&!x.classList.contains('hidden')});return d.at(-1)||document.body;};`;

const app = {
  log: [], hits: [], lastShot: null,
  // 直接用 JS 取得元素並點擊，同時記下按鈕位置（給流程圖畫箭頭起點）
  async tap(text, expr) {
    const r = await app.eval(`const el=(()=>{${expr}})();if(!el)return null;const b=el.getBoundingClientRect();el.click();return {x:b.left,y:b.top,w:b.width,h:b.height,moved:false};`);
    if (r) app.hits.push({ shot: app.lastShot, text, ...r }); else console.log('  !! tap not found:', text);
    await sleep(800); return !!r;
  },
  // 只記下元素位置、不點（例如收合區標題，之後用 JS 展開）
  async locate(text, expr) {
    const r = await app.eval(`const el=(()=>{${expr}})();if(!el)return null;const b=el.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,moved:false};`);
    if (r) app.hits.push({ shot: app.lastShot, text, ...r }); else console.log('  !! locate not found:', text);
    return !!r;
  },
  async eval(expr) {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  },
  async goto(path = '') { await send('Page.navigate', { url: BASE + path }); await sleep(2500); },
  wait: sleep,
  async shot(name, note = '') {
    await sleep(500);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(join(outDir, name + '.jpg'), Buffer.from(data, 'base64'));
    app.log.push({ name, note }); app.lastShot = name;
    console.log('shot', name, note);
  },
  // 依文字點擊第一個「真的點得到」（沒被彈窗蓋住）的按鈕／可點元素；exact=true 只比對完全相同文字
  async click(text, { sel = 'button,[role=button],a,summary,[onclick],label,[data-city-action]', exact = false, nth = 0 } = {}) {
    const ok = await app.eval(`${REACH}
      const t=${JSON.stringify(text)};const norm=e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').trim();
      let els=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(vis);
      let hit=els.filter(e=>(e.innerText||'').replace(/\s+/g,' ').trim()===t||(e.getAttribute('aria-label')||'')===t);if(!hit.length&&!${exact})hit=els.filter(e=>norm(e).includes(t));
      const sc=()=>[scrollX,scrollY,...[...document.querySelectorAll('*')].filter(x=>x.scrollTop).map(x=>x.scrollTop)].join(',');const before=sc();
      hit=hit.filter(reach);const el=hit[${nth}];if(!el)return false;const r=el.getBoundingClientRect();const moved=sc()!==before;el.click();return {x:r.left,y:r.top,w:r.width,h:r.height,moved};`);
    if (ok) app.hits.push({ shot: app.lastShot, text, ...ok });
    if (!ok) console.log('  !! click not found:', text);
    await sleep(800);
    return ok;
  },
  async js(expr) { const v = await app.eval(expr); await sleep(800); return v; },
  // 列出目前真的點得到的可點元素（盤點用）
  async clickables() {
    return app.eval(`${REACH}
      return [...document.querySelectorAll('button,[role=button],a[href],summary,[onclick],input,select,textarea,[data-city-action],[data-v4-slot-id]')].filter(vis).filter(reach)
      .map(e=>e.tagName.toLowerCase()+(e.disabled?'(disabled)':'')+': '+((e.innerText||e.getAttribute('aria-label')||e.placeholder||e.value||'').replace(/\\s+/g,' ').trim().slice(0,60)));`);
  },
  // 最上層畫面的文字：有開著的彈窗就只讀彈窗
  async text(n = 300) { return app.eval(`${REACH}const top=topLayer();return (top.innerText||'').replace(/\\n{2,}/g,'\\n').slice(0,${n})`); },
};

try {
  const steps = (await import(pathToFileURL(stepsFile).href)).default;
  await steps(app);
  const lp = join(outDir, '_log.json'); const old = existsSync(lp) ? JSON.parse(readFileSync(lp, 'utf8')) : [];
  const m = new Map(old.map(x => [x.name, x])); for (const x of app.log) m.set(x.name, x);
  writeFileSync(lp, JSON.stringify([...m.values()].sort((a, b) => a.name.localeCompare(b.name)), null, 1));
  const hp = join(outDir, '_hits.json'); const oldH = existsSync(hp) ? JSON.parse(readFileSync(hp, 'utf8')) : [];
  const hm = new Map(oldH.map(x => [x.shot + '|' + x.text, x])); for (const x of app.hits) if (!x.moved) hm.set(x.shot + '|' + x.text, x);
  writeFileSync(hp, JSON.stringify([...hm.values()], null, 1));
} catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
finally { ws.close(); chrome.kill(); }
