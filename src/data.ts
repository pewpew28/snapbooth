import type { FrameConfig, FilterConfig, ThemeConfig, BgConfig, BorderDecoId, CaptionFontId } from './types';

export const FRAMES: FrameConfig[] = [
  { id: 'strip4',    label: 'Strip 4',    slots: 4, aspect: '3/4' },
  { id: 'strip3',    label: 'Strip 3',    slots: 3, aspect: '3/4' },
  { id: 'strip2',    label: 'Strip 2',    slots: 2, aspect: '3/4' },
  { id: 'grid4',     label: 'Grid 2×2',  slots: 4, aspect: '1/1' },
  { id: 'grid6',     label: 'Grid 2×3',  slots: 6, aspect: '1/1' },
  { id: 'diptych',   label: 'Diptych',   slots: 2, aspect: '4/5' },
  { id: 'triptych',  label: 'Triptych',  slots: 3, aspect: '4/5' },
  { id: 'polaroid',  label: 'Polaroid',  slots: 1, aspect: '1/1' },
  { id: 'widescreen',label: 'Widescreen',slots: 1, aspect: '16/9' },
  { id: 'filmroll',  label: 'Film Roll', slots: 4, aspect: '3/4' },
  { id: 'bigsmall',  label: 'Big+Small', slots: 3, aspect: '3/4' },
  { id: 'mosaic',    label: 'Mosaic',    slots: 3, aspect: '1/1' },
  { id: 'scrapbook', label: 'Scrapbook', slots: 3, aspect: '3/4' },
  { id: 'instax',    label: 'Instax',    slots: 3, aspect: '1/1' },
  { id: 'diagonal',  label: 'Diagonal',  slots: 4, aspect: '3/4' },
  { id: 'magazine',  label: 'Magazine',  slots: 3, aspect: '4/5' },
  { id: 'bento',     label: 'Bento',     slots: 4, aspect: '1/1' },
  { id: 'heart',     label: 'Heart 💖',  slots: 4, aspect: '1/1' },
  { id: 'freeform2', label: 'Free×2 ✦',  slots: 2, aspect: '3/4' },
  { id: 'freeform3', label: 'Free×3 ✦',  slots: 3, aspect: '3/4' },
  { id: 'freeform4', label: 'Free×4 ✦',  slots: 4, aspect: '3/4' },
  { id: 'canvas3',   label: 'Canvas 3 🎨',slots: 3, aspect: '3/4' },
  { id: 'canvas4',   label: 'Canvas 4 🎨',slots: 4, aspect: '1/1' },
];

export const FILTERS: FilterConfig[] = [
  { id: 'normal',   label: 'Normal',   css: 'none',                                                       preview: '🌈' },
  { id: 'bw',       label: 'B&W',      css: 'grayscale(1)',                                                preview: '⬛' },
  { id: 'sepia',    label: 'Sepia',    css: 'sepia(0.8)',                                                  preview: '🟫' },
  { id: 'vivid',    label: 'Vivid',    css: 'saturate(1.8) contrast(1.1)',                                 preview: '🌟' },
  { id: 'cool',     label: 'Cool',     css: 'hue-rotate(30deg) saturate(1.2)',                             preview: '🔵' },
  { id: 'warm',     label: 'Warm',     css: 'sepia(0.3) saturate(1.4) brightness(1.05)',                   preview: '🟠' },
  { id: 'fade',     label: 'Fade',     css: 'opacity(0.85) brightness(1.1) saturate(0.8)',                 preview: '🌫️' },
  { id: 'dramatic', label: 'Dramatic', css: 'contrast(1.4) brightness(0.9) saturate(1.2)',                 preview: '🎭' },
  { id: 'lomo',     label: 'Lomo',     css: 'saturate(1.5) contrast(1.3) brightness(0.9)',                 preview: '🎞️' },
  { id: 'dreamy',   label: 'Dreamy',   css: 'brightness(1.1) saturate(0.9) blur(0.3px)',                   preview: '💭' },
  { id: 'golden',   label: 'Golden',   css: 'sepia(0.5) saturate(1.3) brightness(1.1) hue-rotate(-10deg)', preview: '✨' },
  { id: 'noir',     label: 'Noir',     css: 'grayscale(1) contrast(1.5) brightness(0.85)',                 preview: '🖤' },
];

