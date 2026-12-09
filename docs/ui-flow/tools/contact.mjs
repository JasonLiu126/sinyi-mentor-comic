// 檢查用縮圖總表：node contact.mjs <前綴，例如 A> → ../_check/<前綴>.png
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const dir = join(import.meta.dirname, '..', 'shots-full');
const prefix = process.argv[2] || '';
const log = JSON.parse(readFileSync(join(dir, '_log.json'), 'utf8'));
const all = readdirSync(dir).filter(f => f.endsWith('.jpg') && f.startsWith(prefix)).sort();
const note = n => (log.find(l => l.name + '.jpg' === n) || {}).note || '';
const cols = 8, w = 180, h = 390;
const html = `<html><body style="margin:0;background:#fff;font:12px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:10px;padding:10px">${all.map(f => `<div><div style="height:30px;overflow:hidden"><b>${f.replace('.jpg', '')}</b> ${note(f)}</div><img src="${dir.replace(/\\/g, '/')}/${f}" style="width:${w}px;height:${h}px;object-fit:cover;border:1px solid #999"></div>`).join('')}</div></body></html>`;
const outDir = join(import.meta.dirname, '..', '_check'); mkdirSync(outDir, { recursive: true });
const htmlPath = join(outDir, `${prefix || 'all'}.html`); writeFileSync(htmlPath, html);
const rows = Math.ceil(all.length / cols);
const out = join(outDir, `${prefix || 'all'}.png`);
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(process.env.TEMP, 'uiflow-contact')}`, `--window-size=${cols * (w + 10) + 20},${rows * (h + 50) + 20}`, `--screenshot=${out}`, 'file:///' + htmlPath.replace(/\\/g, '/')], { stdio: 'ignore' });
console.log(out, all.length);
