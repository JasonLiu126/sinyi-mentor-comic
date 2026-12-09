const v4MarketMap = (() => {
  // 2026-12-02 公開頁面快照。每列：樓層、建坪、格局、開價（萬）、樂居物件碼、信義房屋物件碼。
  // 門牌座標：臺北市政府民政局「臺北市門牌位置數值資料」，TWD97 / TM2 轉經緯度。
  const communities = [
    {
      name: 'YES世貿／世貿名紳', leju: 'L13936340af22', address: '松勤街1號',
      position: { lat: 25.032204, lng: 121.5605078 },
      households: 111, age: 28, floors: 14, shared: '33.14%', structure: 'RC', builder: '環泥建設',
      listings: [
        [12, '77.09', '3房2廳2衛', 9588, 'S025362PZA', '5362PZ'],
        [11, '15.97', '1房1廳1衛', 2189, 'S0121026771A'],
        [5, '39.67', '1房2廳1衛', 4850, 'S029972ATA', '9972AT'],
        [4, '16.04', '開放式格局', 2788, 'S092135768A']
      ]
    },
    {
      name: '新世界／松勤九號Villa', leju: 'Ldb115217a292f', address: '松勤街9號',
      position: { lat: 25.0321904, lng: 121.5610407 },
      households: 213, age: 18, floors: 19, shared: '33.96%', structure: 'SC', builder: '興富發建設',
      listings: [
        [18, '40.63', '1房＋車位', 5288, 'S026094QBA', '6094QB'],
        [17, '19.70', '2房', 3588, 'S13P0001574A'],
        [16, '19.94', '1房＋車位', 2698, 'S036482577A'],
        [14, '25.46', '1房＋車位', 2888, 'S091991649A'],
        [14, '15.01', '1房', 2380, 'S092144182A'],
        [14, '30.06', '2房', 4980, 'S0121306462A'],
        [11, '40.77', '2房＋車位', 5130, 'S092096983A'],
        [11, '20.29', '1房＋車位', 2768, 'S092135941A'],
        [5, '15.02', '1房', 2520, 'S092076793A'],
        [null, '10.57', '單售坡平車位', 380, null, '3718BJ'],
        [null, '10.57', '單售坡平車位', 420, null, '1583SQ']
      ]
    },
    {
      name: '逸仙雅仕', leju: 'L95d39794efdf', address: '光復南路525號',
      position: { lat: 25.0317562, lng: 121.5576207 },
      households: 257, age: 26, floors: 13, shared: '28.34%', structure: 'RC', builder: '將作建設',
      listings: [
        [6, '21.08', '開放式格局', 2600, 'S092073462A'],
        [5, '30.04', '3房2廳1衛＋車位', 3180, 'S020236FDA', '0236FD'],
        [2, '8.02', '1房1廳1衛', 1388, 'S10WS09955A', '7095RS'],
        [1, '45.42', '店面＋雙車位', 4280, 'S037567062A']
      ]
    },
    {
      name: '翠亨雅舍', leju: 'La742157c270e', address: '光復南路505號',
      position: { lat: 25.0319967, lng: 121.5576207 },
      households: 126, age: 37, floors: 12, shared: '22.77%', structure: 'RC', builder: '東宜建設',
      listings: [
        [10, '9.73', '1房1廳1衛', 1300, 'S037549216A'],
        [8, '13.99', '1房1廳1衛', 1800, 'S027704FNA', '7704FN'],
        [8, '14.32', '1房1廳1衛', 1738, 'S036709186A']
      ]
    }
  ];

  const safeLink = (url, text) => `<a href="${v4Esc(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;

  function normalize(text) { return text.normalize('NFKC').toLocaleLowerCase('zh-TW').replace(/[\s\/]/g, ''); }

  // 12/8：查詢改成「物編、案名或社區名」。物編＝信義物件碼（如 5362PZ，大小寫不拘），完全相符優先；
  // 案名目前快照沒有這個欄位（每列第 7 欄預留），有資料時一併比對；門牌仍可查但不再寫在提示上
  function find(keyword) {
    const term = normalize(keyword);
    if (!term) return undefined;
    for (const c of communities) {
      const row = c.listings.find(r => (r[5] && normalize(r[5]) === term) || (r[4] && normalize(r[4]) === term));
      if (row) { c.matchedListing = row; return c; }
    }
    const byCase = communities.find(c => c.listings.some(r => r[6] && normalize(r[6]).includes(term)));
    if (byCase) { byCase.matchedListing = byCase.listings.find(r => r[6] && normalize(r[6]).includes(term)); return byCase; }
    const hit = communities.find(c => [c.name, `台北市信義區${c.address}`].some(value => normalize(value).includes(term)));
    if (hit) hit.matchedListing = null;
    return hit;
  }

  function renderCard(card, id) {
    const c = communities.find(community => community.leju === id);
    if (!c) return;
    const available = c.listings.filter(row => row[5]);
    const potential = c.listings.filter(row => !row[5]);
    const group = (name, rows, badgeClass) => `<section class="market-listing-group">
      <h4><b class="${badgeClass}">${name}</b> ${rows.length} 筆</h4>
      <ul>${rows.map(([floor, size, layout, price, leju, sinyi]) => `
        <li>
          <div class="market-listing-title"><strong>${floor ? `${floor} 樓 · ` : ''}${size} 坪</strong><strong>${price.toLocaleString('zh-TW')} 萬</strong></div>
          <div class="market-listing-meta"><span>${v4Esc(layout)}</span>
            ${sinyi ? safeLink(`https://www.sinyi.com.tw/buy/house/${sinyi}`, '信義房屋') : ''}
            ${leju ? safeLink(`https://www.leju.com.tw/sales/${leju}`, '樂居') : ''}</div>
        </li>`).join('')}</ul>
      ${rows.length ? '' : '<p>目前沒有此類案源。</p>'}
    </section>`;
    card.innerHTML = `<div class="market-community">
      <h3 tabindex="-1">${v4Esc(c.name)}</h3>
      <p>台北市信義區${v4Esc(c.address)} · ${c.households} 戶 · ${c.floors} 樓 · 屋齡約 ${c.age} 年</p>
      <p>${c.structure} 結構 · 公設比 ${c.shared} · ${v4Esc(c.builder)}</p>
      <details class="market-listings">
        <summary>
          <strong>在售案源</strong>
          <small>可售 ${available.length} · 潛案 ${potential.length}</small>
          <span class="market-listings-indicator" aria-hidden="true"></span>
        </summary>
        <div class="market-listings-content">
          <p>2026/12/02 查核</p>
          ${group('可售', available, 'market-available')}
          ${group('潛案', potential, 'market-potential')}
        </div>
      </details>
    </div>`;
  }

  const markerData = communities.map(({ leju: id, name, position }) => ({ id, name, position }));
  return { find, renderCard, markerData };
})();
