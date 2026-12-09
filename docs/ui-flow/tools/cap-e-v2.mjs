// 12/9 能力值改版後重拍：四個分類切換、技能說明泡泡＋可練任務、從任務返回能力值
import { toCity, dumper } from './helpers.mjs';
const sw = t => `return [...document.querySelectorAll('#hb2-switch button')].find(b=>b.offsetWidth&&b.querySelector('b')?.textContent.trim()===${JSON.stringify(t)})`;
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('能力值', { sel: '[data-city-action]' }); await app.wait(1200);
  await app.js(`document.getElementById('app-main-scroll').scrollTop=0`);
  await app.shot('E01-profile', '能力值（綜合：三條路線）');
  await app.tap('專業', sw('專業')); await app.wait(600);
  await app.shot('E02-lane-pro', '點「專業」→ 專業技能格');
  await app.tap('技能格', `return [...document.querySelectorAll('#tab-handbook .hb2-tile')].find(b=>b.offsetWidth)`); await app.wait(600);
  await app.js(`document.getElementById('hb2-bubble')?.scrollIntoView({block:'start'})`);
  await dump('bubble');
  await app.shot('E03-skill-bubble', '點技能 → 說明＋可練這項的任務');
  await app.tap('任務', `return [...document.querySelectorAll('#hb2-bubble .hb2-task')].find(b=>b.offsetWidth)`); await app.wait(1000);
  await dump('task');
  await app.shot('E06-task-detail', '點任務 → 任務詳情');
  await app.tap('返回', `return [...document.querySelectorAll('#modal-task-action button')].find(b=>b.offsetWidth&&/返回|關閉|×|✕/.test((b.innerText||b.getAttribute('aria-label')||'').trim()))`); await app.wait(1000);
  await app.js(`document.getElementById('app-main-scroll').scrollTop=0`);
  await app.shot('E07-back-handbook', '關掉任務詳情 → 回到能力值');
  await app.tap('開發', sw('開發')); await app.wait(600);
  await app.shot('E04-lane-dev', '點「開發」→ 開發技能格');
  await app.tap('銷售', sw('銷售')); await app.wait(600);
  await app.shot('E05-lane-sal', '點「銷售」→ 銷售技能格');
};