export const THEMES: ThemeConfig[] = [
  { id: 'white',       label: 'Pure White',   card: '#ffffff',                                         border: '#e5e7eb', text: '#1f2937', accent: '#8b5cf6', grad: 'linear-gradient(135deg,#f3f0ff,#fff)' },
  { id: 'black',       label: 'Matte Black',  card: '#1a1a2e',                                         border: '#374151', text: '#f9fafb', accent: '#a78bfa', grad: 'linear-gradient(135deg,#1a1a2e,#16213e)' },
  { id: 'pink',        label: 'Barbie Pink',  card: '#fce7f3',                                         border: '#f9a8d4', text: '#831843', accent: '#ec4899', grad: 'linear-gradient(135deg,#fce7f3,#fdf2f8)' },
  { id: 'lavender',    label: 'Lavender',     card: '#ede9fe',                                         border: '#c4b5fd', text: '#4c1d95', accent: '#8b5cf6', grad: 'linear-gradient(135deg,#ede9fe,#f5f3ff)' },
  { id: 'mint',        label: 'Mint Fresh',   card: '#d1fae5',                                         border: '#6ee7b7', text: '#064e3b', accent: '#10b981', grad: 'linear-gradient(135deg,#d1fae5,#ecfdf5)' },
  { id: 'peach',       label: 'Peach',        card: '#fff7ed',                                         border: '#fdba74', text: '#7c2d12', accent: '#f97316', grad: 'linear-gradient(135deg,#fff7ed,#fffbeb)' },
  { id: 'sky',         label: 'Sky Blue',     card: '#e0f2fe',                                         border: '#7dd3fc', text: '#0c4a6e', accent: '#0ea5e9', grad: 'linear-gradient(135deg,#e0f2fe,#f0f9ff)' },
  { id: 'gold',        label: 'Gold Luxe',    card: '#fefce8',                                         border: '#fde047', text: '#713f12', accent: '#eab308', grad: 'linear-gradient(135deg,#fefce8,#fef9c3)' },
  { id: 'rose',        label: 'Rose Gold',    card: '#fff1f2',                                         border: '#fda4af', text: '#881337', accent: '#f43f5e', grad: 'linear-gradient(135deg,#fff1f2,#fce7eb)' },
  { id: 'forest',      label: 'Forest',       card: '#f0fdf4',                                         border: '#86efac', text: '#14532d', accent: '#22c55e', grad: 'linear-gradient(135deg,#f0fdf4,#dcfce7)' },
  { id: 'denim',       label: 'Denim',        card: '#eff6ff',                                         border: '#93c5fd', text: '#1e3a8a', accent: '#3b82f6', grad: 'linear-gradient(135deg,#eff6ff,#dbeafe)' },
  { id: 'sunset',      label: 'Sunset',       card: '#fff7ed',                                         border: '#fb923c', text: '#7c2d12', accent: '#ef4444', grad: 'linear-gradient(135deg,#fff7ed,#fef2f2)' },
  { id: 'holographic', label: 'Holo ✨',      card: 'linear-gradient(135deg,#fce7f3,#ede9fe,#dbeafe)', border: '#c4b5fd', text: '#4c1d95', accent: '#8b5cf6', grad: 'linear-gradient(135deg,#fdf4ff,#ede9fe)' },
  { id: 'bubblegum',   label: 'Bubblegum',    card: '#fdf2f8',                                         border: '#f0abfc', text: '#701a75', accent: '#d946ef', grad: 'linear-gradient(135deg,#fdf2f8,#fdf4ff)' },
  { id: 'matcha',      label: 'Matcha',       card: '#f7fee7',                                         border: '#bef264', text: '#365314', accent: '#84cc16', grad: 'linear-gradient(135deg,#f7fee7,#ecfccb)' },
  { id: 'sakura',      label: 'Sakura 🌸',    card: '#fff0f6',                                         border: '#ffb3c6', text: '#6d1a3e', accent: '#ff4d8d', grad: 'linear-gradient(135deg,#fff0f6,#fff8fb)' },
  { id: 'midnight',    label: 'Midnight 🌙',  card: '#0f0c29',                                         border: '#4a3f6b', text: '#e2d9f3', accent: '#b388ff', grad: 'linear-gradient(135deg,#0f0c29,#302b63)' },
  { id: 'vintage',     label: 'Vintage 📷',   card: '#f5efe0',                                         border: '#c9a96e', text: '#3d2b1f', accent: '#b07d3a', grad: 'linear-gradient(135deg,#f5efe0,#ede3c8)' },
  { id: 'cotton',      label: 'Cotton 🍬',    card: 'linear-gradient(135deg,#fff0fa,#f0f8ff,#f0fff4)', border: '#f9c4e1', text: '#5a3060', accent: '#ff80c0', grad: 'linear-gradient(135deg,#fff0fa,#e8f4ff)' },
  { id: 'neon_dark',   label: 'Neon Dark ⚡', card: '#080015',                                         border: '#00ffcc44', text: '#ccffee', accent: '#00ffcc', grad: 'linear-gradient(135deg,#080015,#0d002a)' },
  { id: 'caramel',     label: 'Caramel ☕',   card: '#fdf0e0',                                         border: '#e8a96a', text: '#4a2800', accent: '#c87941', grad: 'linear-gradient(135deg,#fdf0e0,#fae5cc)' },
  { id: 'ocean',       label: 'Ocean 🌊',     card: '#e8f8ff',                                         border: '#5bc4e8', text: '#00334e', accent: '#0099cc', grad: 'linear-gradient(135deg,#e8f8ff,#cceeff)' },
  { id: 'cherry',      label: 'Cherry 🍒',    card: '#fff0f0',                                         border: '#ff8080', text: '#5c0000', accent: '#e60026', grad: 'linear-gradient(135deg,#fff0f0,#ffe0e0)' },
  { id: 'moss',        label: 'Moss 🍃',      card: '#f2f7ee',                                         border: '#8ab870', text: '#1e3a10', accent: '#4a8c2a', grad: 'linear-gradient(135deg,#f2f7ee,#e6f0de)' },
];

