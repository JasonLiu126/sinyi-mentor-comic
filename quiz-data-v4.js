/* =========================================================
   適性測驗題庫預設值（v1 定版，13 題；新人 APP 與 PM 後台共用）
   - PM 在後台修改題目與選項 → 送 PO 核准 → 核准後新開始作答的新人使用新版
   - 計分方式與同分順序固定在 app.js（判斷規則 B-07），不開放修改
   - 選項 rawText 結尾「（對應：X）」標示代表的類型，前端顯示前會去掉
   - 12/16 PO：選項加 headline 小標；題目與標籤改用「冒險者鑑定」故事用字（PRD 附錄 H）
   ========================================================= */
const V4C_BASE_QUIZ = [
  { id: 1, part: 'dev', facet: 'start', type: 'top2', targetCount: 2, category: '開發路線｜最想先試的做法【選前 2 名】',
    title: '入隊第一週，店長交給你第一份委託：找屋主。你最想先試哪 2 種做法？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '駐守一棟樓', rawText: '固定經營 1～2 棟大樓，每天找管理員打招呼、投信箱（對應：社區）' },
      { key: 'B', headline: '走遍整條街', rawText: '在分店附近逐家拜訪店家、里長與鄰居（對應：商圈）' },
      { key: 'C', headline: '發文等人上門', rawText: '在地方社團發文、拍短影片，等屋主私訊你（對應：網路社群）' },
      { key: 'D', headline: '先找熟人', rawText: '聯絡已經認識你或公司的人（親友、舊客戶），問有沒有要賣房（對應：人脈）' },
      { key: 'F', headline: '追蹤自售物件', rawText: '找網路或路上的自售、同業物件，查出地址去拜訪屋主（對應：市場物件）' }
    ] },
  { id: 2, part: 'dev', facet: 'cost', type: 'top2', targetCount: 2, category: '開發路線｜最能接受的辛苦【選前 2 名】',
    title: '冒險了一個月，還沒簽到委託。下面哪 2 種狀況你最撐得住、還願意繼續闖？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '管理員冷冰冰', rawText: '每天到同一棟大樓，管理員始終很冷淡（對應：社區）' },
      { key: 'B', headline: '整條街沒人理', rawText: '每天沿街拜訪，多數店家與路人不理你（對應：商圈）' },
      { key: 'C', headline: '貼文石沉大海', rawText: '每天寫文、拍片，一個月幾乎沒人看（對應：網路社群）' },
      { key: 'D', headline: '熟人已讀不回', rawText: '定期聯絡親友與舊客戶，常已讀不回或打不通（對應：人脈）' },
      { key: 'F', headline: '撲空或被搶先', rawText: '照地址去拜訪，多半沒人在或已被別人接走（對應：市場物件）' }
    ] },
  { id: 3, part: 'dev', facet: 'natural', type: 'single', targetCount: 1, category: '開發路線｜空檔時間【單選】',
    title: '自由冒險時間：下午空出 3 小時、店長沒排任務，你最可能去做什麼？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '去大樓串門子', rawText: '去常去的大樓，跟管理員聊最近誰家有動靜（對應：社區）' },
      { key: 'B', headline: '逛市集閒聊', rawText: '到附近市場、公園走走，跟店家、鄰居閒聊（對應：商圈）' },
      { key: 'C', headline: '製作內容', rawText: '拍素材、剪影片或寫貼文（對應：網路社群）' },
      { key: 'D', headline: '聯絡老朋友', rawText: '聯絡幾位好久不見的朋友或舊客戶（對應：人脈）' },
      { key: 'F', headline: '上網搜線索', rawText: '上網找新的自售物件，再到現場確認地址（對應：市場物件）' }
    ] },
  { id: 4, part: 'dev', facet: 'strength', type: 'top2', targetCount: 2, category: '開發路線｜你的強項【選前 2 名】',
    title: '每位冒險者都有拿手技能。不論工作或生活，哪 2 件事你做得比多數人好？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '變成自己人', rawText: '和同一群人反覆見面，慢慢變成自己人（對應：社區）' },
      { key: 'B', headline: '不怕陌生人', rawText: '主動跟陌生店家打招呼也不尷尬（對應：商圈）' },
      { key: 'C', headline: '會拍又會寫', rawText: '拍照、寫文案或剪影片（對應：網路社群）' },
      { key: 'D', headline: '人緣好常被想到', rawText: '跟熟人保持聯絡，大家有事先想到我（對應：人脈）' },
      { key: 'F', headline: '擅長查線索', rawText: '從零散資訊找線索、查出答案（對應：市場物件）' }
    ] },
  { id: 5, part: 'dev', facet: 'resource', type: 'multi', targetCount: 5, category: '開發路線｜你現在的狀況【可複選】',
    title: '出發前清點裝備：哪些符合你現在的狀況？',
    hint: '可複選，也可都不選：',
    options: [
      { key: 'A', headline: '熟悉附近大樓', rawText: '分店附近有我住過或很熟的大樓（對應：社區）' },
      { key: 'B', headline: '熟悉這一區', rawText: '我住在或很熟分店這一區（對應：商圈）' },
      { key: 'C', headline: '有社群帳號', rawText: '我有在經營的社群帳號，或做過影片、文章（對應：網路社群）' },
      { key: 'D', headline: '親友常聊房子', rawText: '親友間常有人聊買賣房或換屋（對應：人脈）' },
      { key: 'F', headline: '機動性高', rawText: '我有機車或方便的交通工具，能隨時到現場（對應：市場物件）' }
    ] },
  { id: 6, part: 'dev', facet: 'rhythm', type: 'single', targetCount: 1, category: '開發路線｜喜歡的工作方式【單選】',
    title: '哪一種冒險的「一天」，最像你喜歡的工作方式？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '駐守固定據點', rawText: '每天跑固定幾個地方，跟熟面孔慢慢累積信任（對應：社區）' },
      { key: 'B', headline: '四處闖蕩', rawText: '每天四處走動，遇到很多不同的人（對應：商圈）' },
      { key: 'C', headline: '自主創作', rawText: '自己安排時間，在手機或電腦前創作（對應：網路社群）' },
      { key: 'D', headline: '定期巡訪熟人', rawText: '照著熟人名單，定期逐一關心（對應：人脈）' },
      { key: 'F', headline: '追線索尋寶', rawText: '像尋寶，每天追新的線索（對應：市場物件）' }
    ] },
  { id: 7, part: 'dev', facet: 'worst', type: 'worst', targetCount: 1, category: '開發路線｜最不想做的事【單選】',
    title: '哪一種任務，你最不想天天接？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '天天寒暄', rawText: '去同一棟大樓跟管理員寒暄（對應：社區）' },
      { key: 'B', headline: '街頭搭話', rawText: '在街上跟陌生人搭話（對應：商圈）' },
      { key: 'C', headline: '經營社群', rawText: '想內容、拍片、經營社群（對應：網路社群）' },
      { key: 'D', headline: '跟熟人談房', rawText: '打給認識的人談房子的事（對應：人脈）' },
      { key: 'F', headline: '敲陌生的門', rawText: '去敲陌生屋主的門（對應：市場物件）' }
    ] },
  { id: 8, part: 'sal', facet: 'start', type: 'top2', targetCount: 2, category: '銷售路線｜最想先試的做法【選前 2 名】',
    title: '新委託上門：店裡剛接到一間好物件，要幫它找到買方。你最想先試哪 2 種做法？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '請大樓幫忙留意', rawText: '請物件所在大樓的管理員與住戶，幫忙留意想買同社區的人（對應：社區）' },
      { key: 'B', headline: '街頭發傳單', rawText: '在附近路口、市場發傳單，向路人介紹這間房子（對應：商圈）' },
      { key: 'C', headline: '拍開箱上網', rawText: '拍開箱影片與圖文，貼到買賣社團與個人社群（對應：網路社群）' },
      { key: 'D', headline: '先找熟人', rawText: '聯絡已經認識你或公司的人（親友、舊買方），問有沒有興趣（對應：人脈）' }
    ] },
  { id: 9, part: 'sal', facet: 'cost', type: 'top2', targetCount: 2, category: '銷售路線｜最能接受的辛苦【選前 2 名】',
    title: '這個月一直找不到合適的買方，下面哪 2 種狀況你最撐得住、還願意繼續闖？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '久久等一組', rawText: '研究透幾棟大樓後，要等好幾個月才有一組買方上門（對應：社區）' },
      { key: 'B', headline: '傳單沒人接', rawText: '每天在街頭發傳單，多數路人不接（對應：商圈）' },
      { key: 'C', headline: '私訊只是問問', rawText: '每天回尋屋文、拍新影片，私訊的人多半只是問問（對應：網路社群）' },
      { key: 'D', headline: '熟人沒需要', rawText: '一輪輪聯絡親友與舊買方，多數人暫時沒需要（對應：人脈）' }
    ] },
  { id: 10, part: 'sal', facet: 'natural', type: 'single', targetCount: 1, category: '銷售路線｜贏得信任的方式【單選】',
    title: '買方還在猶豫要不要跟你看房，你最容易靠哪一招讓他信任你？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '懂這棟樓', rawText: '對這棟大樓的大小事瞭若指掌（對應：社區）' },
      { key: 'B', headline: '讓人放鬆', rawText: '面對面聊幾句就能讓陌生人放鬆（對應：商圈）' },
      { key: 'C', headline: '先看過內容', rawText: '他見面前就看過你的內容，已有好感（對應：網路社群）' },
      { key: 'D', headline: '熟人介紹', rawText: '他是熟人介紹的，或你記得他說過的需求（對應：人脈）' }
    ] },
  { id: 11, part: 'sal', facet: 'resource', type: 'multi', targetCount: 4, category: '銷售路線｜你現在的狀況【可複選】',
    title: '再清點一次裝備：哪些符合你現在的狀況？',
    hint: '可複選，也可都不選：',
    options: [
      { key: 'A', headline: '熟悉附近大樓', rawText: '分店附近有我住過或很熟的大樓（對應：社區）' },
      { key: 'B', headline: '認識附近店家', rawText: '我常參加分店附近的活動，或認識附近店家（對應：商圈）' },
      { key: 'C', headline: '有社群帳號', rawText: '我有在經營的社群帳號，或做過影片、文章（對應：網路社群）' },
      { key: 'D', headline: '親友有換屋需求', rawText: '親友近幾年有人要結婚、生小孩或換屋（對應：人脈）' }
    ] },
  { id: 12, part: 'sal', facet: 'rhythm', type: 'single', targetCount: 1, category: '銷售路線｜喜歡的方式【單選】',
    title: '找買方的冒險，你最喜歡哪一種走法？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '深耕幾棟', rawText: '只專注幾棟自己最熟的大樓（對應：社區）' },
      { key: 'B', headline: '認識新面孔', rawText: '在一區四處跑，接觸很多新面孔（對應：商圈）' },
      { key: 'C', headline: '先線上再見', rawText: '先在網路聊過、確定有興趣才約見（對應：網路社群）' },
      { key: 'D', headline: '服務熟人圈', rawText: '服務認識的人或他們介紹的人（對應：人脈）' }
    ] },
  { id: 13, part: 'sal', facet: 'worst', type: 'worst', targetCount: 1, category: '銷售路線｜最不想做的事【單選】',
    title: '哪一種任務，你最不想天天接？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '追同棟行情', rawText: '反覆更新同一棟大樓的行情與住戶狀況（對應：社區）' },
      { key: 'B', headline: '街頭發傳單', rawText: '在路口發傳單、跟路人搭話（對應：商圈）' },
      { key: 'C', headline: '回留言私訊', rawText: '發文、回覆留言與私訊（對應：網路社群）' },
      { key: 'D', headline: '請熟人介紹', rawText: '一直請熟人幫你介紹買方（對應：人脈）' }
    ] }
];
