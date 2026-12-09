// 盤點：主城、冒險日誌、地圖、能力值、AI 對練
import { toCity, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await dump('city');
  await app.click('通知', { sel: 'button' });
  await dump('notice');
  await app.click('知道了');
  await app.click('切換新人（示範）', { sel: 'button' });
  await dump('rookie switch (dev)');
  await app.click('取消');
  // 冒險日誌
  await app.js(`switchTab('tab-tasks')`);
  await app.js(`document.querySelectorAll('#tab-tasks details').forEach(d=>d.open=true)`);
  await dump('journal all open');
  // 地圖
  await app.js(`switchTab('tab-map')`);
  await dump('map');
  await app.js(`switchTab('tab-handbook')`);
  await dump('profile');
  await app.js(`switchTab('tab-academy')`);
  await dump('roleplay setup');
};
