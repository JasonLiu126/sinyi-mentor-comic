import { toCity, dumper } from './helpers.mjs';
const scr = sel => `const e=[...document.querySelectorAll('#tab-academy *')].find(x=>x.offsetWidth&&x.children.length<3&&x.innerText&&x.innerText.trim().startsWith(${JSON.stringify(sel)}));const m=document.getElementById('app-main-scroll');m.scrollTop+=e.getBoundingClientRect().top-m.getBoundingClientRect().top-10;`;
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('AI 對練', { sel: '[data-city-action]' }); await app.wait(1000);
  await app.click('換對手');
  console.log(await app.eval(`return document.querySelector('#tab-academy').innerText.split(String.fromCharCode(10)).filter(Boolean).join(' | ').slice(0,2500)`));
  console.log(await app.eval(`return [...document.querySelectorAll('#tab-academy button,#tab-academy input,#tab-academy textarea,#tab-academy select,#tab-academy [onclick],#tab-academy label')].filter(e=>e.offsetWidth).map(e=>e.tagName+':'+(e.innerText||e.placeholder||e.value||'').replace(/\s+/g,' ').slice(0,40)).join(' ; ')`));
  await app.js(scr('1. 情境來源'));
  await app.shot('F16-ai-setting-1', '換對手 ⇄ → 展開 AI 客戶設定');
  await app.locate('林小姐', `return [...document.querySelectorAll('#tab-academy *')].filter(x=>x.offsetWidth&&x.innerText&&x.innerText.trim().startsWith('林小姐')).at(-1)`);
  await app.locate('健談多話', `return [...document.querySelectorAll('#tab-academy button')].find(b=>b.offsetWidth&&b.innerText.trim()==='健談多話')`);
  await app.locate('+ 自訂', `return [...document.querySelectorAll('#tab-academy button')].find(b=>b.offsetWidth&&b.innerText.trim()==='+ 自訂')`);
  await app.locate('目標下拉', `return [...document.querySelectorAll('#tab-academy select')].filter(e=>e.offsetWidth)[1]`);
  await app.locate('語音對練', `return [...document.querySelectorAll('#tab-academy label')].find(l=>l.offsetWidth&&l.innerText.includes('語音對練'))`);
  await app.locate('完全自訂', `return [...document.querySelectorAll('#tab-academy button')].find(b=>b.offsetWidth&&b.innerText.trim()==='完全自訂')`);
  await app.locate('收起設定', `return [...document.querySelectorAll('#tab-academy button')].find(b=>b.offsetWidth&&b.innerText.trim()==='收起設定')`);
};
