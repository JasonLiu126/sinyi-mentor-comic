import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  await app.click('前往地圖 ›'); await app.wait(6000);
  await app.js(`document.getElementById('app-main-scroll').scrollTop=0;scrollTo(0,0)`);
  await app.shot('D07-survey', '主線卡「前往地圖」→ 社區勘查（情報拼圖）');
};
