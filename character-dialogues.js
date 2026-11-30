/* =========================================================
   開發夥伴對話模板（暫定）
   - 依角色定位撰寫的簡短台詞，待 PO 以 Character Bible 正式台詞替換。
   - {name}＝新人暱稱、{target}＝目標社區、{quest}＝主線任務、{count}＝件數。
   - 只用於畫面文字，不影響任何計分或任務規則。
   ========================================================= */
const SQUAD_DIALOGUE_STATUS = 'draft'; // draft＝暫定台詞

const SQUAD_DIALOGUES = {
  barlow: {
    result: ['交給我吧！我們一棟一棟把社區顧好，住戶有事第一個就會想到你。'],
    greet: ['早啊，{name}！今天也去跟管理員打聲招呼吧。', '社區經營靠的是天天見面，我陪你。'],
    quest: ['「{quest}」還沒完成，我們一起把它搞定！'],
    target: ['今天去 {target} 走走，看看有什麼新動靜。'],
    manager: ['公會長貼了 {count} 張懸賞單，先看看吧！'],
    done: ['主線都完成了，幹得好！明天繼續守住社區。']
  },
  kiro: {
    result: ['太好了，就是你！整條街都是我們的舞台，走，去認識店家！'],
    greet: ['嘿 {name}！街上的老闆們都在等你喔！', '多走一條街，就多一個機會！'],
    quest: ['「{quest}」衝一波！我已經熱身好了。'],
    target: ['{target} 附近的商圈，今天就去繞一圈！'],
    manager: ['公會長派了 {count} 個任務，搶先完成它！'],
    done: ['主線全破！今天的街道是我們的！']
  },
  lumi: {
    result: ['找到你了！我們從身邊的人開始，好好關心每一位朋友吧。'],
    greet: ['{name}，今天想關心哪一位朋友呢？', '一通問候，也是一份心意喔。'],
    quest: ['「{quest}」別忘了，我幫你記著呢。'],
    target: ['也可以約住在 {target} 附近的朋友聊聊近況。'],
    manager: ['公會長留了 {count} 個任務給你，一起看看。'],
    done: ['主線都完成了！記得也關心一下自己喔。']
  },
  kiki: {
    result: ['嗯，品味不錯。一起把內容做好，讓屋主自己來找你。'],
    greet: ['{name}，今天發什麼？我有點子了。', '一篇好內容，比十通電話還有用。'],
    quest: ['「{quest}」先處理掉，再來拍素材。'],
    target: ['{target} 的生活感，很適合拍成短影音。'],
    manager: ['有 {count} 個公會長任務，先清掉吧。'],
    done: ['主線清空，可以專心經營內容了。']
  },
  rex: {
    result: ['資料顯示，我們很合拍。先找出最值得追的物件，再精準出手。'],
    greet: ['{name}，今天的市場資訊我整理好了。', '先查證，再行動。'],
    quest: ['「{quest}」是目前優先度最高的事項。'],
    target: ['建議先比對 {target} 周邊的在售物件。'],
    manager: ['公會長指派 {count} 件，依序處理效率最高。'],
    done: ['主線完成率 100%，非常好。']
  }
};

// 取得一句台詞：kind 無資料時退回 greet；vars 代入 {xxx}
function squadLine(characterId, kind, vars = {}, index = 0) {
  const set = SQUAD_DIALOGUES[characterId];
  if (!set) return '';
  const list = set[kind] && set[kind].length ? set[kind] : set.greet;
  const text = list[Math.abs(index) % list.length];
  return text.replace(/\{(\w+)\}/g, (m, key) => (vars[key] !== undefined && vars[key] !== '' ? String(vars[key]) : m === '{name}' ? '新星' : ''));
}
