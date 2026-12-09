// 盤點：進入流程每一步看得到的可點元素
export default async app => {
  const dump = async label => { console.log('\n=== ' + label); console.log((await app.text(200)).replace(/\n/g, ' | ')); for (const c of await app.clickables()) console.log('  - ' + c); };
  await app.goto();
  await dump('splash');
  await app.click('開始冒險');
  await dump('login');
  await app.click('登入');
  await dump('login empty submit');
  await app.eval(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[0].value='demo';i[1].value='wrong';i.forEach(e=>e.dispatchEvent(new Event('input',{bubbles:true})));`);
  await app.click('登入');
  await dump('login wrong pw');
  await app.eval(`const i=[...document.querySelectorAll('input')].filter(e=>e.offsetWidth);i[1].value='Sinyi1234';i[1].dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.click('登入');
  await app.wait(3500);
  await dump('after login');
  await app.click('開始測驗');
  await dump('quiz q1');
};
