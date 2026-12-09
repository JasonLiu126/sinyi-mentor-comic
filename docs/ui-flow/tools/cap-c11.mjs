// C11：文字回報型系統任務（任務名稱每次隨機，改用「沒有自動判定／地圖任務標籤」的卡片）
import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(800);
  await app.tap('任務卡', `return [...document.querySelectorAll('#tab-tasks button')].find(b=>b.offsetWidth&&/EXP/.test(b.innerText)&&!/自動判定|地圖任務/.test(b.innerText))`); await app.wait(800);
  await app.js(`const t=[...document.querySelectorAll('#modal-task-action textarea')].find(e=>e.offsetWidth);if(t){t.value='整理了 8 題買方需求問題';t.dispatchEvent(new Event('input',{bubbles:true}));}`);
  await app.shot('C11-task-report', '文字回報任務 → 詳情＋回報欄');
};
