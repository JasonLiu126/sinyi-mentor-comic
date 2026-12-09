// 12/9：店長「退回補正」時新人看到的畫面（系統任務、店長指派、社區勘查）
import { toCity } from './helpers.mjs';
const home = async app => { await app.tap('主城', `return document.getElementById('squad-back-home')`); await app.wait(1000); };
const top0 = `document.getElementById('app-main-scroll').scrollTop=0;scrollTo(0,0);`;
export default async app => {
  await toCity(app);
  // ---- 系統任務：文字回報 → 送審 → 店長退回
  await home(app);
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(800);
  const title = await app.eval(`const b=[...document.querySelectorAll('#tab-tasks button')].find(b=>b.offsetWidth&&/EXP/.test(b.innerText)&&!/自動判定|地圖任務/.test(b.innerText));b.click();return b.innerText`);
  console.log('task:', title.replace(/\s+/g, ' ')); await app.wait(800);
  await app.js(`const t=[...document.querySelectorAll('#modal-task-action textarea')].find(e=>e.offsetWidth);t.value='整理了買方需求問題';t.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('送出給店長審核'); await app.wait(1200);
  // 店長在後台按「退回」（等同後台寫入的資料）
  await app.js(`const s=v4VerifyLoad();for(const id in s.reviews){const r=s.reviews[id];if(r.status==='pending'){r.status='returned';r.feedback='請把 8 題問題逐條寫出來，再補上客戶最在意哪一題';r.returnCount=(r.returnCount||0)+1;r.returnedAt=new Date().toISOString();}}v4VerifySave(s);v4SyncFromManager?.();v4NotifyScan?.();`);
  await home(app);
  await app.js(`window.squadRenderNoticeBoard?.();window.v4RenderNotifyBadge?.();`);
  console.log('city:', await app.eval(`return document.getElementById('squad-dash')?.innerText.replace(/\\s+/g,' ').slice(0,300)`));
  await app.shot('C19-city-returned', '店長退回後回主城：告示板／任務列提示');
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(900);
  await app.js(top0);
  await app.shot('C20-journal-returned', '冒險日誌：任務卡標「退回補正」');
  await app.tap('退回補正', `return [...document.querySelectorAll('#tab-tasks button')].find(b=>b.offsetWidth&&b.innerText.includes('退回補正'))`); await app.wait(900);
  await app.shot('C21-task-returned', '任務詳情：紅字顯示店長退回原因＋上次回報，改完「修改回報」再送審');
  await app.tap('✕', `return [...document.querySelectorAll('#modal-task-action button')].find(b=>b.offsetWidth&&b.innerText.trim()==='✕')`); await app.wait(500);
  // ---- 店長指派：送審 → 店長退回
  await app.eval(`const k='sinyi-formal-manager-tasks-v1';const s=JSON.parse(localStorage.getItem(k)||'null')||{version:1,members:[{id:'self',name:'我（目前業務）'}],active:'self',tasks:[]};
    s.tasks.push({id:crypto.randomUUID(),member:'self',title:'拜訪 3 位社區管理員',description:'到 YES世貿跟管理員打招呼，記下管理費與住戶狀況',category:'開發',due:'2026-12-20',status:'todo',report:'今天拜訪了管理員',feedback:'只寫拜訪了不夠，請補上管理費金額和住戶組成',created:new Date().toISOString(),reviewed:new Date().toISOString()});localStorage.setItem(k,JSON.stringify(s));`);
  await app.goto(); await app.click('開始冒險');
  await app.js(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[0].value='demo';i[1].value='Sinyi1234';i.forEach(e=>e.dispatchEvent(new Event('input',{bubbles:true})));`);
  await app.click('登入', { exact: true }); await app.wait(3500);
  await app.click('任務', { sel: '[data-city-action]' }); await app.wait(900);
  await app.tap('店長指派', `return [...document.querySelectorAll('button,[role=tab]')].find(b=>b.offsetWidth&&b.innerText.trim().startsWith('店長指派'))`); await app.wait(600);
  await app.js(top0);
  await app.shot('C22-assigned-returned', '店長指派分頁：「退回補正」＋業務回報／店長回饋，可直接重新回報');
};
