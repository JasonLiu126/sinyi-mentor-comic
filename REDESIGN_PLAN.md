# Character-driven UI Redesign V1.0：改版計畫

> 分支：`redesign/character-ui-v1`（只在本機，未 push、未部署、未開 PR）
> 基準：`main` @ be78f1c（店長後台依 PRD v1.2 調整）
> 角色外型唯一基準：`assets/squad/reference/squad-lineup-v1.png`（不可重新設計）

## 1. 盤點

### 1.1 頁面與流程
| 畫面 | 入口／節點 | 主要程式 |
|---|---|---|
| 適性測驗（13 題、排序拖曳） | `#screen-quiz-flow` | `app.js`（題目、計分 `scoreQuizPart`）、`formal-features.js`（驗證）、`global-v4.js`（V4 外觀） |
| 職業覺醒動畫 | `.v5-stage`（動態產生） | `anim-v5.js` `playAwakeningAnimation` |
| 推薦結果（開發／銷售雙軌） | `#card-recommendation` → `#v4-awaken` | `global-v4.js` `v4RenderAwaken`；更換路線 `openChangeRouteModal` / `selectCustomRoute`；確認 `confirmAndEnterApp` |
| 主城（首頁） | `#tab-lobby`（動態產生） | `lobby-v4.js` `v4BuildLobby` / `v4RenderLobby`、HUD `v4RenderHud` |
| 冒險日誌（任務） | `#tab-tasks` | `app.js` `routeTasksData`、`task-verify-v4.js`、`journal-v4.js` |
| 地圖、角色、夥伴（收藏／盲盒／升星／融合）、試煉 | `#tab-map` `#tab-handbook` `#tab-showcase` `#tab-academy` | `map-v4.js` `handbook-v4.js` `showcase-v4.js` `academy-v4.js` 等 |
| 店長後台、PM 後台 | `manager.html`、`pm.html` | `manager.js`、`pm.js` |

### 1.2 技術架構
- 純靜態 HTML + 多支傳統 `<script>`（全域函式），無建置工具；Tailwind 類名＋多層 CSS。
- 後來的版本（V4、V5）都以「包裝既有函式」方式疊加：保留原函式，執行後再補畫面。本次沿用同一模式。
- 部署在 GitHub Pages 子路徑 `/sinyi-mentor-anime/`，所有資源都用 `./` 相對路徑。

### 1.3 CSS 層次
`style.css` → `cabinet-carousel.css` → `formal-*.css` → `theme-v4.css`（V4 深色木質＋金色）→ `anim-v5.css` → **本次新增** `design-tokens.css` → `components.css` → `squad-theme.css`。新樣式全部用 `.sq-` / `#squad-` 前綴，只作用於三個核心畫面。

### 1.4 角色與開發類型映射
開發類型代碼來自 `devStyleDefinitions`（`app.js`）；`E` 由既有 `v4ClassOf` 視為 `D`。

| 代碼 | 開發類型 | 夥伴 | 動物 | 代表色 |
|---|---|---|---|---|
| A | 社區經營型 | 巴洛 Barlow | 熊 | #679348 |
| B | 商圈經營型 | 奇洛 Kiro | 狐狸 | #F28B22 |
| D（E） | 人脈經營型 | 露米 Lumi | 兔子 | #DF709A |
| C | 網路社群經營型 | 琪克 Kiki | 貓 | #8050CC |
| F | 市場物件經營型 | 雷克 Rex | 貓頭鷹 | #4386BC |

- 只對應開發類型；銷售路線（`salStyleDefinitions`）不配角色。
- V4 職業（社區開發刺客等）、主管／超業／傳承收藏 IP 全部保留，不被取代。

### 1.5 測評計分（未改動）
`scoreQuizPart(part)` 依各題選項加權，平手依 cost → start → worst → `QUIZ_TIE_ORDER` 排序；`calculateAndApplyResults` 取第一名。手選結果另存（`formalManualDevCode` 等）。

### 1.6 任務與 EXP（未改動）
- 任務：`routeTasksData[route].slots`（主線／支線），完成後 `addCapabilityExp(cat, item, points)`；每 60 EXP 升一級。
- 遊戲幣 `userCoins`、盲盒券 `gachaTickets`、收藏 `userWarehouse`（星等、碎片）。

### 1.7 儲存方式（未改動）
- localStorage，所有個人資料 key 都是 `sinyi-` 前綴（示範新人切換會整包打包）。
- 本次唯一新增：`sessionStorage['squad-splash-seen']`，只記本分頁是否看過開場；不碰 localStorage、不用 `sinyi-` 前綴。

### 1.8 素材
- 既有：`assets/v4/`（職業、IP）、根目錄進化圖等。
- 新增：`assets/squad/backgrounds/guild-plaza.jpg`（PO 提供的公會廣場背景）、`assets/squad/reference/squad-lineup-v1.png`（PO 提供的原圖，不覆寫）、`assets/squad/preview/*-crop-preview.png`（從原圖裁切去背的**暫用預覽**，畫面上標「預覽素材」）。
- 缺少的正式素材見 `ASSET_MANIFEST.md`。

## 2. 本次完成（第 1～3 階段）

| 階段 | 內容 | 檔案 |
|---|---|---|
| 1 盤點 | 本文件第 1 節 | `REDESIGN_PLAN.md` |
| 2 Design System＋角色資料 | Tokens（品牌色、五色、描邊、硬陰影、字級）、共用元件（面板、按鈕、徽章、對話框、進度條、放射光、列表列、預覽標籤）、畫面主題 | `design-tokens.css` `components.css` `squad-theme.css` |
| | 角色資料、對話模板（暫定）、素材對照 | `squad-characters.js` `character-dialogues.js` `character-assets.js` |
| 3 核心畫面 | 開場封面、推薦結果、首頁 Dashboard | `squad-ui.js`、`index.html`（新增 7 行引用） |

