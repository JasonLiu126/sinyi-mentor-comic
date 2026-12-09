// 共用：登入、跑完測驗進主城、盤點輸出
export async function login(app) {
  await app.goto();
  await app.click('開始冒險');
  await app.js(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[0].value='demo';i[1].value='Sinyi1234';i.forEach(e=>e.dispatchEvent(new Event('input',{bubbles:true})));`);
  await app.click('登入', { exact: true });
  await app.wait(3500);
}
export async function finishQuiz(app, { stopAt = 99 } = {}) {
  await app.click('開始測驗');
  for (let q = 1; q <= 13; q++) {
    if (q === stopAt) return;
    const need = await app.eval(`const m=document.body.innerText.match(/選\\s*(\\d)\\s*項/);return m?+m[1]:1`);
    await app.eval(`const o=[...document.querySelectorAll('#quiz-options-area button')];for(let k=0;k<${need};k++)o[k].click();`);
    await app.wait(150);
    await app.click(q === 13 ? '查看測驗結果' : '下一題');
  }
  await app.wait(1500);
}
export async function toCity(app) {
  await login(app); await finishQuiz(app);
  await app.click('確認路線，進入主城');
  await app.wait(2500);
}
export const dumper = app => async label => {
  console.log('\n=== ' + label);
  console.log((await app.text(260)).replace(/\n/g, ' | '));
  for (const c of await app.clickables()) console.log('  - ' + c);
};
