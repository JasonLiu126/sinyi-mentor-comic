// 漫畫版「完整版」（含抽 IP、小學堂、測試後台、切換新人）：node canvas-comic-full/server.mjs → http://127.0.0.1:4325/
// 12/9：AI 對練接 GPT。金鑰只放在伺服器端（環境變數 OPENAI_API_KEY，或 canvas-comic-full/.env.local），不會送到瀏覽器。
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 4325;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

// .env.local（已被 .gitignore 的 .env.* 排除）：OPENAI_API_KEY=... / OPENAI_MODEL=...
try {
  for (const line of readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* 沒有 .env.local 就只看環境變數 */ }
const AI_KEY = /^<.*>$/.test(process.env.OPENAI_API_KEY || '') ? '' : (process.env.OPENAI_API_KEY || ''); // 還是範本佔位字就當沒設定
const AI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const AI_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1/chat/completions';

const clip = (v, n) => String(v ?? '').slice(0, n);

function personaText(p) {
  return [
    `你的身分：${clip(p.name, 40)}`,
    `處境：${clip(p.situation, 200)}`,
    `個性：${(Array.isArray(p.traits) ? p.traits : []).slice(0, 6).map(t => clip(t, 20)).join('、')}`,
    p.property ? `討論的物件：${clip(p.property, 120)}` : '',
    `你的開場白：${clip(p.intro, 200)}`,
    `業務這場的目標：${clip(p.goal, 60)}`
  ].filter(Boolean).join('\n');
}

function historyText(history) {
  return (Array.isArray(history) ? history : []).slice(-24)
    .map(m => `${m.sender === 'ai' ? '客戶' : '業務'}：${clip(m.text, 400)}`).join('\n');
}

function buildMessages(body) {
  const persona = personaText(body.persona || {});
  if (body.mode === 'review') {
    return [
      { role: 'system', content: '你是信義房屋資深店長，負責幫新人做 AI 對練覆盤。用繁體中文（台灣用語），具體、友善、直接。只輸出 JSON。' },
      { role: 'user', content: `${persona}\n\n對話紀錄：\n${historyText(body.history)}\n\n請依四個面向各給 1～5 分：1 專業知識正確性、2 探詢與傾聽能力、3 異議排解技巧、4 促成與主動推進。` +
        '\n輸出 JSON：{"scores":[n,n,n,n],"positive":"做得好的地方（60 字內）","negative":"可以更好的地方與建議（60 字內）","gold":"店長示範一句話術（80 字內，用「」包起來）"}。業務如果幾乎沒說話，分數要低。' }
    ];
  }
  return [
    { role: 'system', content: '你在信義房屋新人訓練的模擬對練中扮演客戶，對手是新人業務。全程用繁體中文（台灣口語）、保持角色，不要說自己是 AI，不要教業務怎麼做。每次回覆 1～3 句，用「」包起來。' +
      '依業務最新一句話判斷信任變化：有同理、問到痛點、給具體方案或證據就加分；硬推委託、講空話、不回答你的疑慮就扣分。只輸出 JSON。' },
    { role: 'user', content: `${persona}\n\n目前對話：\n${historyText(body.history)}\n\n請以客戶身分回覆業務最新一句話。輸出 JSON：{"reply":"「…」","trustDelta":-20 到 20 的整數,"goalReached":業務是否已經達成目標（true/false）}` }
  ];
}

async function callAI(body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const r = await fetch(AI_URL, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_KEY}` },
      body: JSON.stringify({ model: AI_MODEL, messages: buildMessages(body), response_format: { type: 'json_object' }, temperature: body.mode === 'review' ? 0.3 : 0.8 })
    });
    if (!r.ok) throw new Error(`AI 服務回應 ${r.status}`);
    const data = await r.json();
    return JSON.parse(data.choices?.[0]?.message?.content || '{}');
  } finally { clearTimeout(timer); }
}

function sendJSON(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/roleplay/status') return sendJSON(res, 200, { enabled: !!AI_KEY, model: AI_KEY ? AI_MODEL : null });
  if (url === '/api/roleplay' && req.method === 'POST') {
    if (!AI_KEY) return sendJSON(res, 503, { error: '尚未設定 OPENAI_API_KEY' });
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 64000) return sendJSON(res, 413, { error: '內容太長' }); }
    try {
      return sendJSON(res, 200, await callAI(JSON.parse(raw || '{}')));
    } catch (err) {
      console.error('[roleplay]', err.message); // 不印出金鑰或對話內容
      return sendJSON(res, 502, { error: 'AI 暫時無法回應' });
    }
  }
  let p = decodeURIComponent(url);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || path.basename(file).startsWith('.env')) { res.writeHead(403); return res.end(); }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('404');
  }
}).listen(port, '127.0.0.1', () => console.log(`Sinyi RPG Comic: http://127.0.0.1:${port}/  AI 對練：${AI_KEY ? `GPT 已啟用（${AI_MODEL}）` : '未設定金鑰，使用腳本'}`));
