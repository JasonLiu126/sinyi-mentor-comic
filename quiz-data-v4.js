/* =========================================================
   適性測驗題庫預設值（v1 定版，13 題；新人 APP 與 PM 後台共用）
   - PM 在後台修改題目與選項 → 送 PO 核准 → 核准後新開始作答的新人使用新版
   - 計分方式與同分順序固定在 app.js（判斷規則 B-07），不開放修改
   - 選項 rawText 結尾「（對應：X）」標示代表的類型，前端顯示前會去掉
   ========================================================= */
const V4C_BASE_QUIZ = [
  { id: 1, part: 'dev', facet: 'start', type: 'top2', targetCount: 2, category: '找屋主｜最想先試的做法【選前 2 名】',
    title: '你剛到分店第一週，店長請你開始找屋主。下面 5 種做法，你最想先試哪 2 種？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', rawText: '選 1～2 棟大樓，每天去跟管理員打招呼、投社區信箱（對應：社區）' },
      { key: 'B', rawText: '在分店附近的街上一家一家拜訪店家、里長與鄰居（對應：商圈）' },
      { key: 'C', rawText: '在地方社團發文、拍短影片，讓屋主主動私訊你（對應：網路社群）' },
      { key: 'D', rawText: '聯絡已經認識你或公司的人（親友、舊客戶），問問有沒有賣房打算（對應：人脈）' },
      { key: 'F', rawText: '找網路或路上的自售、同業在賣的房子，查到地址後去拜訪屋主（對應：市場物件）' }
    ] },
  { id: 2, part: 'dev', facet: 'cost', type: 'top2', targetCount: 2, category: '找屋主｜最能接受的辛苦【選前 2 名】',
    title: '每種找屋主的方法都有辛苦的地方。假設你跑了一個月還沒簽到委託，下面哪 2 種情況你最能接受、還願意繼續做下去？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', rawText: '每天到同一棟大樓報到，管理員一直對你很冷淡（對應：社區）' },
      { key: 'B', rawText: '每天在街上拜訪，大部分店家與路人不想理你（對應：商圈）' },
      { key: 'C', rawText: '每天寫文、拍片，做了一個月幾乎沒人看（對應：網路社群）' },
      { key: 'D', rawText: '定期關心親友與舊客戶，常常已讀不回或電話打不通（對應：人脈）' },
      { key: 'F', rawText: '照著查到的地址去拜訪，大多沒人在家或已被別人接走（對應：市場物件）' }
    ] },
  { id: 3, part: 'dev', facet: 'natural', type: 'single', targetCount: 1, category: '找屋主｜空檔時間【單選】',
    title: '下午有 3 小時空檔，店長沒有安排工作，你最可能自己去做哪件事？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '去常去的那棟大樓，和管理員聊聊最近誰家有動靜（對應：社區）' },
      { key: 'B', rawText: '去附近市場、公園走走，和店家與鄰居閒聊（對應：商圈）' },
      { key: 'C', rawText: '拍素材、剪一支影片或寫一篇貼文（對應：網路社群）' },
      { key: 'D', rawText: '跟幾位好久不見的朋友或舊客戶聯絡一下近況（對應：人脈）' },
      { key: 'F', rawText: '上網找新的自售物件，騎車去現場確認地址（對應：市場物件）' }
    ] },
  { id: 4, part: 'dev', facet: 'strength', type: 'top2', targetCount: 2, category: '你的強項【選前 2 名】',
    title: '不管工作或生活，下面哪 2 件事你覺得自己做得比大多數人好？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', rawText: '和同一群人反覆見面，慢慢變成自己人（對應：社區）' },
      { key: 'B', rawText: '走進陌生店家主動打招呼也不會尷尬（對應：商圈）' },
      { key: 'C', rawText: '拍照、寫文案或剪影片（對應：網路社群）' },
      { key: 'D', rawText: '跟認識的人保持聯絡，大家有事會先想到我（對應：人脈）' },
      { key: 'F', rawText: '從零散的資訊裡找線索，查出答案（對應：市場物件）' }
    ] },
  { id: 5, part: 'dev', facet: 'resource', type: 'multi', targetCount: 5, category: '你現在的狀況【可複選】',
    title: '下面哪些符合你現在的狀況？',
    hint: '可複選，都不符合也可以直接下一題：',
    options: [
      { key: 'A', rawText: '分店附近有我住過或很熟的大樓（對應：社區）' },
      { key: 'B', rawText: '我住在或很熟分店所在的區域（對應：商圈）' },
      { key: 'C', rawText: '我有在經營的社群帳號，或做過影片、文章（對應：網路社群）' },
      { key: 'D', rawText: '我的親友圈裡常有人聊到買房、賣房或換屋（對應：人脈）' },
      { key: 'F', rawText: '我有機車或方便的交通工具，可以隨時去現場看（對應：市場物件）' }
    ] },
  { id: 6, part: 'dev', facet: 'rhythm', type: 'single', targetCount: 1, category: '喜歡的工作方式【單選】',
    title: '下面哪一種「一天」最像你喜歡的工作方式？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '每天去固定幾個地方，跟熟面孔慢慢累積信任（對應：社區）' },
      { key: 'B', rawText: '每天在外面走動，遇到很多不同的人（對應：商圈）' },
      { key: 'C', rawText: '自己安排時間，在手機或電腦前創作（對應：網路社群）' },
      { key: 'D', rawText: '手上有一份認識的人的名單，定期一個一個關心（對應：人脈）' },
      { key: 'F', rawText: '像尋寶，每天追新的線索（對應：市場物件）' }
    ] },
  { id: 7, part: 'dev', facet: 'worst', type: 'worst', targetCount: 1, category: '最不想做的事【單選】',
    title: '下面哪一件事，是你最不想每天做的？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '每天去同一棟大樓和管理員寒暄（對應：社區）' },
      { key: 'B', rawText: '每天在街上跟陌生人搭話（對應：商圈）' },
      { key: 'C', rawText: '每天想內容、拍片、經營社群（對應：網路社群）' },
      { key: 'D', rawText: '一直打給認識的人談房子的事（對應：人脈）' },
      { key: 'F', rawText: '每天去敲陌生屋主的門（對應：市場物件）' }
    ] },
  { id: 8, part: 'sal', facet: 'start', type: 'top2', targetCount: 2, category: '找買方｜最想先試的做法【選前 2 名】',
    title: '店裡剛接進一間條件不錯的房子，你要找買方來看。下面 4 種做法，你最想先試哪 2 種？',
    hint: '接下來是找買方的題目，請重新依直覺作答。請依順序選出第 1、2 名：',
    options: [
      { key: 'A', rawText: '去這間房子所在的大樓，請管理員與住戶幫忙留意想買同社區的人（對應：社區）' },
      { key: 'B', rawText: '在附近路口、市場駐點發傳單，跟路過的人介紹這間房子（對應：商圈）' },
      { key: 'C', rawText: '拍開箱影片與圖文，貼到買賣社團與個人社群（對應：網路社群）' },
      { key: 'D', rawText: '聯絡已經認識你或公司的人（親友、舊買方），問問有沒有興趣（對應：人脈）' }
    ] },
  { id: 9, part: 'sal', facet: 'cost', type: 'top2', targetCount: 2, category: '找買方｜最能接受的辛苦【選前 2 名】',
    title: '每種找買方的方法都有辛苦的地方。假設這個月你一直找不到合適的買方，下面哪 2 種情況你最能接受、還願意繼續做下去？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', rawText: '把幾棟大樓研究透後，要等好幾個月才有一組買方問到（對應：社區）' },
      { key: 'B', rawText: '每天在街頭發傳單，大部分路人不接（對應：商圈）' },
      { key: 'C', rawText: '每天回覆尋屋貼文、拍新影片，私訊的人大多只是問問（對應：網路社群）' },
      { key: 'D', rawText: '一輪一輪聯絡親友與舊買方，大多數人暫時沒有需要（對應：人脈）' }
    ] },
  { id: 10, part: 'sal', facet: 'natural', type: 'single', targetCount: 1, category: '找買方｜贏得信任的方式【單選】',
    title: '一位買方正在考慮要不要跟你看房，你覺得自己最容易靠什麼讓他信任你？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '對這棟大樓的大小事瞭若指掌（對應：社區）' },
      { key: 'B', rawText: '面對面聊幾句就能讓陌生人放鬆（對應：商圈）' },
      { key: 'C', rawText: '他在見面前就看過你的內容，已經有好感（對應：網路社群）' },
      { key: 'D', rawText: '他是熟人介紹來的，或你記得他之前說過的需求（對應：人脈）' }
    ] },
  { id: 11, part: 'sal', facet: 'resource', type: 'multi', targetCount: 4, category: '你現在的狀況【可複選】',
    title: '下面哪些符合你現在的狀況？',
    hint: '可複選，都不符合也可以直接下一題：',
    options: [
      { key: 'A', rawText: '分店附近有我住過或很熟的大樓（對應：社區）' },
      { key: 'B', rawText: '我常參加分店附近的在地活動，或認識附近店家（對應：商圈）' },
      { key: 'C', rawText: '我有在經營的社群帳號，或做過影片、文章（對應：網路社群）' },
      { key: 'D', rawText: '我的親友圈裡近幾年有人要結婚、生小孩或換屋（對應：人脈）' }
    ] },
  { id: 12, part: 'sal', facet: 'rhythm', type: 'single', targetCount: 1, category: '找買方｜喜歡的方式【單選】',
    title: '找買方時，你最喜歡哪一種方式？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '只專注幾棟自己最熟的大樓（對應：社區）' },
      { key: 'B', rawText: '在一區裡處處跑、接觸很多新面孔（對應：商圈）' },
      { key: 'C', rawText: '先在網路上聊過、確定有興趣才約見面（對應：網路社群）' },
      { key: 'D', rawText: '服務認識的人或他們介紹的人（對應：人脈）' }
    ] },
  { id: 13, part: 'sal', facet: 'worst', type: 'worst', targetCount: 1, category: '找買方｜最不想做的事【單選】',
    title: '下面哪一件事，是你最不想每天做的？',
    hint: '請單選一項：',
    options: [
      { key: 'A', rawText: '把同一棟大樓的行情與住戶狀況反覆更新（對應：社區）' },
      { key: 'B', rawText: '在路口發傳單、跟路人搭話（對應：商圈）' },
      { key: 'C', rawText: '每天發文、回覆留言與私訊（對應：網路社群）' },
      { key: 'D', rawText: '一直請認識的人幫你介紹買方（對應：人脈）' }
    ] }
];
