import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  console.log(await app.eval(`return [...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,60)+' sh='+e.scrollHeight+' ch='+e.clientHeight).join(' ; ')+' || doc sh='+document.scrollingElement.scrollHeight+' ih='+innerHeight`));
};