export const BACKGROUNDS: BgConfig[] = [
  { id: 'none',      label: 'Polos',      emoji: '⬜' },
  { id: 'stars',     label: 'Bintang',    emoji: '⭐' },
  { id: 'bokeh',     label: 'Bokeh',      emoji: '🔮' },
  { id: 'waves',     label: 'Ombak',      emoji: '🌊' },
  { id: 'confetti',  label: 'Confetti',   emoji: '🎉' },
  { id: 'hearts',    label: 'Hearts',     emoji: '💖' },
  { id: 'grid',      label: 'Grid',       emoji: '⊞' },
  { id: 'polkadot',  label: 'Polkadot',   emoji: '⚫' },
  { id: 'bubbles',   label: 'Gelembung',  emoji: '🫧' },
  { id: 'flowers',   label: 'Bunga',      emoji: '🌸' },
  { id: 'triangles', label: 'Segitiga',   emoji: '🔺' },
  { id: 'circuit',   label: 'Circuit',    emoji: '🔌' },
  { id: 'clouds',    label: 'Awan',       emoji: '☁️' },
  { id: 'snow',      label: 'Salju',      emoji: '❄️' },
  { id: 'sparkles',  label: 'Sparkles',   emoji: '✨' },
  { id: 'doodle',    label: 'Doodle',     emoji: '🎨' },
  { id: 'aurora',    label: 'Aurora',     emoji: '🌌' },
  { id: 'neon',      label: 'Neon',       emoji: '💡' },
  { id: 'galaxy',    label: 'Galaxy',     emoji: '🌠' },
  { id: 'sunset',    label: 'Sunset Sky', emoji: '🌅' },
  { id: 'paper',     label: 'Kertas',     emoji: '📄' },
  { id: 'retro_grid',label: 'Retro Grid', emoji: '🔲' },
  { id: 'watercolor',label: 'Watercolor', emoji: '🎨' },
  { id: 'stardust',  label: 'Stardust',   emoji: '🌌' },
  { id: 'blossom',   label: 'Blossom',    emoji: '🌷' },
  { id: 'lace',      label: 'Lace',       emoji: '🕸️' },
];

export const STICKERS = [
  '⭐','💫','🌟','✨','🎀','🎊','🎉','🎈',
  '💖','💕','💗','💓','🌸','🌺','🌼','🌻',
  '🦋','🐝','🌈','☀️','🌙','⚡','🔥','💎',
  '👑','🎭','🎪','🎨','🍀','🌿','🍓','🍑',
  '🤍','🖤','❤️','🧡','💛','💚','💙','💜',
];


