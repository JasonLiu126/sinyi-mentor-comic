import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  await app.click('前往地圖 ›');
  await app.wait(1500);
  console.log('hero->', (await app.text(120)).replace(/\n/g, ' | '));
  await app.shot('C15-hero-go-map', '主線卡「前往地圖」→ 直接進 D1 勘查');
};
