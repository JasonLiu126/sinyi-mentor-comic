import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  await app.js(`document.querySelector('#fl-community-task button').click()`); await app.wait(6000);
  await app.eval(`[...document.querySelectorAll('#tab-map button')].find(b=>b.offsetWidth&&b.innerText.includes('交給公會長鑑定')).click()`); await app.wait(300);
  console.log(await app.eval(`return [...document.querySelectorAll('.fl-result')].map(e=>e.innerText).join(' / ')`));
  
  await app.shot('D08-survey-submit-empty', '還沒填齊就按「交給公會長鑑定」→ 提示還差幾塊');
};
