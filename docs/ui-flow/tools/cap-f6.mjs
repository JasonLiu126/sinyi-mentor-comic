import { toCity, dumper } from './helpers.mjs';
export default async app => {
  const dump = dumper(app);
  await toCity(app);
  await app.click('AI 對練', { sel: '[data-city-action]' }); await app.wait(1000);
  await app.click('換對手');
  await app.click('語音對練');
  await app.click('出陣'); await app.wait(3000);
  await dump('voice battle');
  await app.shot('F27-ai-voice-chat', '語音對練模式 → 出陣');
};
