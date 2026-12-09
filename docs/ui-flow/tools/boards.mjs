// 依區塊把 shots-full 的截圖排成「分支式」UI Flow 看板（HTML），再用 Chrome 輸出 PNG。
// 用法：node boards.mjs   → ../boards/<區>.html 與 ../boards/<區>.png
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const shotsDir = join(here, '..', 'shots-full');
const outDir = join(here, '..', 'boards');
mkdirSync(outDir, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// 版面尺寸
const TW = 240, TH = 520, CAP = 66, CARD_H = CAP + TH, GX = 160, GY = 150, PAD = 60, HEAD = 150;
const COLW = TW + GX, ROWH = CARD_H + GY;
const KIND = {
  page: ['頁面', '#2563eb'], popup: ['彈窗', '#ea580c'], state: ['狀態變化', '#0d9488'],
  toast: ['提示訊息', '#16a34a'], dev: ['開發用', '#6b7280'], stub: ['', '#334155'],
};

// n(id, 圖檔, 標題, 種類, 欄, 列, 警告)
const n = (id, shot, title, kind, c, r, warn) => ({ id, shot, title, kind, c, r, warn });
const s = (id, title, c, r) => ({ id, title, kind: 'stub', c, r });
const e = (from, to, label) => ({ from, to, label });

const BOARDS = {
  A: {
    title: 'A｜進入流程：開場 → 登入 → 適性測驗 → 夥伴揭曉 → 進主城',
    nodes: [
      n('A01', 'A01-splash', '開場', 'page', 0, 0),
      n('A02', 'A02-login', '登入', 'popup', 1, 0),
      n('A06', 'A06-quiz-intro', '測驗說明', 'page', 2, 0),
      n('A07', 'A07-q1-empty', '第 1 題（排序題，未作答）', 'page', 3, 0),
      n('A09', 'A09-q1-one', '排序題選 1 項（標第 1 名）', 'state', 4, 0),
      n('A10', 'A10-q1-two', '排序題選滿 2 項', 'state', 5, 0),
      n('A11', 'A11-q2', '第 2 題（出現「上一題」）', 'page', 6, 0),
      n('A04', 'A04-login-closed', '關掉登入 → 回開場', 'page', 0, 1),
      n('A03', 'A03-login-error', '帳號或密碼錯誤', 'toast', 1, 1),
      n('A08', 'A08-q1-warn', '沒作答就按下一題 → 提示', 'toast', 3, 1),
      n('A12', 'A12-q3-single', '第 3 題（單選題）', 'page', 6, 2),
      n('A13', 'A13-q3-single-picked', '單選題選取後', 'state', 5, 2),
      n('A14', 'A14-q5-multi', '第 5 題（複選題）', 'page', 4, 2),
      n('A15', 'A15-q5-multi-picked', '複選題選 2 項', 'state', 3, 2),
      n('A17', 'A17-q13-last', '第 13 題（最後一題）', 'page', 2, 2),
      n('A18', 'A18-q13-picked', '最後一題選完 → 按鈕變「查看測驗結果」', 'state', 1, 2),
      n('A19', 'A19-reveal', '夥伴揭曉（開發＋銷售兩位）', 'page', 0, 2),
      n('A20', 'A20-reveal-dev-intro', '開發夥伴介紹', 'popup', 0, 3),
      n('A21', 'A21-reveal-sal-intro', '銷售夥伴介紹', 'popup', 1, 3),
      n('A22', 'A22-change-dev', '更換開發夥伴（5 條開發路線）', 'popup', 2, 3),
      n('A23', 'A23-dev-changed', '換成奇洛 → 揭曉頁更新＋提示', 'state', 3, 3),
      n('A16', 'A16-back-q4', '回第 4 題（保留原答案）', 'page', 4, 1),
      n('A24', 'A24-change-sal', '更換銷售夥伴（4 位）', 'popup', 4, 3),
      n('A25', 'A25-back-to-q13', '回第 13 題', 'page', 5, 3),
      n('A26', 'A26-city-welcome', '進入主城（歡迎提示）', 'page', 6, 3),
    ],
    edges: [
      e('A01', 'A02', '開始冒險'), e('A02', 'A06', '輸入帳密 → 登入'), e('A06', 'A07', '開始測驗'),
      e('A07', 'A09', '點 1 個選項'), e('A09', 'A10', '再點 1 個'), e('A10', 'A11', '下一題'),
      e('A02', 'A04', '× 關閉'), e('A02', 'A03', '帳密錯誤'), e('A07', 'A08', '沒選就按下一題'),
      e('A11', 'A12', '下一題'), e('A12', 'A13', '點選項'), e('A13', 'A14', '下一題（到第 5 題）'),
      e('A14', 'A15', '點 2 個選項'), e('A15', 'A17', '一路作答到第 13 題'), e('A17', 'A18', '點選項'),
      e('A18', 'A19', '查看測驗結果'), e('A14', 'A16', '上一題'),
      e('A19', 'A20', '點開發夥伴'), e('A19', 'A21', '點銷售夥伴'), e('A19', 'A22', '更換（開發）'),
      e('A22', 'A23', '選一位'), e('A19', 'A24', '更換（銷售）'), e('A19', 'A25', '返回上一題'),
      e('A19', 'A26', '確認路線，進入主城'),
    ],
  },
  B: {
    title: 'B｜主城（Hub）：所有功能都從這裡進出',
    nodes: [
      n('B01', 'B01-city', '主城（沒有店長指派：任務列顯示系統任務）', 'page', 0, 0),
      n('B02', 'B02-city-assigned', '主城（有店長指派：告示板＋任務列優先顯示）', 'state', 1, 0),
      s('toC1', '→ C 冒險日誌\n直接開「店長指派」分頁', 2, 0),
      n('B03', 'B03-notice', '公會告示板 → 通知', 'popup', 0, 1),
      n('B04', 'B04-city-dev-intro', '開發夥伴角色介紹', 'popup', 1, 1),
      n('B05', 'B05-city-sal-intro', '銷售夥伴角色介紹', 'popup', 2, 1),
      n('B07', 'B07-journal-from-city', '冒險日誌（系統任務）', 'page', 3, 1),
      s('toE', '→ E 能力值', 4, 1),
      s('toD', '→ D 冒險地圖', 5, 1),
      s('toF', '→ F AI 對練', 6, 1),
    ],
    edges: [
      e('B01', 'B02', '店長派了任務後'), e('B02', 'toC1', '點任務列'),
      e('B01', 'B03', '點公會告示板'), e('B01', 'B04', '點左邊夥伴'), e('B01', 'B05', '點右邊夥伴'),
      e('B01', 'B07', '點任務列'), e('B01', 'toE', '點「能力值」'), e('B01', 'toD', '點「地圖」'),
      e('B01', 'toF', '點「AI 對練」'),
    ],
  },
  C: {
    title: 'C｜冒險日誌：系統任務／店長指派兩個分頁、篩選、任務詳情與回報',
    nodes: [
      n('C04', 'C14-journal-pending', '系統任務分頁（進行中 5／5，完成會自動補）', 'page', 0, 0),
      n('C07', 'C07-task-map', '地圖任務 → 直接打開社區勘查', 'page', 1, 0),
      s('toD7', '→ D 社區勘查', 2, 0),
      n('C05', 'C05-filter-dev', '篩選「開發」', 'state', 0, 1),
      n('C06', 'C06-filter-common', '篩選「基本功」', 'state', 1, 1),
      n('C10', 'C10-task-auto', '日報表判定任務（自動完成）', 'popup', 2, 1),
      n('C11', 'C11-task-report', '文字回報任務（送店長審核）', 'popup', 3, 1),
      n('C13', 'C13-assigned-empty', '店長指派分頁（沒有任務）', 'state', 4, 1),
      s('fromB2', '主城任務列\n（有店長指派時）', 0, 2),
      n('C01', 'C01-journal-assigned', '直接開「店長指派」分頁', 'page', 1, 2),
      n('C02', 'C02-assigned-report', '展開「用文字回報成果」並填寫', 'state', 2, 2),
      n('C03', 'C03-assigned-sent', '送交 → 審核中', 'state', 3, 2),
      n('B08', 'B08-city-after-sent', '回主城', 'page', 4, 2),
    ],
    edges: [
      e('C04', 'C07', '點地圖任務卡'), e('C07', 'toD7', ''),
      e('C04', 'C05', '篩選「開發」'), e('C04', 'C06', '篩選「基本功」'), e('C04', 'C10', '點日報表任務'),
      e('C04', 'C11', '點回報任務'), e('C04', 'C13', '點「店長指派」'),
      e('fromB2', 'C01', '點'), e('C01', 'C02', '用文字回報成果'), e('C02', 'C03', '送交店長審核'),
      e('C03', 'B08', '← 主城'),
    ],
  },
  D: {
    title: 'D｜冒險地圖與社區勘查（情報拼圖）',
    nodes: [
      s('fromB', '主城「地圖」', 0, 0),
      n('D01', 'D01-map', '冒險地圖', 'page', 1, 0),
      n('D02', 'D02-map-building', '點其他大樓 → 下方換成該社區', 'state', 2, 0),
      n('D03', 'D03-map-listing', '展開「在售案源」', 'state', 3, 0),
      n('D04', 'D04-map-search', '搜尋 → 找到並選取', 'state', 1, 1),
      n('D05', 'D05-map-search-none', '搜尋查無結果 → 提示', 'toast', 2, 1),
      n('D06', 'D06-map-google-setting', 'Google 地圖設定（正式版不出現）', 'dev', 3, 1),
      s('fromC', '日誌地圖任務卡', 0, 2),
      n('D07', 'D07-survey', '社區勘查（情報拼圖 0/9）', 'page', 1, 2),
      n('D09', 'D09-survey-keypad', '數字鍵輸入（屋齡）', 'state', 2, 2),
      n('D10', 'D10-survey-next', '拼圖亮一塊、換下一題', 'state', 3, 2),
      n('D11', 'D11-survey-save', '暫存 → 提示', 'toast', 4, 2),
      n('D08', 'D08-survey-submit-empty', '沒填齊就送 → 提示還差幾塊', 'toast', 1, 3),
      n('D12', 'D12-survey-tab-trend', '「行情走勢」（審核通過前上鎖）', 'state', 5, 3),
      n('D13', 'D13-survey-tab-detail', '「社區詳情」（審核通過前上鎖）', 'state', 6, 3),
      n('D14', 'D14-survey-tab-target', '「目標物件」', 'state', 7, 3),
      n('D15', 'D15-survey-text-piece', '第 7～9 塊是文字題', 'state', 0, 4),
      n('D16', 'D16-survey-full', '9 塊填齊', 'state', 1, 4),
      n('D17', 'D17-survey-submitted', '送出 → 蓋「鑑定中」＋更新鑑定狀態', 'toast', 2, 4),
      n('D18', 'D18-survey-back', '回冒險地圖', 'page', 3, 4),
      n('C14', 'C14-journal-pending', '回日誌：地圖任務累計已核可地標', 'page', 2, 5),
    ],
    edges: [
      e('fromB', 'D01', '點'), e('D01', 'D02', '點其他大樓'), e('D02', 'D03', '點「在售案源」'),
      e('D01', 'D04', '輸入社區 → 查詢'), e('D01', 'D05', '查不到的關鍵字'), e('D01', 'D06', '點「Google 地圖設定」'),
      e('fromC', 'D07', '點'), e('D07', 'D09', '按數字鍵'), e('D09', 'D10', '✓ 下一塊'), e('D10', 'D11', '暫存'),
      e('D07', 'D08', '交給公會長鑑定'), e('D07', 'D12', '點分頁'), e('D07', 'D13', '點分頁'), e('D07', 'D14', '點分頁'),
      e('D10', 'D15', '數字題填完'), e('D15', 'D16', '打字 → ✓ 下一塊'), e('D16', 'D17', '交給公會長鑑定'),
      e('D17', 'D18', '‹ 返回'), e('D17', 'C14', '← 主城 → 任務'),
    ],
  },
  E: {
    title: 'E｜能力值：四個分類、技能說明、可練任務一鍵前往',
    nodes: [
      s('fromB', '主城「能力值」', 0, 0),
      n('E01', 'E01-profile', '能力值（綜合：三條路線）', 'page', 1, 0),
      n('E04', 'E04-lane-dev', '點「開發」→ 開發技能格', 'state', 2, 0),
      n('E03', 'E03-skill-bubble', '點技能 → 說明＋可練這項的任務', 'state', 3, 0),
      n('E06', 'E06-task-detail', '點系統任務 → 任務詳情', 'popup', 4, 0),
      n('E07', 'E07-back-handbook', '✕ → 留在能力值', 'page', 5, 0),
      n('E02', 'E02-lane-pro', '點「專業」→ 專業技能格', 'state', 1, 1),
      n('E05', 'E05-lane-sal', '點「銷售」→ 銷售技能格', 'state', 2, 1),
      n('E08', 'E08-task-map', '點地圖任務 → 社區勘查', 'page', 4, 1),
      s('toC', '店長指派任務 → C 日誌「店長指派」\n（左上角變「← 能力值」）', 5, 1),
    ],
    edges: [
      e('fromB', 'E01', '點'), e('E01', 'E04', '「開發」'), e('E04', 'E03', '點技能格'), e('E03', 'E06', '點系統任務'),
      e('E06', 'E07', '✕'), e('E01', 'E02', '「專業」'), e('E01', 'E05', '「銷售」'), e('E03', 'E08', '點地圖任務'),
      e('E03', 'toC', '點店長指派任務'),
    ],
  },
  F: {
    title: 'F｜AI 對練：對戰卡 → 調整設定 → 滿版對話（GPT）→ 覆盤 → 領獎勵',
    nodes: [
      s('fromB', '主城「AI 對練」', 0, 0),
      n('F01', 'F01-ai-setup', '對戰卡（人像、情境、任務、個性）', 'page', 1, 0),
      n('F09', 'F09-ai-chat', '滿版對話（對手開場）', 'page', 2, 0),
      n('F10', 'F10-ai-typing', '自己打字', 'state', 3, 0),
      n('F11', 'F11-ai-thinking', '對手輸入中', 'state', 4, 0),
      n('F12', 'F12-ai-reply', 'GPT 回覆、心防變化', 'state', 5, 0),
      n('F15', 'F15-ai-review-loading', '覆盤（店長評分中，只顯示載入卡）', 'popup', 6, 0),
      n('F16', 'F16-ai-review', '覆盤報告（GPT 評分）', 'popup', 7, 0),
      n('F18', 'F18-ai-claimed', '回設定＋獲得提示', 'toast', 8, 0),
      n('F19', 'F19-city-after-ai', '回主城（金幣更新）', 'page', 9, 0),
      n('F02', 'F02-ai-config', '展開設定（4 步）', 'state', 1, 1),
      n('F13', 'F13-ai-mic', '語音輸入', 'state', 3, 1),
      n('F14', 'F14-ai-back-setup', '頂欄返回 → 回設定', 'page', 4, 1),
      n('F17', 'F17-ai-review-demo', '展開「看示範招式」', 'state', 7, 1),
      n('F03', 'F03-ai-pick-foe', '① 換對手 → 對戰卡更新', 'state', 0, 2),
      n('F04', 'F04-ai-custom-tag', '② 某一組「＋ 自訂」', 'state', 1, 2),
      n('F05', 'F05-ai-custom-tag-added', '自訂個性加在該組', 'state', 2, 2),
      n('F06', 'F06-ai-custom-goal', '③ 自訂練習目標', 'state', 3, 2),
      n('F07', 'F07-ai-property', '④ 物編帶入物件', 'state', 4, 2),
      n('F08', 'F08-ai-collapse', '收起 → 對戰卡顯示新設定', 'state', 5, 2),
    ],
    edges: [
      e('fromB', 'F01', '點'), e('F01', 'F09', '出陣！開始對練'), e('F09', 'F10', '打字'), e('F10', 'F11', '送出'),
      e('F11', 'F12', '等 GPT 回覆'), e('F12', 'F15', '結算並產出覆盤報告'), e('F15', 'F16', '評分完成'),
      e('F16', 'F18', '領取戰力經驗值並返回'), e('F18', 'F19', '← 主城'),
      e('F01', 'F02', '調整 ▼'), e('F09', 'F13', '點麥克風'), e('F09', 'F14', '頂欄 ‹'), e('F16', 'F17', '看示範招式'),
      e('F02', 'F03', '點對手卡'), e('F02', 'F04', '＋ 自訂'), e('F04', 'F05', '加入'), e('F02', 'F06', '自訂目標'),
      e('F02', 'F07', '輸入物編 → 帶入'), e('F02', 'F08', '收起 ▲'),
    ],
  },
};

// 每條箭頭是從哪個按鈕點出去的（截圖時記錄在 shots-full/_hits.json）
const HITS = {
  A: { 'A01>A02': '開始冒險', 'A02>A06': '登入', 'A06>A07': '開始測驗', 'A07>A09': [19, 290, 337, 67], 'A09>A10': '選項2', 'A10>A11': '下一題',
    'A02>A04': [301, 223, 36, 36], 'A02>A03': '登入', 'A07>A08': '下一題', 'A11>A12': '下一題', 'A12>A13': '選項', 'A13>A14': '下一題',
    'A14>A15': '選項', 'A17>A18': '選項', 'A18>A19': '查看測驗結果', 'A14>A16': '上一題',
    'A19>A20': '開發 巴洛 社區經營型', 'A19>A21': '銷售 岑朵 社區經營型', 'A19>A22': '更換開發夥伴', 'A22>A23': '奇洛',
    'A19>A24': '更換銷售夥伴', 'A19>A25': '返回上一題', 'A19>A26': '確認路線，進入主城' },
  B: { 'B01>B03': '公會告示板', 'B01>B04': [80, 505, 110, 165], 'B01>B05': [197, 510, 115, 160], 'B01>B07': '任務',
    'B01>toE': '能力值', 'B01>toD': '地圖', 'B01>toF': 'AI 對練', 'B02>toC1': '任務' },
  C: { 'C04>C07': [19, 300, 337, 96], 'C04>C05': [93, 252, 66, 36], 'C04>C06': [240, 252, 81, 36], 'C04>C10': [19, 622, 337, 96], 'C04>C11': [19, 407, 337, 96], 'C04>C13': [190, 128, 166, 50],
    'C01>C02': '用文字回報成果', 'C02>C03': '送交店長審核', 'C03>B08': '主城' },
  D: { 'D01>D02': '新世界', 'D02>D03': '在售案源', 'D01>D04': '查詢', 'D01>D05': '查詢', 'D01>D06': [29, 744, 317, 22],
    'D07>D09': [85, 470, 45, 38], 'D09>D10': '✓ 下一塊', 'D10>D11': '暫存', 'D07>D08': [122, 647, 236, 51], 'D07>D12': [107, 102, 78, 41],
    'D07>D13': [192, 102, 76, 41], 'D07>D14': [275, 102, 78, 41], 'D15>D16': '✓ 下一塊', 'D16>D17': '交給公會長鑑定', 'D17>D18': '‹', 'D17>C14': '← 主城' },
  E: { 'E01>E04': '開發', 'E04>E03': '技能格', 'E03>E06': '可練任務', 'E06>E07': '✕', 'E01>E02': '專業', 'E01>E05': '銷售', 'E03>E08': '地圖任務' },
  F: { 'F01>F09': [19, 585, 337, 56], 'F10>F11': '送出', 'F12>F15': '結算並產出覆盤報告', 'F16>F18': '領取戰力經驗值並返回', 'F18>F19': '← 主城',
    'F01>F02': '調整', 'F09>F13': '語音輸入', 'F09>F14': '返回', 'F16>F17': '看示範招式', 'F02>F03': '林小姐', 'F02>F04': '＋ 自訂',
    'F04>F05': '加入', 'F02>F06': '自訂目標', 'F02>F07': '帶入', 'F02>F08': '收起' },
};
const hitsFile = join(shotsDir, '_hits.json');
const HITLOG = existsSync(hitsFile) ? JSON.parse(readFileSync(hitsFile, 'utf8')) : [];
const VW = 375, VH = 812;
function findHit(shot, text) {
  const ok = h => h.text === text && h.w > 0 && h.y >= 0 && (h.y + Math.min(h.h, 60) <= VH || h.y + h.h / 2 + 40 <= VH);
  return HITLOG.find(h => h.shot === shot && ok(h)) || [...HITLOG].reverse().find(ok);
}

const CHECK = [];
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const STUB_H = 96;

function build(key, b) {
  const byId = Object.fromEntries(b.nodes.map(x => [x.id, x]));
  const cols = Math.max(...b.nodes.map(x => x.c)) + 1, rows = Math.max(...b.nodes.map(x => x.r)) + 1;
  const W = PAD * 2 + cols * COLW - GX, H = HEAD + PAD + rows * ROWH - GY + PAD;
  const X = nd => PAD + nd.c * COLW, Y = nd => HEAD + nd.r * ROWH;
  const midY = nd => Y(nd) + CAP + 170; // 左右箭頭的高度
  const top = nd => nd.kind === 'stub' ? midY(nd) - STUB_H / 2 : Y(nd);
  const bottom = nd => nd.kind === 'stub' ? midY(nd) + STUB_H / 2 : Y(nd) + CARD_H;
  let svg = '', labels = '', cards = '', boxes = '';
  const outN = {}; for (const ed of b.edges) outN[ed.from] = (outN[ed.from] || 0) + 1;
  const isHub = id => outN[id] >= 4 && byId[id].kind !== 'stub'; const hubSeq = {}; const pills = {};
  const SC = (TH - 6) / VH, OX = 3 + (TW - 6 - VW * SC) / 2, OY = CAP + 3;
  const sideCount = {}, missing = [];
  const hot = ed => {
    const a = byId[ed.from]; const text = HITS[key]?.[ed.from + '>' + ed.to];
    if (!text || a.kind === 'stub') return null;
    const h = Array.isArray(text) ? { x: text[0], y: text[1], w: text[2], h: text[3] } : findHit(a.shot, text); if (!h) { missing.push(ed.from + '>' + ed.to + ' ' + text); return null; }
    CHECK.push({ key, edge: ed.from + '>' + ed.to, label: ed.label, shot: a.shot, toShot: byId[ed.to].shot, h, src: Array.isArray(text) ? 'manual' : (h.shot || 'null') });
    const bh = Array.isArray(text) ? h.h : Math.min(h.h, 80), by = h.y + (h.h - bh) / 2; // 很高的元素（例如夥伴人像）框中間那段
    return { manual: Array.isArray(text), x1: X(a) + OX + h.x * SC, y1: Y(a) + OY + by * SC, x2: X(a) + OX + (h.x + h.w) * SC, y2: Y(a) + OY + (by + bh) * SC };
  };
  // 每個來源往下的分支共用一條「匯流線」，同一列的不同來源錯開高度
  const laneIdx = {}; const laneCount = {};
  for (const ed of b.edges) {
    const a = byId[ed.from], t = byId[ed.to];
    if (t.r !== a.r && !(ed.from in laneIdx)) { laneCount[a.r] = (laneCount[a.r] || 0); laneIdx[ed.from] = laneCount[a.r]++; }
  }
  for (const ed of b.edges) {
    const a = byId[ed.from], t = byId[ed.to];
    if (!a || !t) throw new Error(key + ' 缺節點 ' + ed.from + '→' + ed.to);
    let d, lx, ly; const hp = hot(ed);
    if (isHub(ed.from) && hp) { // 一頁拉出很多條：不畫線，紅框標編號，結果畫面上方掛「從哪裡點什麼」
      const no = hubSeq[ed.from] = (hubSeq[ed.from] || 0) + 1;
      if (hp) {
        boxes += `<rect x="${hp.x1 - 3}" y="${hp.y1 - 3}" width="${hp.x2 - hp.x1 + 6}" height="${hp.y2 - hp.y1 + 6}" rx="7" class="hot"/>`;
        labels += `<div class="no" style="left:${hp.manual ? (hp.x1 + hp.x2) / 2 : hp.x2 - 2}px;top:${hp.y1 - 2}px">${no}</div>`;
      }
      (pills[ed.to] ||= []).push(`<span class="nob">${no}</span>從 <b>${ed.from}</b>：${esc(ed.label)}`);
      continue;
    }
    if (hp) {
      const k = ed.from + '|' + ed.to;
      if (!boxes.includes(`data-k="${hp.x1},${hp.y1}"`)) boxes += `<rect data-k="${hp.x1},${hp.y1}" x="${hp.x1 - 3}" y="${hp.y1 - 3}" width="${hp.x2 - hp.x1 + 6}" height="${hp.y2 - hp.y1 + 6}" rx="7" class="hot"/>`;
      const hy = (hp.y1 + hp.y2) / 2;
      if (t.r === a.r) {
        const right = t.c > a.c; const gx = right ? X(a) + TW + GX / 2 : X(a) - GX / 2; const ty = midY(t);
        const nearRight = (hp.x1 + hp.x2) / 2 > X(a) + TW / 2; const wide = hp.x2 - hp.x1 > TW * 0.6;
        if (wide || nearRight === right) d = right ? `M${hp.x2 + 3},${hy} H${gx} V${ty} H${X(t)}` : `M${hp.x1 - 3},${hy} H${gx} V${ty} H${X(t) + TW}`;
        else { // 按鈕在反方向那一側：先從近的那邊出去，繞到卡片下方再過去
          const sx = nearRight ? X(a) + TW + 14 : X(a) - 14, by = Y(a) + CARD_H + 12;
          d = `M${nearRight ? hp.x2 + 3 : hp.x1 - 3},${hy} H${sx} V${by} H${gx} V${ty} H${right ? X(t) : X(t) + TW}`;
        }
        lx = gx; ly = ty;
      } else {
        const leftSide = (hp.x1 + hp.x2) / 2 < X(a) + TW / 2;
        const sk = ed.from + (leftSide ? 'L' : 'R'); const n = sideCount[sk] = (sideCount[sk] ?? -1) + 1;
        const sx = leftSide ? X(a) - 18 - n * 10 : X(a) + TW + 18 + n * 10;
        const tx = X(t) + TW / 2;
        if (t.r < a.r) { const lane = Y(a) - 26 - laneIdx[ed.from] * 16; d = `M${leftSide ? hp.x1 - 3 : hp.x2 + 3},${hy} H${sx} V${lane} H${tx} V${bottom(t)}`; lx = tx; ly = bottom(t) + 44; }
        else { const lane = Y(a) + CARD_H + 26 + laneIdx[ed.from] * 16; d = `M${leftSide ? hp.x1 - 3 : hp.x2 + 3},${hy} H${sx} V${lane} H${tx} V${top(t)}`; lx = tx; ly = top(t) - 44; }
      }
    } else if (t.r === a.r) {
      const y = midY(a); const right = t.c > a.c;
      const x1 = right ? X(a) + TW : X(a), x2 = right ? X(t) : X(t) + TW;
      d = `M${x1},${y} H${x2}`; lx = (x1 + x2) / 2; ly = y;
    } else if (t.r < a.r) {
      const sx = X(a) + TW / 2, tx = X(t) + TW / 2;
      const lane = Y(a) - 26 - laneIdx[ed.from] * 16;
      d = `M${sx},${top(a)} V${lane} H${tx} V${bottom(t)}`; lx = tx; ly = bottom(t) + 44;
    } else {
      const sx = X(a) + TW / 2, tx = X(t) + TW / 2;
      const lane = Y(a) + CARD_H + 26 + laneIdx[ed.from] * 16;
      d = `M${sx},${bottom(a)} V${lane} H${tx} V${top(t)}`; lx = tx; ly = top(t) - 44;
    }
    svg += `<path d="${d}" class="ln"/>`;
    labels += `<div class="lb" style="left:${lx}px;top:${ly}px">${esc(ed.label)}</div>`;
  }
  for (const nd of b.nodes) {
    const [tag, color] = KIND[nd.kind];
    if (pills[nd.id]) cards += `<div class="pill" style="left:${X(nd)}px;top:${top(nd) - 6}px;transform:translateY(-100%)">${pills[nd.id].join('<br>')}</div>`;
    if (nd.kind === 'stub') {
      cards += `<div class="stub" style="left:${X(nd)}px;top:${top(nd)}px;height:${STUB_H}px">${esc(nd.title).replace(/\n/g, '<br>')}</div>`;
      continue;
    }
    if (!existsSync(join(shotsDir, nd.shot + '.jpg'))) throw new Error('缺截圖 ' + nd.shot);
    cards += `<div class="card${nd.kind === 'dev' ? ' dev' : ''}" style="left:${X(nd)}px;top:${Y(nd)}px">
      <div class="cap"><span class="id">${nd.id}</span><span class="tag" style="background:${color}">${tag}</span><div class="tt">${esc(nd.title)}</div></div>
      <div class="ph"><img src="${pathToFileURL(join(shotsDir, nd.shot + '.jpg')).href}">${nd.warn ? `<div class="warn">⚠ ${esc(nd.warn)}</div>` : ''}</div></div>`;
  }
  const legend = Object.entries(KIND).filter(([k]) => k !== 'stub').map(([, [t, c]]) => `<span class="lg"><i style="background:${c}"></i>${t}</span>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;width:${W}px;height:${H}px;background:#f1f5f9;font-family:"Microsoft JhengHei","Noto Sans TC",sans-serif;position:relative}
  h1{position:absolute;left:${PAD}px;top:28px;margin:0;font-size:34px;color:#0f172a}
  .sub{position:absolute;left:${PAD}px;top:86px;font-size:17px;color:#475569}
  .lg{display:inline-flex;align-items:center;margin-right:18px}.lg i{width:14px;height:14px;border-radius:3px;margin-right:6px;display:inline-block}
  svg{position:absolute;left:0;top:0}.ln{fill:none;stroke:#475569;stroke-width:2.5;marker-end:url(#ar)}.hot{fill:rgba(220,38,38,.08);stroke:#dc2626;stroke-width:3}
  .card{position:absolute;width:${TW}px}.cap{height:${CAP}px;font-size:14px;line-height:1.3}
  .id{font-weight:800;color:#0f172a;margin-right:6px;font-size:15px}.tag{color:#fff;border-radius:4px;padding:1px 6px;font-size:12px;vertical-align:1px}
  .tt{color:#1e293b;margin-top:4px;font-size:14px;font-weight:600}
  .ph{position:relative;width:${TW}px;height:${TH}px;border-radius:14px;overflow:hidden;border:3px solid #0f172a;box-shadow:0 6px 16px rgba(15,23,42,.18);background:#fff}
  .ph img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
  .dev .ph{border:3px dashed #6b7280;opacity:.8}
  .warn{position:absolute;left:0;right:0;bottom:0;background:#dc2626;color:#fff;font-size:13px;font-weight:700;padding:6px 8px;line-height:1.3}
  .stub{position:absolute;width:${TW}px;border:2px dashed #334155;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;color:#334155;font-size:16px;line-height:1.4}
  .no{position:absolute;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:50%;background:#dc2626;color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4)}
  .pill{position:absolute;width:${TW}px;font-size:14px;font-weight:700;color:#991b1b;line-height:1.5}.nob{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#dc2626;color:#fff;align-items:center;justify-content:center;font-size:13px;margin-right:5px;vertical-align:-4px}
  .lb{position:absolute;transform:translate(-50%,-50%);background:#fff;border:1.5px solid #94a3b8;border-radius:8px;padding:3px 8px;font-size:13px;font-weight:700;color:#0f172a;max-width:${GX - 14}px;text-align:center;line-height:1.3;white-space:normal}
  </style><body><h1>${esc(b.title)}</h1>
  <div class="sub">紅框＝點的按鈕，箭頭從按鈕拉到點完的畫面；同一頁按鈕很多時改用編號：紅框 ③ → 結果畫面上方「③ 從 A19：…」　｜　${legend}<span class="lg">⚠ 紅條＝目前 Prototype 待修正</span></div>
  <svg class="over" width="${W}" height="${H}"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#64748b"/></marker></defs></svg>
  ${cards}<svg class="over" width="${W}" height="${H}"><defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626"/></marker></defs>${svg}${boxes}</svg>${labels}</body>`;
  if (missing.length) console.log('  沒有按鈕位置（從卡片邊緣拉線）：' + missing.join('；'));
  const file = join(outDir, key + '.html');
  writeFileSync(file, html);
  const png = join(outDir, key + '.png');
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=${W},${H}`, '--allow-file-access-from-files', `--screenshot=${png}`, pathToFileURL(file).href], { stdio: 'ignore' });
  console.log(key, W + '×' + H, png);
}

const only = process.argv[2];
for (const [k, b] of Object.entries(BOARDS)) if (!only || only.includes(k)) build(k, b);
if (process.env.CHECK) { // 檢查用：每條箭頭的來源截圖＋紅框，旁邊放點完的畫面
  const img = sh => sh ? pathToFileURL(join(shotsDir, sh + '.jpg')).href : '';
  for (let pg = 0; pg * 12 < CHECK.length; pg++) {
  const part = CHECK.slice(pg * 12, pg * 12 + 12);
  const html = '<!doctype html><meta charset=utf-8><style>body{margin:0;font:14px sans-serif;display:flex;flex-wrap:wrap;width:1600px}.c{width:400px;height:440px;padding:6px;box-sizing:border-box}.p{position:relative;width:187px;height:406px;display:inline-block;margin-right:4px}.p img{width:187px;height:406px}.b{position:absolute;border:3px solid red}</style>' +
    part.map(c =>`<div class=c><b>${c.edge}</b> ${esc(c.label)} <small>(${c.src})</small><br><div class=p><img src="${img(c.shot)}"><div class=b style="left:${c.h.x / 2 - 3}px;top:${(c.h.y + (c.h.h - Math.min(c.h.h, 80)) / 2) / 2 - 3}px;width:${c.h.w / 2}px;height:${Math.min(c.h.h, 80) / 2}px"></div></div><div class=p><img src="${img(c.toShot)}"></div></div>`).join('');
  const f = join(outDir, '_check.html'); writeFileSync(f, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--window-size=1600,1320`, '--allow-file-access-from-files', `--screenshot=${join(outDir, '_check-' + pg + '.png')}`, pathToFileURL(f).href], { stdio: 'ignore' });
  }
  console.log('check', CHECK.length);
}
