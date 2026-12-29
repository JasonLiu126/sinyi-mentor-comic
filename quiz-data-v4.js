/* =========================================================
   適性測驗題庫預設值（v1 定版，13 題；新人 APP 與 PM 後台共用）
   - PM 在後台修改題目與選項 → 送 PO 核准 → 核准後新開始作答的新人使用新版
   - 計分方式與同分順序固定在 app.js（判斷規則 B-07），不開放修改
   - 選項 rawText 結尾「（對應：X）」標示代表的類型，前端顯示前會去掉
   - 12/16 PO：選項加 headline 小標；題目與標籤改用「冒險者鑑定」故事用字（PRD 附錄 H）
   - 12/29 PO：題目一律 15 個字以內（含標點），選項說明一律 10 個字以內
   ========================================================= */
const V4C_BASE_QUIZ = [
  { id: 1, part: 'dev', facet: 'start', type: 'top2', targetCount: 2, category: '開發路線｜最想先試的做法【選前 2 名】',
    title: '第一份委託：找屋主，先試哪招？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '駐守一棟樓', rawText: '天天拜訪大樓管理員（對應：社區）' },
      { key: 'B', headline: '走遍整條街', rawText: '逐家拜訪店家鄰居（對應：商圈）' },
      { key: 'C', headline: '發文等人上門', rawText: '拍片貼文等屋主私訊（對應：網路社群）' },
      { key: 'D', headline: '先找熟人', rawText: '問親友舊客戶賣不賣房（對應：人脈）' },
      { key: 'F', headline: '追蹤自售物件', rawText: '查出地址拜訪屋主（對應：市場物件）' }
    ] },
  { id: 2, part: 'dev', facet: 'cost', type: 'top2', targetCount: 2, category: '開發路線｜最能接受的辛苦【選前 2 名】',
    title: '沒簽到委託，哪種辛苦你撐得住？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '管理員冷冰冰', rawText: '天天去，他還是很冷淡（對應：社區）' },
      { key: 'B', headline: '整條街沒人理', rawText: '天天拜訪，多半不理你（對應：商圈）' },
      { key: 'C', headline: '貼文石沉大海', rawText: '天天發文，幾乎沒人看（對應：網路社群）' },
      { key: 'D', headline: '熟人已讀不回', rawText: '定期聯絡，常沒有回應（對應：人脈）' },
      { key: 'F', headline: '撲空或被搶先', rawText: '照著地址跑，多半落空（對應：市場物件）' }
    ] },
  { id: 3, part: 'dev', facet: 'natural', type: 'single', targetCount: 1, category: '開發路線｜空檔時間【單選】',
    title: '下午空出3小時，你會去做什麼？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '去大樓串門子', rawText: '找管理員聊社區近況（對應：社區）' },
      { key: 'B', headline: '逛市集閒聊', rawText: '跟店家、鄰居聊聊天（對應：商圈）' },
      { key: 'C', headline: '製作內容', rawText: '拍片、剪片或寫貼文（對應：網路社群）' },
      { key: 'D', headline: '聯絡老朋友', rawText: '問候久違的朋友舊客戶（對應：人脈）' },
      { key: 'F', headline: '上網搜線索', rawText: '找自售物件再去現場（對應：市場物件）' }
    ] },
  { id: 4, part: 'dev', facet: 'strength', type: 'top2', targetCount: 2, category: '開發路線｜你的強項【選前 2 名】',
    title: '哪2件事，你比多數人拿手？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '變成自己人', rawText: '常見面，慢慢混熟（對應：社區）' },
      { key: 'B', headline: '不怕陌生人', rawText: '主動打招呼也不尷尬（對應：商圈）' },
      { key: 'C', headline: '會拍又會寫', rawText: '拍照、剪片、寫文案（對應：網路社群）' },
      { key: 'D', headline: '人緣好常被想到', rawText: '大家有事會先找我（對應：人脈）' },
      { key: 'F', headline: '擅長查線索', rawText: '從零碎資訊找出答案（對應：市場物件）' }
    ] },
  { id: 5, part: 'dev', facet: 'resource', type: 'multi', targetCount: 5, category: '開發路線｜你現在的狀況【可複選】',
    title: '清點裝備：哪些符合你的現況？',
    hint: '可複選，也可都不選：',
    options: [
      { key: 'A', headline: '熟悉附近大樓', rawText: '分店旁有我熟的大樓（對應：社區）' },
      { key: 'B', headline: '熟悉這一區', rawText: '我住在或熟悉這一區（對應：商圈）' },
      { key: 'C', headline: '有社群帳號', rawText: '經營過帳號或影片文章（對應：網路社群）' },
      { key: 'D', headline: '親友常聊房子', rawText: '常有人聊買賣或換屋（對應：人脈）' },
      { key: 'F', headline: '機動性高', rawText: '有交通工具能隨時出發（對應：市場物件）' }
    ] },
  { id: 6, part: 'dev', facet: 'rhythm', type: 'single', targetCount: 1, category: '開發路線｜喜歡的工作方式【單選】',
    title: '你最喜歡哪一種冒險的一天？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '駐守固定據點', rawText: '跟熟面孔累積信任（對應：社區）' },
      { key: 'B', headline: '四處闖蕩', rawText: '到處走，遇見不同的人（對應：商圈）' },
      { key: 'C', headline: '自主創作', rawText: '自己排時間創作內容（對應：網路社群）' },
      { key: 'D', headline: '定期巡訪熟人', rawText: '照名單逐一關心熟人（對應：人脈）' },
      { key: 'F', headline: '追線索尋寶', rawText: '每天追查新的線索（對應：市場物件）' }
    ] },
  { id: 7, part: 'dev', facet: 'worst', type: 'worst', targetCount: 1, category: '開發路線｜最不想做的事【單選】',
    title: '哪一種任務，你最不想天天接？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '天天寒暄', rawText: '每天找同個管理員聊（對應：社區）' },
      { key: 'B', headline: '街頭搭話', rawText: '在街上找陌生人聊天（對應：商圈）' },
      { key: 'C', headline: '經營社群', rawText: '想內容、拍片、發文（對應：網路社群）' },
      { key: 'D', headline: '跟熟人談房', rawText: '打給熟人談房子的事（對應：人脈）' },
      { key: 'F', headline: '敲陌生的門', rawText: '登門拜訪陌生的屋主（對應：市場物件）' }
    ] },
  { id: 8, part: 'sal', facet: 'start', type: 'top2', targetCount: 2, category: '銷售路線｜最想先試的做法【選前 2 名】',
    title: '新的委託：找買方，先試哪招？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '請大樓幫忙留意', rawText: '請管理員、住戶找買方（對應：社區）' },
      { key: 'B', headline: '街頭發傳單', rawText: '在路口向路人介紹（對應：商圈）' },
      { key: 'C', headline: '拍開箱上網', rawText: '貼到買賣社團和社群（對應：網路社群）' },
      { key: 'D', headline: '先找熟人', rawText: '問親友、舊買方要不要（對應：人脈）' }
    ] },
  { id: 9, part: 'sal', facet: 'cost', type: 'top2', targetCount: 2, category: '銷售路線｜最能接受的辛苦【選前 2 名】',
    title: '找不到買方，哪種辛苦你撐得住？',
    hint: '請依順序選出第 1、2 名：',
    options: [
      { key: 'A', headline: '久久等一組', rawText: '幾個月才等到一組買方（對應：社區）' },
      { key: 'B', headline: '傳單沒人接', rawText: '天天發，多數路人不接（對應：商圈）' },
      { key: 'C', headline: '私訊只是問問', rawText: '天天發文，少有人想買（對應：網路社群）' },
      { key: 'D', headline: '熟人沒需要', rawText: '一個個問，多半不需要（對應：人脈）' }
    ] },
  { id: 10, part: 'sal', facet: 'natural', type: 'single', targetCount: 1, category: '銷售路線｜贏得信任的方式【單選】',
    title: '買方猶豫時，你靠哪招贏得信任？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '懂這棟樓', rawText: '大樓的大小事你都懂（對應：社區）' },
      { key: 'B', headline: '讓人放鬆', rawText: '聊幾句就不再陌生（對應：商圈）' },
      { key: 'C', headline: '先看過內容', rawText: '他看過你的貼文影片（對應：網路社群）' },
      { key: 'D', headline: '熟人介紹', rawText: '熟人牽線或記得他需求（對應：人脈）' }
    ] },
  { id: 11, part: 'sal', facet: 'resource', type: 'multi', targetCount: 4, category: '銷售路線｜你現在的狀況【可複選】',
    title: '再清點裝備：哪些符合你的現況？',
    hint: '可複選，也可都不選：',
    options: [
      { key: 'A', headline: '熟悉附近大樓', rawText: '分店旁有我熟的大樓（對應：社區）' },
      { key: 'B', headline: '認識附近店家', rawText: '常參加分店附近的活動（對應：商圈）' },
      { key: 'C', headline: '有社群帳號', rawText: '經營過帳號或影片文章（對應：網路社群）' },
      { key: 'D', headline: '親友有換屋需求', rawText: '近年要結婚生子或換屋（對應：人脈）' }
    ] },
  { id: 12, part: 'sal', facet: 'rhythm', type: 'single', targetCount: 1, category: '銷售路線｜喜歡的方式【單選】',
    title: '找買方時，你最喜歡哪種走法？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '深耕幾棟', rawText: '專做自己最熟的大樓（對應：社區）' },
      { key: 'B', headline: '認識新面孔', rawText: '四處跑，接觸不同的人（對應：商圈）' },
      { key: 'C', headline: '先線上再見', rawText: '先在網路聊過再約見（對應：網路社群）' },
      { key: 'D', headline: '服務熟人圈', rawText: '服務熟人和轉介的人（對應：人脈）' }
    ] },
  { id: 13, part: 'sal', facet: 'worst', type: 'worst', targetCount: 1, category: '銷售路線｜最不想做的事【單選】',
    title: '哪一種任務，你最不想天天接？',
    hint: '請單選一項：',
    options: [
      { key: 'A', headline: '追同棟行情', rawText: '反覆更新行情和住戶（對應：社區）' },
      { key: 'B', headline: '街頭發傳單', rawText: '在路口跟路人搭話（對應：商圈）' },
      { key: 'C', headline: '回留言私訊', rawText: '每天發文、回覆訊息（對應：網路社群）' },
      { key: 'D', headline: '請熟人介紹', rawText: '一直拜託熟人找買方（對應：人脈）' }
    ] }
];
