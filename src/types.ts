export type FrameId =
  | 'strip4' | 'strip3' | 'strip2'
  | 'grid4' | 'grid6'
  | 'diptych' | 'triptych'
  | 'polaroid' | 'widescreen'
  | 'filmroll' | 'bigsmall' | 'mosaic'
  | 'scrapbook' | 'instax' | 'diagonal'
  | 'magazine' | 'bento' | 'heart'
  | 'freeform2' | 'freeform3' | 'freeform4' | 'canvas3' | 'canvas4';

export type FilterId =
  | 'normal' | 'bw' | 'sepia' | 'vivid'
  | 'cool' | 'warm' | 'fade' | 'dramatic'
  | 'lomo' | 'dreamy' | 'golden' | 'noir';

export type ThemeId =
  | 'white' | 'black' | 'pink' | 'lavender'
  | 'mint' | 'peach' | 'sky' | 'gold'
  | 'rose' | 'forest' | 'denim' | 'sunset'
  | 'holographic' | 'bubblegum' | 'matcha' | 'sakura'
  | 'midnight' | 'vintage' | 'cotton' | 'neon_dark'
  | 'caramel' | 'ocean' | 'cherry' | 'moss';

export type BgId =
  | 'none' | 'stars' | 'bokeh' | 'waves'
  | 'confetti' | 'hearts' | 'grid' | 'polkadot'
  | 'bubbles' | 'flowers' | 'triangles' | 'circuit'
  | 'clouds' | 'snow' | 'sparkles' | 'doodle'
  | 'aurora' | 'neon' | 'galaxy' | 'sunset'
  | 'paper' | 'retro_grid' | 'watercolor' | 'stardust' | 'blossom' | 'lace';

export type BorderDecoId =
  | 'none' | 'dots' | 'dashes' | 'double' | 'rounded_thick'
  | 'glow' | 'rainbow' | 'vintage' | 'neon_pulse';

export type CaptionFontId =
  | 'default' | 'handwritten' | 'mono' | 'serif' | 'rounded' | 'elegant';

export interface FrameConfig  { id: FrameId; label: string; slots: number; aspect: string; }
export interface FilterConfig { id: FilterId; label: string; css: string; preview: string; }
export interface ThemeConfig  { id: ThemeId; label: string; card: string; border: string; text: string; accent: string; grad: string; }
export interface BgConfig     { id: BgId; label: string; emoji: string; }

export interface StickerItem {
  id: string; emoji: string; x: number; y: number; scale: number;
}

export interface TextOverlayItem {
  id: string; text: string; x: number; y: number;
  fontSize: number; color: string; fontStyle: 'normal' | 'bold' | 'italic';
}

export interface SlotTransform { x: number; y: number; w: number; rot: number; }

export interface BurstResult { slotIndex: number; photos: string[]; }

export interface AppPreset {
  id: string; name: string;
  frameId: FrameId; filterId: FilterId; themeId: ThemeId; bgId: BgId;
  borderDecoId: BorderDecoId; captionFontId: CaptionFontId;
  washiEnabled: boolean; washiStyle: string;
}

export interface HistorySnapshot {
  stickers: StickerItem[];
  textOverlays: TextOverlayItem[];
  photos: (string | null)[];
}
