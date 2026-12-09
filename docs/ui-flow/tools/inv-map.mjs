import { toCity, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('地圖', { sel: '[data-city-action]' }); await app.wait(1500);
  console.log(await app.eval(`return document.querySelector('#tab-map').innerText.split(String.fromCharCode(10)).filter(Boolean).join(' | ').slice(0,1500)`));
  console.log(await app.eval(`return [...document.querySelectorAll('#tab-map button,#tab-map a,#tab-map summary,#tab-map input,#tab-map [onclick],#tab-map [data-building]')].map(e=>e.tagName+(e.offsetWidth?'':'(hidden)')+':'+(e.innerText||e.getAttribute('aria-label')||e.placeholder||e.id||'').replace(/\s+/g,' ').slice(0,40)).join(' ; ')`));
  await app.click('查看勘查任務');
  await dump('survey');
  console.log(await app.eval(`return document.querySelector('#tab-map').innerText.split(String.fromCharCode(10)).filter(Boolean).join(' | ').slice(0,2500)`));
};
