import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  console.log(await app.eval(`return [...document.querySelectorAll('#tab-lobby *')].filter(e=>/巴洛|岑朵/.test(e.getAttribute('aria-label')||'')||/巴洛|岑朵/.test(e.getAttribute('alt')||'')).map(e=>e.tagName+' .'+e.className+' aria='+e.getAttribute('aria-label')+' act='+e.getAttribute('data-city-action')).join(' || ')`));
  console.log(await app.eval(`return [...document.querySelectorAll('[data-city-action]')].map(e=>e.getAttribute('data-city-action')+':'+e.tagName).join(' , ')`));
  await app.eval(`switchTab('tab-tasks')`); await app.wait(1000);
  console.log(await app.eval(`return [...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].map(d=>d.querySelector('summary').innerText.split(String.fromCharCode(10)).join(' ')+' :: '+d.innerText.length+' :: '+d.innerText.split(String.fromCharCode(10)).join(' ').slice(0,300)).join(' ##### ')`));
  console.log(await app.eval(`let e=document.querySelector('#tab-tasks');const out=[];while(e){const s=getComputedStyle(e);if(/auto|scroll/.test(s.overflowY))out.push(e.tagName+'#'+e.id+'.'+e.className+' sh='+e.scrollHeight+' ch='+e.clientHeight);e=e.parentElement}return out.join(' ; ')`));
};
