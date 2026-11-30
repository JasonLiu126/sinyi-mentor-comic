/* =========================================================
   五位原創開發夥伴（尋路者公會・萬境城）
   - 外型唯一基準：assets/squad/reference/squad-lineup-v1.png（由左到右）。不可重新設計。
   - 只對應「開發類型」（devStyleDefinitions 的 A／B／C／D／F），
     不套用到銷售路線，也不取代既有主管、超業、傳承收藏 IP。漫畫版（2026-11-30）已移除舊 V4 職業角色，開發類型一律顯示對應夥伴。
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