### 2.1 開場封面（高度遊戲化）
- 藍色放射光＋網點、粗描邊黃色標題「信義新星」、標語「和你的開發夥伴，一起出發！」、五人兩排集結、五色名牌、「開始冒險 ▶」。
- 每個分頁只顯示一次（`sessionStorage`）；`?splash=1` 可強制顯示（測試／展示用）；Enter / Esc 可關閉。
- 背景使用 PO 提供的萬境城公會廣場（`assets/squad/backgrounds/guild-plaza.jpg`），上層疊淡放射光與底部深藍漸層壓字；推薦結果面板頂部也淡淡帶入同一張廣場。

### 2.2 推薦結果（高度遊戲化）
- 「找到你的開發夥伴！」＋角色卡（名字、英文名、定位、個性）＋對話框（台詞標示暫定）。
- **保留**：開發／銷售兩張職業卡、⇄ 更換、測驗結果與分數（推薦原因）、回到題目修改、學長一句話、「確認職業，進入主城」。
- 更換開發路線後夥伴即時切換；更換銷售路線不影響夥伴。

### 2.3 首頁 Dashboard（中度遊戲化）
- 順序：成長狀態（Lv、EXP 進度、開發／銷售路線）→ 今日陪伴（角色圖高 ≤124px，不佔滿首屏；點對話框換一句）→ 下一步行動（沿用既有「出發冒險」「全部任務」節點）→ 情境提醒 → 今日任務（目前路線未完成任務前 3 筆，含 EXP／幣獎勵）→ 我的收藏夥伴（既有編隊 IP）。
- 全部只讀既有資料；等級、EXP、金幣變動時即時刷新。

## 3. 後續階段（未做）
| 階段 | 範圍 | 遊戲化程度 |
|---|---|---|
| 4 | 測評頁角色化（題目卡改漫畫外觀、夥伴陪答） | 中 |
| 5 | 開發任務頁角色化（依路線顯示夥伴提示） | 中 |
| 6 | 能力頁、成就／升級動畫換成漫畫風 | 中～高 |
| 7 | 資料、閱讀、AI 報告、店長後台：只換 Tokens 與字體 | 低 |
| — | 正式角色素材替換預覽（見 `ASSET_MANIFEST.md`）、Character Bible 正式台詞替換暫定台詞 | — |

## 4. 驗證紀錄（2026-11-27，本機）
- 服務方式：本機靜態伺服器，以子路徑 `/repo/`（改版）與 `/before/`（main 的 git worktree）同時提供，模擬 GitHub Pages 子路徑。
- **推薦結果一致**：20 組作答（A／B／C／D／E／F 偏好各 1 組＋14 組隨機）在改版前後的開發、銷售排名與分數完全相同（逐字比對）。
- **任務／EXP／收藏**：同一劇本（完成測驗 → 固定亂數抽 4 次盲盒 → 加 70 EXP），改版前後的金幣、盲盒券、EXP、等級、收藏清單（含星等）、localStorage key 完全相同。
- **重新整理不遺失**：上述狀態重新整理後不變；開場不重複出現。
- **Console**：新分頁載入改版頁並切換主城、任務、夥伴、地圖，無任何錯誤或警告。
- **手機寬度**：360／390／430 三種寬度，三個核心畫面 `scrollWidth - clientWidth = 0`（無水平溢出），截圖見 `docs/redesign-v1/compare.html`。
- 說明：截圖時預覽視窗在背景執行，CSS 動畫會停在第一格，所以截圖前把有限次數的動畫快轉到結束（等同使用者 0.5 秒後看到的畫面）。
- `prefers-reduced-motion`：以程式碼檢查確認（所有進場、光芒旋轉、彈出動畫在 reduce 時關閉）；本機工具無法模擬該媒體查詢，未實機截圖。

## 5. 風險
| 風險 | 影響 | 對策 |
|---|---|---|
| 暫用預覽素材被誤當正式素材 | 對外展示時品質不一 | 畫面一律標示「預覽素材」；`character-assets.js` 以 `status` 區分 |
| 包裝函式順序依賴 | 其他檔案日後重新指派 `v4RenderAwaken` / `v4RenderLobby` / `v4RenderHud` 時可能蓋掉包裝 | `squad-ui.js` 放最後載入；包裝內全部 try/catch，失敗只少畫面不影響功能 |
| theme-v4 的 `!important` 規則 | 部分覆寫需要 `!important` | 只在 `#card-recommendation.squad-awaken`、`#squad-dash` 範圍內使用 |
| 首頁移除夜景舞台 | 主城站位、限時召喚角落圖不再顯示 | 收藏夥伴改在 Dashboard 列出；限時召喚改成情境提醒；舊節點仍在 DOM 中，回滾即恢復 |
| 台詞為暫定 | 語氣與 Character Bible 不一致 | 畫面標示「台詞暫定」；集中在 `character-dialogues.js` 方便替換 |

## 6. 回滾方式
1. **整體回滾**：`git switch main`（本分支未合併，main 不受影響）。
2. **只關閉新畫面、保留檔案**：在 `index.html` 刪除 `design-tokens.css`、`components.css`、`squad-theme.css`、`squad-characters.js`、`character-dialogues.js`、`character-assets.js`、`squad-ui.js` 共 7 行引用即可回到 V4 畫面。
3. 資料不需要清理：本次沒有寫入任何 localStorage；`sessionStorage['squad-splash-seen']` 關閉分頁即消失。
