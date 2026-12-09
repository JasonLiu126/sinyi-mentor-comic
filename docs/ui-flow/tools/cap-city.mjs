// 截圖：B 主城、C 冒險日誌（含店長指派回報、路線切換、各收合區、任務詳情）
import { login, finishQuiz, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await login(app); await finishQuiz(app);
  await app.click('確認路線，進入主城'); await app.wait(2500);
  await app.shot('B01-city', '主城（沒有店長指派：顯示主線）');
  // 放一筆店長指派任務（示範資料），重新整理後主城任務列會優先顯示
  await app.eval(`const k='sinyi-formal-manager-tasks-v1';const s=JSON.parse(localStorage.getItem(k)||'null')||{version:1,members:[{id:'self',name:'我（目前業務）'}],active:'self',tasks:[]};
    s.tasks.push({id:crypto.randomUUID(),member:'self',title:'拜訪 3 位社區管理員',description:'到 D1 大樓跟管理員打招呼，記下管理費與住戶狀況',category:'開發',due:'2026-12-10',status:'todo'});localStorage.setItem(k,JSON.stringify(s));`);
  await app.goto(); await app.click('開始冒險');
  await app.js(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[0].value='demo';i[1].value='Sinyi1234';i.forEach(e=>e.dispatchEvent(new Event('input',{bubbles:true})));`);
  await app.click('登入', { exact: true }); await app.wait(3500);
  await dump('city with assigned');
  await app.shot('B02-city-assigned', '主城（有店長指派：任務列優先顯示＋紅點）');
  await app.click('通知', { sel: 'button' });
  await app.shot('B03-notice', '通知');
  await app.click('知道了');
  await app.click('查看巴洛的角色介紹');
  await app.shot('B04-city-dev-intro', '點開發夥伴 → 介紹');
  await app.click('關閉', { exact: true });
  await app.click('查看岑朵的角色介紹');
  await app.shot('B05-city-sal-intro', '點銷售夥伴 → 介紹');
  await app.click('關閉', { exact: true });
  // 冒險日誌
  await app.click('任務', { sel: '[data-city-action]' });
  await app.wait(800);
  await dump('journal from city (assigned)');
  await app.shot('C01-journal-assigned', '從任務列進入：自動展開店長指派');
  await app.click('用文字回報成果', { sel: 'summary' });
  await dump('report open');
  await app.shot('C02-assigned-report', '展開回報');
  await app.js(`const t=[...document.querySelectorAll('.mt-member-panel textarea')].find(e=>e.offsetWidth);if(t){t.value='今天拜訪了 3 位管理員，記下管理費每坪 80 元';t.dispatchEvent(new Event('input',{bubbles:true}));}`);
  await dump('report typed');
  const sent = await app.click('送出回報') || await app.click('送出') || await app.click('回報');
  await dump('report sent ' + sent);
  await app.shot('C03-assigned-sent', '送出回報 → 待確認');
  await app.js(`document.querySelectorAll('#tab-tasks details').forEach(d=>d.open=false);document.getElementById('app-main-scroll')?.scrollTo(0,0);scrollTo(0,0)`);
  await app.shot('C04-journal', '冒險日誌（預設收合）');
  await app.locate('店長指派', `return [...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.offsetWidth&&x.querySelector('summary').innerText.startsWith('店長指派'))?.querySelector('summary')`);
  await app.locate('社區勘查', `return [...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.offsetWidth&&x.querySelector('summary').innerText.startsWith('社區勘查'))?.querySelector('summary')`);
  await app.locate('其他任務', `return [...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.offsetWidth&&x.querySelector('summary').innerText.startsWith('其他任務'))?.querySelector('summary')`);
  await app.locate('今日行程', `return [...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.offsetWidth&&x.querySelector('summary').innerText.startsWith('今日行程'))?.querySelector('summary')`);
  await app.locate('前往地圖', `return [...document.querySelectorAll('#tasks-hero-card button')].find(b=>b.offsetWidth)`);
  await dump('journal default');
  await app.click('社區經營型', { nth: 1, exact: true });
  await app.shot('C05-route-sal', '路線切換：銷售');
  await dump('route sal');
  await app.click('冒險基本功', { exact: true });
  await app.shot('C06-route-common', '路線切換：冒險基本功');
  await dump('route common');
  await app.click('社區經營型', { nth: 0, exact: true });
  for (const [name, code] of [['社區勘查', 'C07-panel-survey'], ['其他任務', 'C08-panel-other'], ['今日行程', 'C09-panel-today']]) {
    await app.js(`document.querySelectorAll('#tab-tasks details').forEach(d=>d.open=false);const d=[...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.querySelector('summary').innerText.startsWith('${name}'));d.open=true;d.scrollIntoView({block:'start'});`);
    await dump('panel ' + name);
    await app.shot(code, '展開「' + name + '」');
    if (name === '其他任務') await app.locate('任務卡', `const d=[...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.querySelector('summary').innerText.startsWith('其他任務'));const s=d.querySelector('[data-v4-slot-id]');return s.querySelector('button')||s`);
  }
  await app.tap('任務卡', `const d=[...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.querySelector('summary').innerText.startsWith('其他任務'));d.open=true;const s=d.querySelector('[data-v4-slot-id]');return s.querySelector('button')||s`);
  await dump('task modal');
  await app.shot('C10-task-detail', '點任務 → 任務詳情（日報表判定）');
  await app.tap('勾選', `return document.querySelectorAll('#modal-task-action input[type=checkbox]')[0]`);
  await app.shot('C11-task-check', '勾選現場確認項目');
  await app.click('核對行程資料表');
  await dump('after verify');
  await app.shot('C12-task-verify', '核對行程資料表 → 結果');
};
