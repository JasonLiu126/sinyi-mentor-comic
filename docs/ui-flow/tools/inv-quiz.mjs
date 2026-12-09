// 盤點：登入各狀態、13 題題型、夥伴揭曉與更換
export default async app => {
  const dump = async label => { console.log('\n=== ' + label); console.log((await app.text(260)).replace(/\n/g, ' | ')); for (const c of await app.clickables()) console.log('  - ' + c); };
  await app.goto();
  await app.click('開始冒險');
  await app.click('登入', { exact: true });
  await dump('login empty submit');
  await app.js(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[0].value='demo';i[1].value='wrong';i.forEach(e=>e.dispatchEvent(new Event('input',{bubbles:true})));`);
  await app.click('登入', { exact: true });
  await dump('login wrong pw');
  await app.js(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[1].value='Sinyi1234';i[1].dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('登入', { exact: true });
  await app.wait(3500);
  await dump('after login');
  await app.click('開始測驗');
  for (let q = 1; q <= 13; q++) {
    const info = await app.eval(`const t=document.body.innerText;return (t.match(/第 \\d+ 題／共 \\d+ 題/)||[''])[0]+' '+(t.match(/(排序題|單選題|複選題)[^\\n]*/)||[''])[0]`);
    console.log('Q' + q, info);
    if (q === 1) { await app.click('下一題'); console.log('   q1 next w/o answer ->', await app.eval(`return [...document.querySelectorAll('[role=status],[aria-live]')].map(e=>e.innerText.trim()).filter(Boolean).join(' / ')`)); }
    const need = await app.eval(`const m=document.body.innerText.match(/選\\s*(\\d)\\s*項/);return m?+m[1]:1`);
    await app.js(`const o=[...document.querySelectorAll('#quiz-options-area button')];for(let k=0;k<${need};k++)o[k].click();`);
    if (q === 13) { await dump('q13 answered'); break; }
    await app.click('下一題');
  }
  await app.click('查看測驗結果');
  await app.wait(1500);
  await dump('reveal');
  await app.click('更換開發夥伴');
  await dump('change dev partner');
};
