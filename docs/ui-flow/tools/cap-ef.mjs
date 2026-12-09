import { toCity, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('能力值', { sel: '[data-city-action]' }); await app.wait(1000);
  await dump('profile');
  await app.shot('E01-profile', '主城「能力值」→ 能力值（綜合）');
  for (const [t, c] of [['專業', 'E02-tile-pro'], ['開發', 'E03-tile-dev'], ['銷售', 'E04-tile-sal']]) {
    await app.click(t, { exact: true, sel: '#tab-handbook button,#tab-handbook [onclick],#tab-handbook [role=button]' });
    await app.shot(c, '點「' + t + '」能力格');
  }
  for (const [t, c] of [['開發天賦', 'E05-talent-dev'], ['銷售天賦', 'E06-talent-sal'], ['專業天賦', 'E07-talent-pro']]) {
    await app.click(t, { exact: true });
    await app.js(`const b=[...document.querySelectorAll('#tab-handbook button')].find(x=>x.innerText.trim()==='${t}');b&&b.scrollIntoView({block:'start'})`);
    await app.shot(c, '天賦分頁：' + t);
  }
  await dump('talent');
  await app.click('← 主城');
  await app.click('AI 對練', { sel: '[data-city-action]' }); await app.wait(1000);
  await dump('ai setup');
  await app.shot('F01-ai-setup', '主城「AI 對練」→ 對練設定');
  await app.click('換對手');
  await app.shot('F02-ai-swap', '換對手 ⇄ → 換一位客戶');
  await app.click('出陣');
  await app.wait(2500);
  await dump('ai chat');
  await app.shot('F03-ai-chat', '⚔ 出陣！→ 對話開始');
};