export interface BorderDecoConfig {
  id: BorderDecoId;
  label: string;
  emoji: string;
  css: (accent: string) => Record<string, string | number | undefined>;
}

export const BORDER_DECOS: BorderDecoConfig[] = [
  { id: 'none',          label: 'Polos',        emoji: '⬜', css: () => ({}) },
  { id: 'dots',          label: 'Titik-titik',  emoji: '⚫', css: (a) => ({ outline: `3px dotted ${a}`, outlineOffset: '-3px' }) },
  { id: 'dashes',        label: 'Putus-putus',  emoji: '〰️', css: (a) => ({ outline: `2px dashed ${a}88`, outlineOffset: '-2px' }) },
  { id: 'double',        label: 'Double',       emoji: '🔲', css: (a) => ({ boxShadow: `inset 0 0 0 2px ${a}, inset 0 0 0 4px ${a}33` }) },
  { id: 'rounded_thick', label: 'Tebal',        emoji: '🟦', css: (a) => ({ boxShadow: `inset 0 0 0 3px ${a}` }) },
  { id: 'glow',          label: 'Glow',         emoji: '✨', css: (a) => ({ boxShadow: `inset 0 0 0 1.5px ${a}, 0 0 12px ${a}55, 0 0 24px ${a}22` }) },
  { id: 'rainbow',       label: 'Rainbow',      emoji: '🌈', css: () => ({ outline: '3px solid transparent', outlineOffset: '-3px', backgroundClip: 'padding-box', boxShadow: 'inset 0 0 0 3px transparent', borderImage: 'linear-gradient(135deg,#ff0080,#ff8c00,#40e0d0,#8b5cf6) 1' }) },
  { id: 'vintage',       label: 'Vintage',      emoji: '📷', css: (a) => ({ boxShadow: `inset 0 0 0 2px ${a}88, inset 0 0 0 5px ${a}22, inset 0 0 0 7px ${a}11` }) },
  { id: 'neon_pulse',    label: 'Neon',         emoji: '💡', css: (a) => ({ boxShadow: `inset 0 0 0 2px ${a}, 0 0 8px ${a}99, 0 0 20px ${a}44` }) },
];

export interface CaptionFontConfig {
  id: CaptionFontId;
  label: string;
  fontFamily: string;
  preview: string;
}

export const CAPTION_FONTS: CaptionFontConfig[] = [
  { id: 'default',     label: 'Default',      fontFamily: "'DM Sans', sans-serif",                              preview: 'Abc' },
  { id: 'handwritten', label: 'Handwritten',  fontFamily: "'Caveat', cursive",                                  preview: 'Abc' },
  { id: 'mono',        label: 'Monospace',    fontFamily: "'Space Mono', monospace",                            preview: 'Abc' },
  { id: 'serif',       label: 'Serif',        fontFamily: "'Playfair Display', serif",                          preview: 'Abc' },
  { id: 'rounded',     label: 'Rounded',      fontFamily: "'Nunito', sans-serif",                               preview: 'Abc' },
  { id: 'elegant',     label: 'Elegant',      fontFamily: "'Cormorant Garamond', serif",                        preview: 'Abc' },
];

export const SLOT_BORDER_COLORS = [
  { label: 'Tema',    value: 'theme' },
  { label: 'Putih',   value: '#ffffff' },
  { label: 'Hitam',   value: '#111111' },
  { label: 'Pink',    value: '#ff4d8d' },
  { label: 'Ungu',    value: '#8b5cf6' },
  { label: 'Cyan',    value: '#06b6d4' },
  { label: 'Kuning',  value: '#fbbf24' },
  { label: 'Hijau',   value: '#22c55e' },
  { label: 'Merah',   value: '#ef4444' },
  { label: 'Gold',    value: '#f59e0b' },
];

export const WASHI_TAPE_STYLES = [
  { id: 'yellow',   color: 'rgba(255,220,80,0.7)',  label: 'Kuning' },
  { id: 'pink',     color: 'rgba(255,150,180,0.7)', label: 'Pink' },
  { id: 'blue',     color: 'rgba(100,180,255,0.7)', label: 'Biru' },
  { id: 'mint',     color: 'rgba(100,230,180,0.7)', label: 'Mint' },
  { id: 'lavender', color: 'rgba(180,150,255,0.7)', label: 'Lavender' },
  { id: 'stripe',   color: 'rgba(255,220,80,0.7)',  label: 'Stripe', pattern: true },
];

