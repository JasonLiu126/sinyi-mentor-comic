import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  await app.js(`document.querySelector('#fl-community-task button').click()`); await app.wait(1200);
  console.log(await app.eval(`const b=[...document.querySelectorAll('#tab-map button')].find(b=>b.offsetWidth&&b.innerText.includes('交給公會長鑑定'));return 'guard='+b.dataset.v4Guard+' type='+b.type+' value='+b.value+' form='+!!b.form`));
  console.log(await app.eval(`window.__t=[];const o=window.showCustomToast;window.showCustomToast=(...a)=>{window.__t.push(a[0]);return o(...a)};const b=[...document.querySelectorAll('#tab-map button')].find(b=>b.offsetWidth&&b.innerText.includes('交給公會長鑑定'));b.click();await new Promise(r=>setTimeout(r,300));return JSON.stringify(window.__t)+' valid='+b.form.checkValidity()`));
};
