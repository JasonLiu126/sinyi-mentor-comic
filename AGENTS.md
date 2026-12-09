# 漫畫版（canvas-comic）

- 2026-11-27 依使用者要求，從 GitHub 版 repo 的本機分支 `redesign/character-ui-v1`（commit 5a60423）複製出的獨立版本。網址 http://127.0.0.1:4323/ ，啟動：`npm run canvas:comic`（或 `node canvas-comic/server.mjs`）。
- 使用者指定：**整個產品改成美式漫畫遊戲風，不保留以前的 V4 木質／金色風格**。新的畫面需求請在本目錄修改；不要同步到 canvas/、canvas-experimental/、canvas-anime/。
- 只改外觀；測評計分、任務、EXP、遊戲幣、收藏／盲盒／升星／融合、銷售雙軌、localStorage 資料都與原版相同。
- 風格說明、改動檔案與驗證紀錄：`COMIC_VERSION.md`；角色化改版計畫：`REDESIGN_PLAN.md`；缺少素材：`ASSET_MANIFEST.md`。
- 角色外型唯一基準：`assets/squad/reference/squad-lineup-v1.png`，不可重新設計。
- 2026-12-04 使用者指定：**後台（admin.html，店長／區主管／PM／PO 共用）改成一般企業管理後台風格**（淺色、深色頂欄、白色側欄、灰底表頭、藍色主按鈕），樣式在 `admin-clean.css`；新人 APP 維持漫畫風。後台不要再套回漫畫風。
- 2026-12-07 使用者要求：本機漫畫版改成以線上版 https://jasonliu126.github.io/sinyi-mentor-comic/ （GitHub main 4286b26）為準。新人 APP 畫面（開場、登入、測驗、雙夥伴、主城、地圖）用線上版；後台（admin.html／manager.js／pm.js）、題庫與任務設定（quiz-data-v4.js／content-v4.js）、任務判定（task-verify-v4.js）保留本機版。合併前備份：backups/canvas-comic-before-online-merge-2026-12-07/。之後的 Prototype 調整在本目錄做，不要推上 GitHub，除非使用者明確要求。

- 2026-12-07 PO 指定：本機這版＝**第一階段（試行）版本**；已拿掉抽 IP、小學堂入口。第二階段功能之後另做，不要直接加回這版；線上 sinyi-mentor-comic 的更新也不要再整包合併進來覆蓋這版，要合併前先問使用者。

- 2026-12-08 使用者要求切兩版：本目錄＝**第一階段版**（另外的完整版在 `../canvas-comic-full/`，4325）。第一階段版不放抽 IP、小學堂、切換新人，測試後台只在 `?testAdmin=1` 時出現；兩版都拿掉主城「萬境城」招牌。UI Flow（docs/ui-flow）用這版拍。
