import { toCity, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('能力值', { sel: '[data-city-action]' }); await app.wait(1000);
  await app.shot('E01-profile', '主城「能力值」→ 能力值（綜合）');
  await app.locate('開發天賦', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.trim()==='開發天賦')`);
  await app.locate('銷售天賦', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.trim()==='銷售天賦')`);
  await app.locate('專業天賦', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.trim()==='專業天賦')`);
  await app.locate('Lv3 專業', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.replace(/s+/g,' ').trim()==='Lv3 專業')`);
  await app.locate('Lv2 開發', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.replace(/s+/g,' ').trim()==='Lv2 開發')`);
  await app.locate('Lv1 銷售', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.replace(/s+/g,' ').trim()==='Lv1 銷售')`);
  await app.locate('綜合 能力', `return [...document.querySelectorAll('#tab-handbook button')].find(b=>b.offsetWidth&&b.innerText.replace(/s+/g,' ').trim()==='綜合 能力')`);
  for (const [t, c] of [['Lv3 專業', 'E02-tile-pro'], ['Lv2 開發', 'E03-tile-dev'], ['Lv1 銷售', 'E04-tile-sal'], ['綜合 能力', 'E08-tile-all']]) {
    await app.click(t);
    console.log(t, '→', (await app.text(160)).replace(/\n/g, ' | '));
    await app.shot(c, '點「' + t.split(' ').reverse()[0].replace('能力', '綜合') + '」能力格');
  }
  await app.click('← 主城');
  await app.click('AI 對練', { sel: '[data-city-action]' }); await app.wait(1000);
  await app.click('出陣'); await app.wait(2500);
  await app.click('SKILL 1');
  await app.wait(4000);
  await dump('after skill');
  await app.shot('F04-ai-skill', '點招式 → 客戶回應、信任／心防變化');
  await app.js(`const t=[...document.querySelectorAll('#tab-academy textarea,#tab-academy input[type=text],#tab-academy input:not([type])')].find(e=>e.offsetWidth);t.value='陳先生您好，我手上剛好有一組預算到位的買方，想約您明天下午看一下房子';t.dispatchEvent(new Event('input',{bubbles:true}));`);
  await app.shot('F05-ai-typing', '自己打字回應');
  await app.click('送出', { exact: true }); await app.wait(5000);
  await dump('after send');
  await app.shot('F06-ai-sent', '送出 → 客戶回應');
  await app.click('🎙️'); await app.wait(1000);
  await dump('mic');
  await app.shot('F07-ai-mic', '點 🎙️ 語音輸入');
  await app.click('結算並產出覆盤報告'); await app.wait(5000);
  await dump('review');
  await app.shot('F08-ai-review', '結算並產出覆盤報告');
};
