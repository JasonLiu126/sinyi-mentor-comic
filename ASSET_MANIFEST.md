# 素材清單（Character-driven UI V1.0）

- 外型基準：`assets/squad/reference/squad-lineup-v1.png`（1961×802，白底；不可覆寫、不可重新設計造型）。
- 畫風：美式誇張漫畫、粗黑描邊、Cel Shading、大色塊；避免日系美型、Q 版大眼、3D 公仔、霓虹、玻璃擬態。
- 正式素材放入 `assets/squad/characters/`（背景放 `assets/squad/backgrounds/`），再到 `character-assets.js` 填 `formal` 檔名並把 `status` 改成 `'formal'`，畫面就會自動改用，並拿掉「預覽素材」標籤。
- 路徑一律相對（`./assets/...`），相容 GitHub Pages 子路徑。

## 1. 目前已有

| 檔案 | 狀態 | 說明 |
|---|---|---|
| `assets/squad/reference/squad-lineup-v1.png` | 原圖 | PO 提供的五人合圖（由左到右：巴洛、奇洛、露米、琪克、雷克） |
| `assets/squad/preview/{barlow,kiro,lumi,kiki,rex}-crop-preview.png` | **暫用預覽** | 從原圖裁切並去白底；解析度受原圖限制（高約 590～790px），白邊處可能有些微殘留 |
| `assets/squad/backgrounds/guild-plaza.jpg` | 正式 | PO 提供的萬境城・尋路者公會廣場（941×1672，9:16）；用於開場封面與推薦結果面板背景 |
| `assets/squad/preview/squad-lineup-cutout-preview.png` | **暫用預覽** | 整張去白底（目前畫面未使用，留作備用） |

## 2. 缺少的正式素材

優先級：P0＝三個核心畫面立即需要；P1＝下一階段（測評／任務頁）；P2＝之後。
全部需要**透明背景 PNG**（或 WebP），保留粗黑外描邊，四周留 4% 安全邊，角色腳底對齊畫布底邊（方便 `object-position: bottom`）。

| 優先 | 檔名 | 用途 | 尺寸（px） | 比例 | 透明背景 | 姿勢 | 表情 |
|---|---|---|---|---|---|---|---|
| P1 | `backgrounds/guild-plaza@2x.jpg` | 開場背景高解析版（目前 941×1672，高解析手機上略軟） | 1290×2292 以上 | 9:16 | 否 | — | — |
| P0 | `characters/splash-lineup.png` | 開場五人集結主視覺（取代目前用五張裁切圖排的兩排站位） | 1500×1420 | 約 1:0.95 | 是 | 依合圖造型的集結站位；後排 巴洛／琪克／雷克，前排 奇洛／露米 | 自信、有活力 |
| P0 | `characters/barlow-full.png` | 推薦結果角色卡、首頁今日陪伴 | 900×1350 | 2:3 | 是 | 雙手抱胸站姿（同合圖） | 穩重微笑 |
| P0 | `characters/kiro-full.png` | 同上 | 900×1350 | 2:3 | 是 | 比讚站姿（同合圖） | 露齒笑、熱血 |
| P0 | `characters/lumi-full.png` | 同上 | 900×1350 | 2:3 | 是 | 雙手叉腰（同合圖） | 眨眼開心 |
| P0 | `characters/kiki-full.png` | 同上 | 900×1350 | 2:3 | 是 | 插口袋、吹泡泡糖（同合圖） | 慵懶酷 |
| P0 | `characters/rex-full.png` | 同上 | 900×1350 | 2:3 | 是 | 托腮思考（同合圖） | 冷靜審視 |
| P1 | `characters/{id}-bust-happy.png` ×5 | 首頁今日陪伴（半身，取代全身縮圖）、任務完成 | 600×600 | 1:1 | 是 | 胸口以上 | 開心 |
| P1 | `characters/{id}-bust-think.png` ×5 | 情境提醒、測評題目陪答 | 600×600 | 1:1 | 是 | 胸口以上 | 思考／提醒 |
| P1 | `characters/{id}-bust-cheer.png` ×5 | 升級、主線完成 | 600×600 | 1:1 | 是 | 胸口以上，舉手歡呼 | 興奮 |
| P1 | `characters/{id}-icon.png` ×5 | 小頭像（HUD、任務列、名牌） | 256×256 | 1:1 | 是 | 頭部 | 招牌表情 |
| P2 | `characters/{id}-found.png` ×5 | 推薦結果「找到夥伴」登場姿勢 | 900×1350 | 2:3 | 是 | 朝鏡頭伸手邀請 | 興奮 |
| P2 | `characters/{id}-prop.png` ×5 | 角色道具（依 Character Bible） | 400×400 | 1:1 | 是 | — | — |
| P2 | `ui/burst-blue.png` | 漫畫放射光（目前用 CSS 繪製，可不做） | 1080×1080 | 1:1 | 是 | — | — |

`{id}` = `barlow` / `kiro` / `lumi` / `kiki` / `rex`。

## 3. 注意事項
- 不可使用網路圖片，也不可用簡易 SVG 冒充正式角色。
- `splash-style-reference.png` 只參考美術風格與構圖；其中既有遊戲的角色與品牌不可使用。此檔目前**不在 repo 中**，本次未參考。
- 交付時請一併提供原始分層檔，方便之後做表情差分。

## 4. 漫畫版（canvas-comic）全產品換風格後，仍是舊畫風的素材

| 優先 | 現有檔案 | 用途 | 建議 |
|---|---|---|---|
| — | `assets/v4/class-*.png`（舊 V4 職業立繪） | 2026-11-30 起已不使用，改由五位開發夥伴取代 | 不需重繪；正式夥伴素材見上方第 2 節 |
| — | `assets/v4/mentor_face.jpg`、`mentor-chibi.png`、`mentor_guild.jpg` | 2026-11-30 起畫面已拿掉學長頭像 | 若日後要恢復學長，再提供漫畫風頭像 512×512（1:1） |
| — | 托尼、超業、傳承等收藏 IP 圖 | 收藏、召喚、圖鑑 | 既有 IP，依規範不替換 |
