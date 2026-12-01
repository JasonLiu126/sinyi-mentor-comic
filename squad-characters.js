/* =========================================================
   開發與銷售夥伴（尋路者公會・萬境城）
   - 外型唯一基準：assets/squad/reference/squad-lineup-v1.png（由左到右）。不可重新設計。
   - 開發與銷售各有獨立的類型對照；既有收藏角色沿用原本資料。
   - 純資料檔：不讀寫 localStorage，不改任何既有狀態。
   ========================================================= */
const SQUAD_CHARACTERS = [
  {
    id: 'barlow', name: '巴洛', en: 'Barlow', animal: '熊',
    role: '社區經營', devCodes: ['A'],
    color: '#679348', colorInk: '#3E5E2A',
    trait: '穩重可靠，把一棟棟大樓當自己家照顧',
    lineupOrder: 1
  },
  {
    id: 'kiro', name: '奇洛', en: 'Kiro', animal: '狐狸',
    role: '商圈經營', devCodes: ['B'],
    color: '#F28B22', colorInk: '#A9550A',
    trait: '熱血外向，整條街的店家都叫得出名字',
    lineupOrder: 2
  },
  {
    id: 'lumi', name: '露米', en: 'Lumi', animal: '兔子',
    role: '人脈經營', devCodes: ['D', 'E'],
    color: '#DF709A', colorInk: '#9C3A62',
    trait: '溫暖貼心，記得每個人的近況與需要',
    lineupOrder: 3
  },
  {
    id: 'kiki', name: '琪克', en: 'Kiki', animal: '貓',
    role: '網路社群經營', devCodes: ['C'],
    color: '#8050CC', colorInk: '#4F2B8A',
    trait: '酷酷的創作派，用內容讓屋主主動找上門',
    lineupOrder: 4
  },
  {
    id: 'rex', name: '雷克', en: 'Rex', animal: '貓頭鷹',
    role: '市場物件經營', devCodes: ['F'],
    color: '#4386BC', colorInk: '#24557E',
    trait: '冷靜精準，從市場資訊裡找出值得追的物件',
    lineupOrder: 5
  }
];

// 《信義新星｜九位角色 Persona 手冊》第 5–6 頁，依銷售合圖由左至右排列。
const SQUAD_SALES_CHARACTERS = {
  A: {
    name: '岑朵', portraitX: '6%', color: '#556536',
    quote: '同一棟樓，兩個家庭在意的地方可能完全不同。',
    trait: '擅長把社區細節翻成買方看得懂的比較，熟悉的大樓卻容易講得太多。',
    guidance: '先問買方最在意哪兩件事，再比較大樓的格局、採光、動線和管理方式。'
  },
  B: {
    name: '阿拓', portraitX: '35%', color: '#a35019',
    quote: '你說想住安靜一點，那我們從車站走回去看看。',
    trait: '用買方的一天理解生活圈，有時太熱衷於自己喜歡的街區。',
    guidance: '從店家、鄰里和活動認識買方，再按需求實地比較通勤、採買和接送動線。'
  },
  C: {
    name: '沐可', portraitX: '64%', color: '#a03664',
    quote: '拍一趟從大門走到廚房，買方就知道這個格局適不適合他。',
    trait: '熱情、講求現場感，敢把物件缺點講清楚，有時太依賴畫面而漏問條件。',
    guidance: '用物件開箱呈現特色與限制，主動回覆尋屋貼文，再確認需求、安排帶看。'
  },
  D: {
    name: '溫叔', portraitX: '98%', color: '#794349',
    quote: '先問他現在怎麼想。上次的條件，不一定還作數。',
    trait: '耐心的配案老手，記得舊買方上次猶豫的原因，有時也太相信過去的印象。',
    guidance: '跟進親友、舊買方及帶看未購客，重新確認購屋需求與聯繫意願，再配案或轉介。'
  }
};

function squadForSalCode(code) {
  return Object.hasOwn(SQUAD_SALES_CHARACTERS, code) ? SQUAD_SALES_CHARACTERS[code] : null;
}

const SQUAD_WORLD = {
  city: '萬境城',          // 世界觀暫名
  guild: '尋路者公會',      // 世界觀暫名
  tagline: '和你的開發夥伴，一起出發！', // 開場標語（暫用）
  appName: '信義新星'       // APP 名稱不改
};

function squadById(id) {
  return SQUAD_CHARACTERS.find(c => c.id === id) || null;
}
// 開發類型代碼 → 夥伴；找不到時回傳 null（呼叫端自行略過，不硬套）
function squadForDevCode(code) {
  return SQUAD_CHARACTERS.find(c => c.devCodes.includes(code)) || null;
}
