import { toCity, dumper } from './helpers.mjs';
const top = `return document.querySelector('#tab-map').innerText.split(String.fromCharCode(10)).filter(Boolean).join(' | ').slice(0,500)`;
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  await app.js(`document.querySelector('#fl-community-task button').click()`); await app.wait(1200);
  await app.click('交給公會長鑑定');
  console.log('submit empty:', await app.text(200));
  await app.shot('D08-survey-submit-empty', '還沒填齊就按「交給公會長鑑定」');
  await app.click('2'); await app.click('8');
  await app.shot('D09-survey-keypad', '用數字鍵輸入（屋齡 28）');
  await app.click('✓ 下一塊');
  await app.shot('D10-survey-next', '✓ 下一塊 → 拼圖亮一塊、換下一題');
  await app.click('暫存', { exact: true });
  console.log('save:', await app.text(200));
  await app.shot('D11-survey-save', '暫存 → 提示');
  await app.click('行情走勢', { exact: true });
  console.log('trend:', await app.eval(top));
  await app.shot('D12-survey-tab-trend', '點「行情走勢」分頁');
  await app.click('社區詳情', { exact: true });
  await app.shot('D13-survey-tab-detail', '點「社區詳情」分頁');
  await app.click('目標物件', { exact: true });
  await app.shot('D14-survey-tab-target', '點「目標物件」分頁');
  await app.click('情報拼圖', { exact: true });
  const nums = ['111', '3200', '33', '14', '3'];
  for (const n of nums) { for (const ch of n) await app.click(ch, { exact: true }); await app.click('✓ 下一塊'); }
  await dump('text piece');
  await app.shot('D15-survey-text-piece', '文字題（建築型態）');
  for (const v of ['大樓', '24 小時保全', '大廳整潔，管理員親切']) {
    await app.js(`const b=[...document.querySelectorAll('#tab-map button')].find(x=>x.offsetWidth&&x.innerText.includes('下一塊'));let p=b.parentElement,i=null;while(p&&!(i=p.querySelector('textarea,input')))p=p.parentElement;if(i){i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));}`);
    await app.click('✓ 下一塊');
  }
  await app.js(`document.getElementById('app-main-scroll').scrollTop=0`);console.log('filled:', await app.eval(top));
  await app.shot('D16-survey-full', '9 塊填齊');
  await app.click('交給公會長鑑定');
  await dump('submitted');
  await app.shot('D17-survey-submitted', '交給公會長鑑定 → 審核中');
  await app.click('‹', { exact: true });
  await app.shot('D18-survey-back', '‹ 返回地圖');
  await app.click('← 主城');
  await app.click('任務', { sel: '[data-city-action]' });
  await app.shot('C14-journal-pending', '送審後的冒險日誌（審核中）');
};
