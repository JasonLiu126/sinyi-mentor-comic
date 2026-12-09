import { toCity, dumper } from './helpers.mjs';
const panelTop = name => `document.querySelectorAll('#tab-tasks details').forEach(d=>d.open=false);const d=[...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.querySelector('summary').innerText.startsWith('${name}'));d.open=true;const m=document.getElementById('app-main-scroll');m.scrollTop+=d.getBoundingClientRect().top-m.getBoundingClientRect().top-10;`;
const mapText = `return document.querySelector('#tab-map').innerText.split(String.fromCharCode(10)).filter(Boolean).join(' | ').slice(0,900)`;
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.tap("主城", "return document.getElementById('squad-back-home')"); await app.wait(1000);
  await app.click('地圖', { sel: '[data-city-action]' }); await app.wait(1200);
  await app.shot('D01-map', '主城「地圖」→ 冒險地圖');
  await app.click('新世界', { exact: true });
  console.log(await app.eval(mapText));
  await app.shot('D02-map-building', '點其他大樓 → 下方資訊換成該社區');
  await app.click('在售案源', { sel: 'summary' });
  await app.js(`document.querySelector('#tab-map details[open]')?.scrollIntoView({block:'start'})`);
  await app.shot('D03-map-listing', '展開「在售案源」');
  await app.js(`document.getElementById('app-main-scroll').scrollTop=0;const i=[...document.querySelectorAll('#tab-map input')].find(e=>e.offsetWidth&&e.placeholder.includes('社區'));i.value='逸仙';i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('查詢', { exact: true });
  console.log('search:', await app.eval(mapText));
  await app.shot('D04-map-search', '搜尋社區 → 找到並選取');
  await app.js(`const i=[...document.querySelectorAll('#tab-map input')].find(e=>e.offsetWidth&&e.placeholder.includes('社區'));i.value='台中';i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('查詢', { exact: true });
  await app.shot('D05-map-search-none', '搜尋查無結果 → 提示');
  await app.click('Google 地圖設定', { sel: 'summary' });
  await app.js(`document.querySelector('#tab-map details[open]:last-of-type')?.scrollIntoView({block:'center'})`);
  await app.shot('D06-map-google-setting', 'Google 地圖設定（開發用，正式版不出現）');
  // 12/9：社區勘查先隱藏，這段拿掉（原本的在 _inv/boards-with-survey-2026-12-09.mjs 同日備份的腳本）
};
