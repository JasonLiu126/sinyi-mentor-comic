# 漫畫版：全產品風格說明

> 2026-11-27 建立。來源：`sinyi-mentor-anime` 本機分支 `redesign/character-ui-v1`（5a60423），以 `git archive` 匯出，不含 .git。
> 網址：http://127.0.0.1:4323/ （新人 APP）、/manager.html（店長後台）、/pm.html（PM 後台）

## 風格
- 美式誇張漫畫 × 復古超級英雄 × 奇幻城市冒險：粗黑描邊、硬偏移陰影、大色塊、粗體標題。
- 品牌色：Adventure Blue #1768E5、Ink Navy #142343、Achievement Gold #FFD13B、Cloud White #F5F7FF；五位夥伴色見 `design-tokens.css`。
- 字體：全部 Noto Sans TC（移除 Noto Serif TC、Cinzel 的使用）。
- 背景：萬境城公會廣場（`assets/squad/backgrounds/guild-plaza.jpg`）＋藍色壓色＋網點。
- 分層遊戲化：開場、推薦結果、召喚／升星／升級動畫＝高；主城、任務、地圖、角色、夥伴、試煉＝中；店長後台、PM 後台、圖鑑頁＝低（只換色、字體、描邊）。

## 改動的檔案（相對於來源分支）
| 檔案 | 改動 |
|---|---|
| `theme-v4.css`、`anim-v5.css`、`manager.css` | 只換色值與字體：木質棕→Ink Navy、舊金→Achievement Gold、羊皮紙→白、青綠→Adventure Blue、襯線字→Noto Sans TC（選擇器與版面未動） |
| `map-v4.js` | 只換地圖 SVG 的色碼：土黃底→綠地、道路→白、迷霧→白雲、社區勘查插圖改品牌色 |
| `comic-theme.css`（新增） | 新人 APP 全域漫畫層：廣場背景、HUD、底部導覽、面板粗墨線＋硬陰影、按鈕、標題、地圖六角、彈窗、六段動畫舞台（放射光） |
| `comic-backstage.css`（新增） | 店長後台、PM 後台的漫畫層（低度遊戲化） |
| `comic-gallery.css`（新增） | 兩個進化圖鑑獨立頁 |
| `index.html`、`manager.html`、`pm.html`、`evolution-gallery.html`、`heir-evolution-gallery.html` | 只加上新 CSS 引用與快取版本號 |
| `server.mjs`（新增） | 本機預覽伺服器（port 4323） |

## 驗證（2026-11-27，本機）
- 推薦結果：20 組作答（A～F 偏好＋14 組隨機），開發／銷售排名與分數與原版逐字相同。
- 任務／EXP／收藏：同一劇本（完成測驗→固定亂數抽 4 次→加 70 EXP），金幣、盲盒券、EXP、等級、收藏與星等、localStorage key 與原版相同；重新整理後不變。
- 360／390／430：所有分頁無水平捲動（只有裝飾光芒、轉盤鄰位與試煉塔分類列在容器內裁切／橫捲，與原版相同）。
- Console：無錯誤。截圖在 `docs/screens/`。
- 說明：預覽視窗在背景執行時 CSS 動畫停在第一格，截圖前已把有限次數動畫快轉到結束。

## 2026-11-30：移除舊 V4 職業角色，改用五位開發夥伴
- 使用者指定：忘記之前的角色（社區開發刺客、商圈法師、社群吟遊詩人、人脈召喚師、物件遊俠），只用五人合圖的新角色。
- 開發類型一律顯示對應夥伴：A 巴洛、B 奇洛、C 琪克、D（含舊資料 E）露米、F 雷克。出現位置：HUD 頭像、主城、角色頁主圖與名稱、推薦結果、更換路線清單、覺醒／升級動畫、地圖頭像、試煉對戰、同事主城、店長後台新人頁。
- 銷售路線不配角色（依原規格「不可硬套到銷售路線」），只顯示銷售類型名稱與圖示。
- 文字改名：「職業覺醒試煉」→「夥伴配對試煉」、「確認職業，進入主城」→「確認路線，進入主城」、「查看職業」→「查看夥伴」；角色頁裝備改為夥伴造型特徵（巴洛的守護腰帶等，暫定）。
- 改動檔案：`v4-adapters.js`（V4_CLASSES 改為夥伴資料）、`global-v4.js`、`anim-v5.js`、`handbook-v4.js`、`lobby-v4.js`、`manager.js`、`index.html`、`comic-theme.css`。只改顯示文字與圖片路徑；代碼 A～F、計分、存檔不變（作答驗證一致）。
- 舊職業圖 `assets/v4/class-*.png` 已不被任何畫面載入（檔案保留未刪）。

## 尚未換掉的素材
- 五位夥伴目前用合圖裁切的暫用預覽，正式全身／半身／頭像見 ASSET_MANIFEST.md。
- 阿義學長頭像：2026-11-30 依使用者要求先拿掉。移除處：測驗題目卡、推薦結果提示、試煉塔提示、冒險日誌引言、融合失敗動畫、每日修練視窗、（已隱藏的）浮動學長鈕、店長／PM 後台左上角。提示文字都保留，只拿掉圖。改動檔案：`academy-v4.js`、`anim-v5.js`、`formal-features.js`、`global-v4.js`、`journal-v4.js`、`manager.html`、`pm.html`。圖檔保留未刪，日後有漫畫版學長圖可再放回。
- 收藏 IP（托尼、超業、傳承）是既有 IP，依規範不替換。
