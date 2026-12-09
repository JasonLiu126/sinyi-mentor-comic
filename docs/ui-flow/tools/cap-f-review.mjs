// 覆盤評分中：只顯示載入卡；評分完才出等第
import { toCity } from './helpers.mjs';
const waitAI = `for(let i=0;i<80&&(window.v4RpAI?.busy);i++)await new Promise(r=>setTimeout(r,500));window.speechSynthesis?.cancel();`;
export default async app => {
  await toCity(app);
  await app.click('AI 對練', { sel: '[data-city-action]' }); await app.wait(1500);
  await app.click('出陣'); await app.wait(2000);
  await app.js(`const t=document.querySelector('#rp-user-input');t.value='陳先生您好，我不是來推銷的，想先聽聽您自己賣到現在遇到什麼狀況？';t.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('送出', { exact: true, sel: 'button' }); await app.eval(waitAI); await app.wait(600);
  await app.click('結算並產出覆盤報告'); await app.wait(300);
  console.log('loading:', await app.eval(`const p=document.querySelector('#modal-rp-review .rpr');return JSON.stringify({cls:p?.className.includes('is-ai-loading'),loader:!!document.getElementById('v4-rp-loading'),gradeVisible:!!document.querySelector('#v4-result')?.offsetWidth,claimVisible:!!document.querySelector('.rpr-claim')?.offsetWidth})`));
  await app.shot('F15-ai-review-loading', '結算 → 覆盤（店長評分中，只顯示載入卡）');
  await app.eval(`for(let i=0;i<80&&document.getElementById('v4-rp-loading');i++)await new Promise(r=>setTimeout(r,500));window.speechSynthesis?.cancel();`); await app.wait(800);
  console.log('done:', await app.eval(`return JSON.stringify({loader:!!document.getElementById('v4-rp-loading'),grade:document.querySelector('#v4-result')?.innerText.split(String.fromCharCode(10)).join(' '),claimVisible:!!document.querySelector('.rpr-claim')?.offsetWidth})`));
  await app.shot('F16-ai-review', '覆盤報告（GPT 評分與評語）');
};
