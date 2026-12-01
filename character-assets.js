/* =========================================================
   夥伴與產品封面素材對照
   - 路徑一律用相對路徑（./assets/...），相容 GitHub Pages 子路徑部署（/sinyi-mentor-anime/）。
   - 開發夥伴單人圖使用原本的裁切預覽；銷售合圖與產品封面使用提供的原圖。
   - 正式素材到位後：把檔案放到 assets/squad/characters/，並在 formal 填入檔名、status 改為 'formal'。
     缺少的正式素材清單見 ASSET_MANIFEST.md。
   - 原圖 assets/squad/reference/squad-lineup-v1.png 不覆寫。
   ========================================================= */
const SQUAD_ASSET_BASE = './assets/squad/';

const SQUAD_ASSETS = {
  lineup: {
    reference: 'reference/squad-lineup-v1.png',             // 外型基準（白底原圖）
    preview: 'preview/squad-lineup-cutout-preview.png',     // 暫用：整張去背
    formal: null,                                           // 正式：splash-lineup.png（待補）
    status: 'preview'
  },
  // 萬境城・尋路者公會廣場背景（PO 提供，2026-11-27）。941×1672 JPEG。
  plaza:  { preview: null, formal: 'backgrounds/guild-plaza.jpg', status: 'formal' },
  cover: { preview: null, formal: 'characters/product-cover.png', status: 'formal' },
  salesLineup: { preview: null, formal: 'characters/sales-lineup.png', status: 'formal' },
  barlow: { preview: 'preview/barlow-crop-preview.png', formal: null, status: 'preview' },
  kiro:   { preview: 'preview/kiro-crop-preview.png',   formal: null, status: 'preview' },
  lumi:   { preview: 'preview/lumi-crop-preview.png',   formal: null, status: 'preview' },
  kiki:   { preview: 'preview/kiki-crop-preview.png',   formal: null, status: 'preview' },
  rex:    { preview: 'preview/rex-crop-preview.png',    formal: null, status: 'preview' }
};

// 回傳 { src, isPreview }；正式素材優先
function squadAsset(key) {
  const entry = SQUAD_ASSETS[key];
  if (!entry) return { src: '', isPreview: false };
  if (entry.status === 'formal' && entry.formal) return { src: SQUAD_ASSET_BASE + entry.formal, isPreview: false };
  if (!entry.preview) return { src: '', isPreview: false }; // 素材尚未放入：不載入，避免 404
  return { src: SQUAD_ASSET_BASE + entry.preview, isPreview: true };
}
