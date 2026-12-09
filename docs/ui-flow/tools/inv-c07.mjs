import { toCity } from './helpers.mjs';
export default async app => {
  await toCity(app);
  await app.click('任務', { sel: '[data-city-action]' });
  console.log(await app.eval(`const d=[...document.querySelectorAll('#tab-tasks details.v4-journal-panel')].find(x=>x.querySelector('summary').innerText.startsWith('社區勘查'));d.open=true;await new Promise(r=>setTimeout(r,300));const t=document.getElementById('fl-community-task');const r=t.getBoundingClientRect();const s=getComputedStyle(t);return 'inPanel='+d.contains(t)+' rect='+[r.top,r.height,r.width]+' disp='+s.display+' vis='+s.visibility+' op='+s.opacity+' panelH='+d.getBoundingClientRect().height+' html='+d.innerHTML.slice(0,600)`));
};
