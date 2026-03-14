export type FrameId =
  | 'strip4' | 'strip3' | 'strip2'
  | 'grid4' | 'grid6'
  | 'diptych' | 'triptych'
  | 'polaroid' | 'widescreen'
  | 'filmroll' | 'bigsmall' | 'mosaic'
  | 'scrapbook' | 'instax' | 'diagonal'
  | 'magazine' | 'bento' | 'heart';

export type FilterId =
  | 'normal' | 'bw' | 'sepia' | 'vivid'
  | 'cool' | 'warm' | 'fade' | 'dramatic'
  | 'lomo' | 'dreamy' | 'golden' | 'noir';

export type ThemeId =
  | 'white' | 'black' | 'pink' | 'lavender'
  | 'mint' | 'peach' | 'sky' | 'gold'
  | 'rose' | 'forest' | 'denim' | 'sunset'
  | 'holographic' | 'bubblegum' | 'matcha' | 'sakura';

export type BgId =
  | 'none' | 'stars' | 'bokeh' | 'waves'
  | 'confetti' | 'hearts' | 'grid' | 'polkadot'
  | 'bubbles' | 'flowers' | 'triangles' | 'circuit'
  | 'clouds' | 'snow' | 'sparkles' | 'doodle'
  | 'aurora' | 'neon' | 'galaxy' | 'sunset';

export interface FrameConfig {
  id: FrameId;
  label: string;
  slots: number;
  aspect: string;
}

export interface FilterConfig {
  id: FilterId;
  label: string;
  css: string;
  preview: string;
}

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  card: string;
  border: string;
  text: string;
  accent: string;
  grad: string;
}

export interface BgConfig {
  id: BgId;
  label: string;
  emoji: string;
}

export interface StickerItem {
  id: string;
  emoji: string;
  x: number;
  y: number;
  scale: number;
}
