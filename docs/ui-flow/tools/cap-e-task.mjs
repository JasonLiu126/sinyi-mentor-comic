// E03/E06/E07：找一個有「可練這項的任務」的技能，點任務 → 詳情 → 返回能力值
import { toCity, dumper } from './helpers.mjs';
const sw = t => `return [...document.querySelectorAll('#hb2-switch button')].find(b=>b.offsetWidth&&b.querySelector('b')?.textContent.trim()===${JSON.stringify(t)})`;
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('能力值', { sel: '[data-city-action]' }); await app.wait(1200);
  let found = '';
  for (const lane of ['開發', '銷售', '專業']) {
    await app.tap(lane, sw(lane)); await app.wait(500);
    found = await app.eval(`const W=ms=>new Promise(r=>setTimeout(r,ms));const tiles=[...document.querySelectorAll('#tab-handbook .hb2-tile')].filter(b=>b.offsetWidth);for(let i=0;i<tiles.length;i++){tiles[i].click();await W(300);if(document.querySelector('#hb2-bubble .hb2-task'))return String(i);}return ''`);
    if (found) { console.log('lane', lane, 'tile', found); break; }
  }
  const idx = +found;
  await app.tap('技能格', `return [...document.querySelectorAll('#tab-handbook .hb2-tile')].filter(b=>b.offsetWidth)[${idx}]`); await app.wait(300);
  await app.tap('技能格', `return [...document.querySelectorAll('#tab-handbook .hb2-tile')].filter(b=>b.offsetWidth)[${idx}]`); await app.wait(500);
  if (!(await app.eval(`return !!document.querySelector('#hb2-bubble .hb2-task')`))) { await app.tap('技能格', `return [...document.querySelectorAll('#tab-handbook .hb2-tile')].filter(b=>b.offsetWidth)[${idx}]`); await app.wait(500); }
  await app.js(`document.getElementById('hb2-bubble')?.scrollIntoView({block:'center'})`);
  await dump('bubble');
  await app.shot('E03-skill-bubble', '點技能 → 說明＋可練這項的任務');
  await app.tap('可練任務', `return [...document.querySelectorAll('#hb2-bubble .hb2-task')].find(b=>b.offsetWidth&&!/地圖任務/.test(b.innerText))`); await app.wait(1200);
  await dump('task');
  await app.shot('E06-task-detail', '點任務 → 任務詳情');
  await app.tap('✕', `return [...document.querySelectorAll('#modal-task-action button')].find(b=>b.offsetWidth&&b.innerText.trim()==='✕')`); await app.wait(1000);
  await dump('after close');
  await app.shot('E07-back-handbook', '關掉任務詳情 → 回到能力值');
  await app.js(`document.getElementById('hb2-bubble')?.scrollIntoView({block:'center'})`);
  await app.tap('地圖任務', `return [...document.querySelectorAll('#hb2-bubble .hb2-task')].find(b=>b.offsetWidth&&/地圖任務/.test(b.innerText))`); await app.wait(1500);
  await app.js(`document.querySelectorAll('*').forEach(e=>{if(e.scrollTop>0)e.scrollTop=0});scrollTo(0,0)`);
  await dump('map task');
  await app.shot('E08-task-map', '點地圖任務 → 社區勘查（左上角「← 能力值」）');
};
