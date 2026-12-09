// 12/9：送審 → 店長核可 → 新人回來領取獎勵（系統任務＋社區勘查），以及地圖上的「社區勘查任務」卡
import { toCity } from './helpers.mjs';
const home = async app => { await app.tap('主城', `return document.getElementById('squad-back-home')`); await app.wait(1000); };
const top0 = `document.getElementById('app-main-scroll').scrollTop=0;scrollTo(0,0);`;
export default async app => {
  await toCity(app);
  // ---- 系統任務：文字回報 → 送審
  await home(app);
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(800);
  const title = await app.eval(`const b=[...document.querySelectorAll('#tab-tasks button')].find(b=>b.offsetWidth&&/EXP/.test(b.innerText)&&!/自動判定|地圖任務/.test(b.innerText));b.click();return b.innerText.split(String.fromCharCode(10)).find(t=>t.length>4&&!/EXP|・/.test(t))`);
  console.log('task:', title); await app.wait(800);
  await app.js(`const t=[...document.querySelectorAll('#modal-task-action textarea')].find(e=>e.offsetWidth);t.value='整理了 8 題買方需求問題，已跟店長討論';t.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('送出給店長審核');
  await app.wait(1200);
  // ---- 店長在後台核可（等同後台「核可」按鈕寫入的資料）
  await app.js(`const s=v4VerifyLoad();for(const id in s.reviews){const r=s.reviews[id];if(r.status==='pending'){r.status='approved';r.approvedAt=new Date().toISOString();}}v4VerifySave(s);v4SyncFromManager();v4NotifyScan?.();`);
  await home(app);
  await app.js(`window.squadRenderNoticeBoard?.();window.v4RenderNotifyBadge?.();`);
  console.log('city:', await app.eval(`return document.getElementById('squad-dash').innerText.replace(/\s+/g,' ').slice(0,300)`));
  await app.shot('C15-city-claim', '店長核可後回主城：告示板「店長已核可」、任務列「可領取獎勵」');
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(900);
  await app.js(top0);
  await app.shot('C16-journal-claim', '系統任務最上方「可領取獎勵」（金框＋領取獎勵）');
  await app.tap('領取獎勵', `return [...document.querySelectorAll('#tab-tasks button')].find(b=>b.offsetWidth&&b.innerText.includes('領取獎勵'))`);
  await app.wait(900);
  await app.shot('C17a', '點「領取獎勵」：寶箱動畫（點寶箱開啟／跳過）');
  await openChest(app, 'C17b');
  await app.js(top0);
  await app.shot('C18-after-claim', '收下 → 回冒險日誌，任務庫補上新任務');
};
async function openChest(app, id) {
  await app.tap('打開寶箱', `return document.querySelector('.v5-chest-btn')`); await app.wait(1600);
  await app.shot(id, '點寶箱 → 獎勵（EXP、金幣）＋「收下」');
  await app.tap('收下', `return document.querySelector('[data-v5-fly]')`); await app.wait(1500);
}
