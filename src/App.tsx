import { useState, useRef, useCallback, useEffect } from 'react';
import { toPng } from 'html-to-image';
import {
  ArrowLeft, Volume2, VolumeX, FlipHorizontal, RotateCcw,
  ImagePlus, Download, Share2, Camera, Play, Layers, Palette,
  Film, Zap, Upload,
} from 'lucide-react';
import Frame from './components/Frame';
import Sheet from './components/Sheet';
import { useCamera } from './hooks/useCamera';
import {
  FRAMES, FILTERS, THEMES, BACKGROUNDS, STICKERS,
  BORDER_DECOS, CAPTION_FONTS, SLOT_BORDER_COLORS, WASHI_TAPE_STYLES,
} from './data';
import type {
  FrameId, FilterId, ThemeId, BgId, StickerItem,
  BorderDecoId, CaptionFontId, BurstResult, AppPreset, HistorySnapshot, TextOverlayItem,
} from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Constants & types
// ─────────────────────────────────────────────────────────────────────────────
type Screen = 'home' | 'camera' | 'result' | 'burst';
type SheetId =
  | 'frame' | 'filter' | 'theme' | 'bg' | 'sticker' | 'caption'
  | 'textoverlay' | 'border' | 'slotfilter' | 'slotborder'
  | 'washistyle' | 'captfont' | 'customsticker' | 'sharesize' | 'watermark' | 'presets';

type ShareSizeId = 'original' | 'stories' | 'feed' | 'square' | 'twitter';
type WatermarkPos = 'tl' | 'tr' | 'bl' | 'br' | 'center';

const SHARE_SIZES = [
  { id: 'original' as ShareSizeId, label: 'Original',   desc: 'Full resolusi',     emoji: '🖼️', ratio: 0,    pr: 3   },
  { id: 'stories'  as ShareSizeId, label: 'IG Stories', desc: '9:16 · 1080×1920', emoji: '📱', ratio: 9/16, pr: 2.5 },
  { id: 'feed'     as ShareSizeId, label: 'IG Feed',    desc: '4:5 · 1080×1350',  emoji: '📷', ratio: 4/5,  pr: 2   },
  { id: 'square'   as ShareSizeId, label: 'Square',     desc: '1:1 · 1080×1080',  emoji: '⬜', ratio: 1,    pr: 2   },
  { id: 'twitter'  as ShareSizeId, label: 'Twitter/X',  desc: '16:9 · 1200×675',  emoji: '🐦', ratio: 16/9, pr: 1.5 },
];

const WMARK_POS = [
  { id: 'tl' as WatermarkPos, label: 'Kiri Atas',   emoji: '↖' },
  { id: 'tr' as WatermarkPos, label: 'Kanan Atas',  emoji: '↗' },
  { id: 'bl' as WatermarkPos, label: 'Kiri Bawah',  emoji: '↙' },
  { id: 'br' as WatermarkPos, label: 'Kanan Bawah', emoji: '↘' },
  { id: 'center' as WatermarkPos, label: 'Tengah',  emoji: '⊙' },
];

const TIMER_OPTIONS = [0, 3, 5, 10];
const TEXT_COLORS = ['#ffffff','#000000','#ff4d8d','#8b5cf6','#fbbf24','#34d399','#60a5fa','#f87171'];
const MAX_HISTORY = 20;

const FILTER_CSS: Record<string, string> = {
  normal:'none', bw:'grayscale(1)', sepia:'sepia(0.8)', vivid:'saturate(1.8) contrast(1.1)',
  cool:'hue-rotate(30deg) saturate(1.2)', warm:'sepia(0.3) saturate(1.4) brightness(1.05)',
  fade:'opacity(0.85) brightness(1.1) saturate(0.8)', dramatic:'contrast(1.4) brightness(0.9) saturate(1.2)',
  lomo:'saturate(1.5) contrast(1.3) brightness(0.9)', dreamy:'brightness(1.1) saturate(0.9) blur(0.3px)',
  golden:'sepia(0.5) saturate(1.3) brightness(1.1) hue-rotate(-10deg)', noir:'grayscale(1) contrast(1.5) brightness(0.85)',
};

// ─────────────────────────────────────────────────────────────────────────────
// Utilities (pure functions, no hooks)
// ─────────────────────────────────────────────────────────────────────────────
async function captureNode(node: HTMLElement, pr = 2): Promise<string> {
  await document.fonts.ready;
  const noExp = document.createElement('style');
  noExp.textContent = '.no-export{display:none!important}';
  document.head.appendChild(noExp);
  const vids = node.querySelectorAll<HTMLVideoElement>('video');
  vids.forEach(v => { v.style.display = 'none'; });
  await toPng(node, { pixelRatio: 1, cacheBust: true });
  await new Promise(r => setTimeout(r, 150));
  const url = await toPng(node, { pixelRatio: pr, cacheBust: true });
  vids.forEach(v => { v.style.display = ''; });
  document.head.removeChild(noExp);
  return url;
}

async function cropToRatio(dataUrl: string, targetRatio: number): Promise<string> {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const { width: sw, height: sh } = img;
      const sr = sw / sh;
      let cw = sw, ch = sh, ox = 0, oy = 0;
      if (sr > targetRatio) { cw = sh * targetRatio; ox = (sw - cw) / 2; }
      else { ch = sw / targetRatio; oy = (sh - ch) / 2; }
      const c = document.createElement('canvas');
      c.width = Math.round(cw); c.height = Math.round(ch);
      c.getContext('2d')!.drawImage(img, ox, oy, cw, ch, 0, 0, cw, ch);
      res(c.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
}

async function applyWatermark(dataUrl: string, text: string, pos: WatermarkPos, opacity: number): Promise<string> {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const fs = Math.max(14, img.width * 0.028);
      ctx.font = `${fs}px 'DM Sans', sans-serif`;
      ctx.globalAlpha = opacity / 100;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4;
      const tw = ctx.measureText(text).width, pad = fs * 0.8;
      let x = pad, y = pad + fs;
      if (pos === 'tr') { x = img.width - tw - pad; y = pad + fs; }
      if (pos === 'bl') { x = pad; y = img.height - pad; }
      if (pos === 'br') { x = img.width - tw - pad; y = img.height - pad; }
      if (pos === 'center') { x = (img.width - tw) / 2; y = img.height / 2; }
      ctx.fillText(text, x, y);
      res(c.toDataURL('image/png'));
    };
    img.src = dataUrl;
  });
}

function haptic(style: 'light' | 'medium' | 'heavy' = 'medium') {
  try { navigator.vibrate?.({ light: 10, medium: 25, heavy: 50 }[style]); } catch { /* no-op */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// Shutter sound hook
// ─────────────────────────────────────────────────────────────────────────────
function useShutter() {
  return useCallback((type: 'click' | 'beep' = 'click') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      if (type === 'click') {
        osc.frequency.value = 800;
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start(); osc.stop(ctx.currentTime + 0.08);
      } else {
        osc.frequency.value = 600;
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start(); osc.stop(ctx.currentTime + 0.05);
      }
    } catch { /* silent */ }
  }, []);
}

// ─────────────────────────────────────────────────────────────────────────────
// Countdown Overlay
// ─────────────────────────────────────────────────────────────────────────────
const CD_COLORS: Record<number, string> = { 3: '#ef4444', 2: '#f59e0b', 1: '#22c55e' };
const CD_LABELS: Record<number, string> = { 3: 'Bersiap...', 2: 'Siap...', 1: 'AMBIL FOTO!' };

function CountdownOverlay({ count, accent }: { count: number; accent: string }) {
  const color = CD_COLORS[count] ?? accent;
  return (
    <div className="cd-overlay">
      <div key={count} className="cd-bubble cd-anim"
        style={{ boxShadow: `0 0 60px ${color}88, 0 0 120px ${color}44`, borderColor: color, color }}>
        <span className="cd-ring" style={{ borderColor: color + '55' }} />
        <span className="cd-number">{count}</span>
      </div>
      <div className="cd-label" style={{ color }}>{CD_LABELS[count] ?? ''}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// App
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const camera = useCamera();
  const playSound = useShutter();

  // Core state
  const [screen, setScreen]     = useState<Screen>('home');
  const [frameId, setFrameId]   = useState<FrameId>('strip4');
  const [filterId, setFilterId] = useState<FilterId>('normal');
  const [themeId, setThemeId]   = useState<ThemeId>('white');
  const [bgId, setBgId]         = useState<BgId>('none');
  const [caption, setCaption]   = useState('');
  const [showDate, setShowDate] = useState(true);
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [soundOn, setSoundOn]   = useState(true);
  const [timerSec, setTimerSec] = useState(3);
  const [mirrored, setMirrored] = useState(true);
  const [photos, setPhotos]     = useState<(string | null)[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [countdown, setCountdown]   = useState(0);
  const [flash, setFlash]           = useState(false);
  const [sheet, setSheet]           = useState<SheetId | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [autoSeqRunning, setAutoSeqRunning] = useState(false);
  const [textOverlays, setTextOverlays] = useState<TextOverlayItem[]>([]);

  // Text overlay form
  const [newTxt, setNewTxt]       = useState('');
  const [txtColor, setTxtColor]   = useState('#ffffff');
  const [txtSize, setTxtSize]     = useState(20);
  const [txtStyle, setTxtStyle]   = useState<TextOverlayItem['fontStyle']>('bold');

  // v3 customisation
  const [borderDecoId, setBorderDecoId]   = useState<BorderDecoId>('none');
  const [captionFontId, setCaptionFontId] = useState<CaptionFontId>('default');
  const [slotFilters, setSlotFilters]     = useState<Record<number, FilterId>>({});
  const [slotBorderColor, setSlotBorderColor] = useState('theme');
  const [washiStyle, setWashiStyle]       = useState('yellow');
  const [washiEnabled, setWashiEnabled]   = useState(false);
  const [customStickers, setCustomStickers] = useState<string[]>([]);

  // v3 photo/video
  const [burstResult, setBurstResult] = useState<BurstResult | null>(null);
  const [slideshowActive, setSlideshowActive] = useState(false);
  const [slideshowIndex, setSlideshowIndex]   = useState(0);
  const [gifGenerating, setGifGenerating]     = useState(false);

  // v4 social/share
  const [shareSize, setShareSize]         = useState<ShareSizeId>('original');
  const [wmarkEnabled, setWmarkEnabled]   = useState(false);
  const [wmarkText, setWmarkText]         = useState('@snapbooth');
  const [wmarkPos, setWmarkPos]           = useState<WatermarkPos>('br');
  const [wmarkOpacity, setWmarkOpacity]   = useState(60);
  const [qrVisible, setQrVisible]         = useState(false);
  const [qrDataUrl, setQrDataUrl]         = useState<string | null>(null);

  // v4 UX
  const [presets, setPresets]           = useState<AppPreset[]>(() => {
    try { return JSON.parse(localStorage.getItem('sb_presets') ?? '[]'); } catch { return []; }
  });
  const [newPresetName, setNewPresetName] = useState('');
  const [history, setHistory]           = useState<HistorySnapshot[]>([]);
  const [histIdx, setHistIdx]           = useState(-1);

  // Refs
  const resultRef     = useRef<HTMLDivElement>(null);
  const screenRef     = useRef<Screen>('home');
  const countdownRef  = useRef(0);
  const activeSlotRef = useRef(0);
  const photosRef     = useRef<(string | null)[]>([]);
  const timerSecRef   = useRef(3);
  const soundOnRef    = useRef(true);
  const autoSeqRef    = useRef(false);
  const skipHistRef   = useRef(false);

  // Sync refs
  useEffect(() => { screenRef.current = screen; }, [screen]);
  useEffect(() => { countdownRef.current = countdown; }, [countdown]);
  useEffect(() => { activeSlotRef.current = activeSlot; }, [activeSlot]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => { timerSecRef.current = timerSec; }, [timerSec]);
  useEffect(() => { soundOnRef.current = soundOn; }, [soundOn]);

  // Derived
  const frame  = FRAMES.find(f => f.id === frameId)  ?? FRAMES[0];
  const filter = FILTERS.find(f => f.id === filterId) ?? FILTERS[0];
  const theme  = THEMES.find(t => t.id === themeId)  ?? THEMES[0];
  const captionFont = CAPTION_FONTS.find(f => f.id === captionFontId) ?? CAPTION_FONTS[0];
  const washiTape   = WASHI_TAPE_STYLES.find(w => w.id === washiStyle) ?? WASHI_TAPE_STYLES[0];
  const borderDeco  = BORDER_DECOS.find(b => b.id === borderDecoId)    ?? BORDER_DECOS[0];
  const resolvedSlotBorder = slotBorderColor === 'theme' ? theme.accent : slotBorderColor;

  // Reset photos on frame change
  useEffect(() => {
    setPhotos(Array(frame.slots).fill(null));
    setActiveSlot(0); setCountdown(0);
  }, [frame.slots]);

  // ── History tracking ─────────────────────────────────────────────
  const pushHistory = useCallback((snap: HistorySnapshot) => {
    if (skipHistRef.current) return;
    setHistory(prev => [...prev.slice(0, histIdx + 1), snap].slice(-MAX_HISTORY));
    setHistIdx(prev => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [histIdx]);

  useEffect(() => {
    if (screen !== 'result') return;
    pushHistory({ stickers, textOverlays, photos });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stickers, textOverlays, photos]);

  const handleUndo = useCallback(() => {
    if (histIdx <= 0) return;
    const snap = history[histIdx - 1];
    skipHistRef.current = true;
    setStickers(snap.stickers);
    setTextOverlays(snap.textOverlays);
    setPhotos(snap.photos);
    setHistIdx(i => i - 1);
    setTimeout(() => { skipHistRef.current = false; }, 50);
    haptic('light');
  }, [histIdx, history]);

  const handleRedo = useCallback(() => {
    if (histIdx >= history.length - 1) return;
    const snap = history[histIdx + 1];
    skipHistRef.current = true;
    setStickers(snap.stickers);
    setTextOverlays(snap.textOverlays);
    setPhotos(snap.photos);
    setHistIdx(i => i + 1);
    setTimeout(() => { skipHistRef.current = false; }, 50);
    haptic('light');
  }, [histIdx, history]);

  // ── Slideshow ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!slideshowActive) return;
    const valid = photos.filter(Boolean);
    if (!valid.length) return;
    const t = setInterval(() => setSlideshowIndex(i => (i + 1) % valid.length), 1200);
    return () => clearInterval(t);
  }, [slideshowActive, photos]);

  // ── Snap & countdown ─────────────────────────────────────────────
  const doSnap = useCallback(() => {
    const raw = camera.capture();
    setFlash(true); setTimeout(() => setFlash(false), 300);
    if (soundOnRef.current) playSound('click');
    haptic('heavy');
    const slot = activeSlotRef.current;
    const next = [...photosRef.current];
    if (raw) next[slot] = raw;
    setPhotos(next); setCountdown(0);
    const nextEmpty = next.findIndex((p, i) => i > slot && p === null);
    const anyEmpty  = next.findIndex(p => p === null);
    if (nextEmpty !== -1)     setActiveSlot(nextEmpty);
    else if (anyEmpty !== -1) setActiveSlot(anyEmpty);
    else setTimeout(() => { setScreen('result'); camera.stop(); }, 400);
  }, [camera, playSound]);

  useEffect(() => {
    if (countdown <= 0) return;
    if (screenRef.current !== 'camera') { setCountdown(0); return; }
    if (soundOnRef.current) playSound('beep');
    const t = setTimeout(() => {
      if (countdown === 1) doSnap();
      else setCountdown(c => c - 1);
    }, 1000);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  // ── Camera controls ───────────────────────────────────────────────
  const startShooting = useCallback(async () => {
    setPhotos(Array(frame.slots).fill(null));
    setActiveSlot(0); setCountdown(0); setSheet(null);
    setScreen('camera');
    await camera.start('user');
  }, [camera, frame.slots]);

  const startFromGallery = useCallback(() => {
    setPhotos(Array(frame.slots).fill(null));
    setActiveSlot(0); setCountdown(0); setSheet(null);
    setScreen('camera');
  }, [frame.slots]);

  const handleSlotClick = useCallback((idx: number) => {
    if (countdownRef.current > 0) return;
    const p = photosRef.current[idx];
    if (p !== null) {
      const upd = [...photosRef.current]; upd[idx] = null;
      setPhotos(upd); setActiveSlot(idx); return;
    }
    setActiveSlot(idx);
    if (timerSecRef.current === 0) doSnap();
    else setCountdown(timerSecRef.current);
  }, [doSnap]);

  const handleShutter = useCallback(() => {
    if (countdownRef.current > 0) { setCountdown(0); return; }
    const p = photosRef.current[activeSlotRef.current];
    if (p !== null) { const e = photosRef.current.findIndex(x => x === null); if (e !== -1) setActiveSlot(e); return; }
    if (timerSecRef.current === 0) doSnap();
    else setCountdown(timerSecRef.current);
  }, [doSnap]);

  // ── Auto-sequence ─────────────────────────────────────────────────
  const handleAutoSequence = useCallback(async () => {
    if (autoSeqRef.current) { autoSeqRef.current = false; setAutoSeqRunning(false); setCountdown(0); return; }
    autoSeqRef.current = true; setAutoSeqRunning(true);
    const slots = photosRef.current.length;
    for (let i = 0; i < slots; i++) {
      if (!autoSeqRef.current) break;
      if (photosRef.current[i] !== null) continue;
      setActiveSlot(i);
      const t = timerSecRef.current;
      if (t > 0) {
        for (let c = t; c >= 1; c--) {
          if (!autoSeqRef.current) break;
          setCountdown(c);
          if (soundOnRef.current) playSound('beep');
          await new Promise(r => setTimeout(r, 1000));
        }
      }
      if (!autoSeqRef.current) break;
      setCountdown(0);
      const raw = camera.capture();
      setFlash(true); setTimeout(() => setFlash(false), 300);
      if (soundOnRef.current) playSound('click');
      haptic('heavy');
      setPhotos(prev => { const n = [...prev]; if (raw) n[i] = raw; return n; });
      if (i < slots - 1) await new Promise(r => setTimeout(r, 600));
    }
    autoSeqRef.current = false; setAutoSeqRunning(false); setCountdown(0);
    setTimeout(() => {
      if (photosRef.current.every(p => p !== null)) { setScreen('result'); camera.stop(); }
    }, 400);
  }, [camera, playSound]);

  // ── Gallery ───────────────────────────────────────────────────────
  const pickImage = useCallback((cb: (url: string) => void) => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files?.[0]; if (!f) return;
      const reader = new FileReader();
      reader.onload = e => { const url = e.target?.result as string; if (url) cb(url); };
      reader.readAsDataURL(f);
    };
    inp.click();
  }, []);

  const handleGalleryUpload = useCallback((idx: number) => {
    pickImage(url => {
      setPhotos(prev => {
        const next = [...prev]; next[idx] = url;
        if (next.every(p => p !== null)) setTimeout(() => { setScreen('result'); camera.stop(); }, 300);
        return next;
      });
    });
  }, [camera, pickImage]);

  const handleRetake = useCallback(async (idx: number) => {
    setPhotos(prev => { const n = [...prev]; n[idx] = null; return n; });
    setActiveSlot(idx); setScreen('camera');
    await camera.start('user');
  }, [camera]);

  const handleResultGallery = useCallback((idx: number) => {
    pickImage(url => setPhotos(prev => { const n = [...prev]; n[idx] = url; return n; }));
  }, [pickImage]);

  // ── Burst mode ────────────────────────────────────────────────────
  const handleBurstCapture = useCallback(async (slotIdx: number) => {
    if (!camera.stream) return;
    const shots: string[] = [];
    for (let i = 0; i < 5; i++) {
      const raw = camera.capture();
      if (raw) shots.push(raw);
      if (soundOnRef.current) playSound('click');
      haptic('medium');
      setFlash(true); setTimeout(() => setFlash(false), 80);
      await new Promise(r => setTimeout(r, 350));
    }
    setBurstResult({ slotIndex: slotIdx, photos: shots });
    setScreen('burst'); camera.stop();
  }, [camera, playSound]);

  const handleBurstPick = useCallback((photo: string) => {
    if (!burstResult) return;
    setPhotos(prev => { const n = [...prev]; n[burstResult.slotIndex] = photo; return n; });
    setBurstResult(null); setScreen('result');
  }, [burstResult]);

  // ── Auto-fix brightness ───────────────────────────────────────────
  const handleAutoFix = useCallback(async () => {
    const fixed = await Promise.all(
      photos.map(p => p ? new Promise<string>(res => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width; c.height = img.height;
          const ctx = c.getContext('2d')!;
          ctx.drawImage(img, 0, 0);
          const d = ctx.getImageData(0, 0, img.width, img.height).data;
          let total = 0;
          for (let i = 0; i < d.length; i += 4) total += (d[i] + d[i+1] + d[i+2]) / 3;
          const corr = Math.max(0.7, Math.min(1.6, 128 / (total / (d.length / 4))));
          ctx.filter = `brightness(${corr})`;
          ctx.drawImage(img, 0, 0);
          res(c.toDataURL('image/jpeg', 0.92));
        };
        img.src = p;
      }) : Promise.resolve(null))
    );
    setPhotos(fixed as (string | null)[]);
    haptic('medium');
  }, [photos]);

  // ── GIF export ────────────────────────────────────────────────────
  const handleExportGif = useCallback(async () => {
    const valid = photos.filter(Boolean) as string[];
    if (!valid.length) return;
    setGifGenerating(true);
    try {
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>SnapBooth</title>
<style>body{margin:0;background:#000;display:flex;align-items:center;justify-content:center;height:100vh}
canvas{max-width:100%;max-height:100vh;border-radius:12px}</style></head>
<body><canvas id="c" width="400" height="400"></canvas>
<script>
const frames=${JSON.stringify(valid)};
let i=0;const c=document.getElementById('c'),ctx=c.getContext('2d');
function draw(){const img=new Image();img.onload=()=>{ctx.clearRect(0,0,400,400);const r=Math.max(400/img.width,400/img.height);const w=img.width*r,h=img.height*r;ctx.drawImage(img,(400-w)/2,(400-h)/2,w,h);};img.src=frames[i];i=(i+1)%frames.length;}
draw();setInterval(draw,900);
</script></body></html>`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      a.download = `snapbooth-animated-${Date.now()}.html`; a.click();
    } finally { setGifGenerating(false); }
  }, [photos]);

  // ── Stickers ──────────────────────────────────────────────────────
  const handleStickerAdd = useCallback((emoji: string) => {
    setStickers(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, emoji, x: 30 + Math.random()*40, y: 30 + Math.random()*40, scale: 1 }]);
  }, []);
  const handleStickerMove   = useCallback((id: string, x: number, y: number) => setStickers(p => p.map(s => s.id===id ? {...s,x,y} : s)), []);
  const handleStickerDelete = useCallback((id: string) => setStickers(p => p.filter(s => s.id!==id)), []);
  const handleStickerResize = useCallback((id: string, scale: number) => setStickers(p => p.map(s => s.id===id ? {...s,scale} : s)), []);

  // ── Text overlays ─────────────────────────────────────────────────
  const handleAddText = useCallback(() => {
    if (!newTxt.trim()) return;
    setTextOverlays(prev => [...prev, { id: `txt-${Date.now()}`, text: newTxt.trim(), x:50, y:50, fontSize:txtSize, color:txtColor, fontStyle:txtStyle }]);
    setNewTxt('');
  }, [newTxt, txtSize, txtColor, txtStyle]);
  const handleMoveText   = useCallback((id: string, x: number, y: number) => setTextOverlays(p => p.map(t => t.id===id?{...t,x,y}:t)), []);
  const handleDeleteText = useCallback((id: string) => setTextOverlays(p => p.filter(t => t.id!==id)), []);

  // ── Custom stickers ───────────────────────────────────────────────
  const handleUploadSticker = useCallback(() => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/png,image/webp,image/gif'; inp.multiple = true;
    inp.onchange = () => {
      Array.from(inp.files ?? []).forEach(f => {
        const r = new FileReader();
        r.onload = e => { const url = e.target?.result as string; if (url) setCustomStickers(p => [...p, url]); };
        r.readAsDataURL(f);
      });
    };
    inp.click();
  }, []);

  // ── Download helpers ──────────────────────────────────────────────
  const handleDownloadSized = useCallback(async (sizeId: ShareSizeId) => {
    const node = resultRef.current; if (!node) return;
    const cfg = SHARE_SIZES.find(s => s.id === sizeId) ?? SHARE_SIZES[0];
    setDownloading(true); haptic('medium');
    try {
      let url = await captureNode(node, cfg.pr);
      if (cfg.ratio > 0) url = await cropToRatio(url, cfg.ratio);
      if (wmarkEnabled) url = await applyWatermark(url, wmarkText, wmarkPos, wmarkOpacity);
      const a = document.createElement('a');
      a.href = url; a.download = `snapbooth-${sizeId}-${Date.now()}.png`; a.click();
    } catch (e) { console.error(e); }
    finally { setDownloading(false); }
  }, [wmarkEnabled, wmarkText, wmarkPos, wmarkOpacity]);

  const handleDownload = useCallback(() => handleDownloadSized(shareSize), [handleDownloadSized, shareSize]);

  const handleShare = useCallback(async () => {
    const node = resultRef.current; if (!node) return;
    try {
      let url = await captureNode(node, 2);
      if (wmarkEnabled) url = await applyWatermark(url, wmarkText, wmarkPos, wmarkOpacity);
      const blob = await fetch(url).then(r => r.blob());
      const file = new File([blob], 'snapbooth.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'SnapBooth' });
      else if (navigator.share) await navigator.share({ title: 'SnapBooth', text: 'Foto dari SnapBooth!' });
      else handleDownload();
    } catch { /* cancelled */ }
  }, [wmarkEnabled, wmarkText, wmarkPos, wmarkOpacity, handleDownload]);

  // ── QR Code ───────────────────────────────────────────────────────
  const handleGenerateQR = useCallback(async () => {
    const node = resultRef.current; if (!node) return;
    setQrVisible(false);
    try {
      const url = await captureNode(node, 1.5);
      const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}&format=png&margin=10`;
      setQrDataUrl(qr); setQrVisible(true);
    } catch { /* no-op */ }
  }, []);

  // ── Presets ───────────────────────────────────────────────────────
  const handleSavePreset = useCallback(() => {
    if (!newPresetName.trim()) return;
    const p: AppPreset = { id: `p-${Date.now()}`, name: newPresetName.trim(), frameId, filterId, themeId, bgId, borderDecoId, captionFontId, washiEnabled, washiStyle };
    const updated = [...presets, p];
    setPresets(updated); localStorage.setItem('sb_presets', JSON.stringify(updated));
    setNewPresetName(''); haptic('medium');
  }, [newPresetName, frameId, filterId, themeId, bgId, borderDecoId, captionFontId, washiEnabled, washiStyle, presets]);

  const handleLoadPreset = useCallback((p: AppPreset) => {
    setFrameId(p.frameId); setFilterId(p.filterId); setThemeId(p.themeId); setBgId(p.bgId);
    setBorderDecoId(p.borderDecoId); setCaptionFontId(p.captionFontId);
    setWashiEnabled(p.washiEnabled); setWashiStyle(p.washiStyle);
    setSheet(null); haptic('medium');
  }, []);

  const handleDeletePreset = useCallback((id: string) => {
    const updated = presets.filter(p => p.id !== id);
    setPresets(updated); localStorage.setItem('sb_presets', JSON.stringify(updated));
  }, [presets]);

  // ── Reset ─────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    camera.stop(); setScreen('home'); setPhotos([]); setActiveSlot(0);
    setCountdown(0); setFlash(false); setStickers([]); setCaption(''); setShowDate(true);
    setTextOverlays([]); setAutoSeqRunning(false); autoSeqRef.current = false;
    setSlotFilters({}); setBurstResult(null); setSlideshowActive(false);
    setWashiEnabled(false); setQrVisible(false); setHistory([]); setHistIdx(-1);
  }, [camera]);

  // ── frameProps ────────────────────────────────────────────────────
  const frameProps = {
    filterCss: filter.css,
    themeCard: theme.card, themeAccent: theme.accent, themeGrad: theme.grad,
    bgId, caption, showDate,
    captionFontFamily: captionFont.fontFamily,
    stickers, textOverlays,
    borderDecoCss: borderDeco.css(theme.accent) as React.CSSProperties,
    slotFilters, slotBorderColor: resolvedSlotBorder,
    washiEnabled, washiColor: washiTape.color,
    washiPattern: (washiTape as any).pattern ?? false,
    onStickerMove: handleStickerMove, onStickerDelete: handleStickerDelete, onStickerResize: handleStickerResize,
    onTextOverlayMove: handleMoveText, onTextOverlayDelete: handleDeleteText,
    isMirror: mirrored, frameId,
  };

  // ── Sheet renderer ────────────────────────────────────────────────
  const navTitles: Record<SheetId, string> = {
    frame:'Pilih Frame', filter:'Pilih Filter', theme:'Pilih Tema', bg:'Background',
    sticker:'Tambah Stiker', caption:'Caption', textoverlay:'Text Overlay ✍️',
    border:'Border Frame', slotfilter:'Filter Per Slot', slotborder:'Warna Border Slot',
    washistyle:'Washi Tape 🎀', captfont:'Font Caption', customsticker:'Stiker Custom 📎',
    sharesize:'Download & Share 📤', watermark:'Watermark 💧', presets:'Preset Favorit 💾',
  };

  function renderSheet(id: SheetId) {
    switch (id) {
      case 'frame': return (
        <div className="sg3">
          {FRAMES.map(f => (
            <button key={f.id} className={`sc${frameId===f.id?' on':''}`}
              onClick={()=>{setFrameId(f.id);setSheet(null);}}>
              <FrameThumb id={f.id} />
              <span>{f.label}</span><small>{f.slots} foto</small>
            </button>
          ))}
        </div>
      );

      case 'filter': return (
        <div className="sg4">
          {FILTERS.map(f => (
            <button key={f.id} className={`sc${filterId===f.id?' on':''}`}
              onClick={()=>{setFilterId(f.id);setSheet(null);}}>
              <span className="se">{f.preview}</span><span>{f.label}</span>
            </button>
          ))}
        </div>
      );

      case 'theme': return (
        <div className="sg3">
          {THEMES.map(t => (
            <button key={t.id} className={`sc${themeId===t.id?' on':''}`}
              onClick={()=>{setThemeId(t.id);setSheet(null);}}>
              <div className="st" style={{background:t.card,borderColor:t.border}}>
                <div style={{width:'60%',height:5,borderRadius:3,background:t.accent,margin:'0 auto'}}/>
              </div>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      );

      case 'bg': return (
        <div className="sg4">
          {BACKGROUNDS.map(b => (
            <button key={b.id} className={`sc${bgId===b.id?' on':''}`}
              onClick={()=>{setBgId(b.id);setSheet(null);}}>
              <span className="se">{b.emoji}</span><span>{b.label}</span>
            </button>
          ))}
        </div>
      );

      case 'sticker': return (
        <div className="sg5">
          {STICKERS.map((e,i) => (
            <button key={i} className="ss" onClick={()=>{handleStickerAdd(e);setSheet(null);}}>
              {e}
            </button>
          ))}
        </div>
      );

      case 'caption': return (
        <div className="caption-panel">
          <textarea value={caption} onChange={e=>setCaption(e.target.value)}
            placeholder="Tulis caption di sini..." rows={3} className="cap-input"/>
          <label className="cap-toggle">
            <span>Tampilkan Tanggal</span>
            <button className={`tog${showDate?' on':''}`} onClick={()=>setShowDate(v=>!v)}>
              {showDate?'ON':'OFF'}
            </button>
          </label>
          <button className="btn-apply" onClick={()=>setSheet(null)}>✓ Terapkan</button>
        </div>
      );

      case 'textoverlay': return (
        <div className="caption-panel">
          <div style={{display:'flex',gap:8}}>
            <input value={newTxt} onChange={e=>setNewTxt(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&handleAddText()}
              placeholder="Ketik teks..." className="cap-input" style={{flex:1}}/>
            <button className="btn-apply" style={{width:'auto',padding:'0 16px',flexShrink:0}}
              onClick={handleAddText}>+ Tambah</button>
          </div>
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            <span style={{fontSize:11,color:'var(--txt2)',whiteSpace:'nowrap'}}>Ukuran</span>
            <input type="range" min={12} max={60} value={txtSize}
              onChange={e=>setTxtSize(Number(e.target.value))} style={{flex:1}}/>
            <span style={{fontSize:11,color:'var(--txt2)',minWidth:24}}>{txtSize}</span>
          </div>
          <div style={{display:'flex',gap:5,flexWrap:'wrap',alignItems:'center'}}>
            <span style={{fontSize:11,color:'var(--txt2)'}}>Warna</span>
            {TEXT_COLORS.map(c=>(
              <button key={c} onClick={()=>setTxtColor(c)} style={{width:22,height:22,borderRadius:'50%',background:c,border:txtColor===c?'2px solid var(--accent)':'2px solid rgba(255,255,255,0.2)',cursor:'pointer'}}/>
            ))}
          </div>
          <div style={{display:'flex',gap:6}}>
            {(['normal','bold','italic'] as TextOverlayItem['fontStyle'][]).map(s=>(
              <button key={s} className={`tog${txtStyle===s?' on':''}`}
                style={{flex:1,fontWeight:s==='bold'?700:400,fontStyle:s==='italic'?'italic':'normal'}}
                onClick={()=>setTxtStyle(s)}>
                {s==='normal'?'Aa':s==='bold'?'Bold':'Italic'}
              </button>
            ))}
          </div>
          {textOverlays.length>0&&(
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              <span style={{fontSize:11,color:'var(--txt2)',fontWeight:600}}>Teks aktif:</span>
              {textOverlays.map(t=>(
                <div key={t.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',background:'var(--surf)',padding:'6px 10px',borderRadius:8}}>
                  <span style={{fontSize:12,color:t.color,fontWeight:t.fontStyle==='bold'?700:400,fontStyle:t.fontStyle==='italic'?'italic':'normal'}}>{t.text}</span>
                  <button onClick={()=>handleDeleteText(t.id)} style={{color:'#ef4444',fontSize:14,padding:'0 4px'}}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      );

      case 'border': return (
        <div className="sg4">
          {BORDER_DECOS.map(b=>(
            <button key={b.id} className={`sc${borderDecoId===b.id?' on':''}`}
              onClick={()=>{setBorderDecoId(b.id);setSheet(null);}}>
              <span className="se">{b.emoji}</span><span>{b.label}</span>
            </button>
          ))}
        </div>
      );

      case 'slotborder': return (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="sg4" style={{marginBottom:0}}>
            {SLOT_BORDER_COLORS.map(c=>(
              <button key={c.value} className={`sc${slotBorderColor===c.value?' on':''}`}
                onClick={()=>setSlotBorderColor(c.value)}>
                <div style={{width:22,height:22,borderRadius:6,background:c.value==='theme'?`linear-gradient(135deg,${theme.accent},${theme.accent}88)`:c.value,border:'2px solid rgba(255,255,255,0.15)'}}/>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
          <button className="btn-apply" onClick={()=>setSheet(null)}>✓ Terapkan</button>
        </div>
      );

      case 'washistyle': return (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span style={{fontSize:13,fontWeight:600}}>Washi Tape</span>
            <button className={`tog${washiEnabled?' on':''}`} onClick={()=>setWashiEnabled(v=>!v)}>
              {washiEnabled?'ON':'OFF'}
            </button>
          </div>
          <div className="sg3">
            {WASHI_TAPE_STYLES.map(w=>(
              <button key={w.id} className={`sc${washiStyle===w.id?' on':''}`}
                onClick={()=>{setWashiStyle(w.id);setWashiEnabled(true);}}>
                <div style={{width:'100%',height:12,borderRadius:3,background:w.color,
                  backgroundImage:(w as any).pattern?`repeating-linear-gradient(90deg,rgba(255,255,255,0.3) 0px,rgba(255,255,255,0.3) 4px,transparent 4px,transparent 10px)`:undefined}}/>
                <span>{w.label}</span>
              </button>
            ))}
          </div>
          <button className="btn-apply" onClick={()=>setSheet(null)}>✓ Terapkan</button>
        </div>
      );

      case 'captfont': return (
        <div className="sg3">
          {CAPTION_FONTS.map(f=>(
            <button key={f.id} className={`sc${captionFontId===f.id?' on':''}`}
              onClick={()=>{setCaptionFontId(f.id);setSheet(null);}}>
              <span style={{fontSize:20,fontFamily:f.fontFamily,fontWeight:500,lineHeight:1.2}}>{f.preview}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      );

      case 'customsticker': return (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <button className="btn-secondary" onClick={handleUploadSticker}
            style={{display:'flex',alignItems:'center',gap:8,justifyContent:'center'}}>
            <Upload size={16}/> Upload PNG / Stiker
          </button>
          {customStickers.length>0&&(
            <div className="sg5">
              {customStickers.map((url,i)=>(
                <button key={i} className="ss" style={{padding:4}}
                  onClick={()=>{handleStickerAdd(url);setSheet(null);}}>
                  <img src={url} alt="" style={{width:36,height:36,objectFit:'contain',borderRadius:4}}/>
                </button>
              ))}
            </div>
          )}
          {!customStickers.length&&(
            <p style={{fontSize:12,color:'var(--txt2)',textAlign:'center',padding:'12px 0'}}>
              Upload PNG/WebP untuk jadi stiker custom ✨
            </p>
          )}
        </div>
      );

      case 'slotfilter': return (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <span style={{fontSize:12,color:'var(--txt2)'}}>Filter berbeda tiap slot:</span>
          {photos.map((p,idx)=>(
            <div key={idx} style={{display:'flex',flexDirection:'column',gap:6}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                {p&&<img src={p} alt="" style={{width:36,height:36,objectFit:'cover',borderRadius:6,filter:slotFilters[idx]?FILTER_CSS[slotFilters[idx]]:undefined}}/>}
                <span style={{fontSize:12,fontWeight:600,color:'var(--txt)'}}>Slot {idx+1}</span>
                <span style={{fontSize:11,color:'var(--txt2)',marginLeft:'auto'}}>{slotFilters[idx]?FILTERS.find(f=>f.id===slotFilters[idx])?.label:'Global'}</span>
              </div>
              <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                <button className={`pill${!slotFilters[idx]?' on':''}`}
                  onClick={()=>setSlotFilters(p=>{const n={...p};delete n[idx];return n;})}>Global</button>
                {FILTERS.map(f=>(
                  <button key={f.id} className={`pill${slotFilters[idx]===f.id?' on':''}`}
                    onClick={()=>setSlotFilters(p=>({...p,[idx]:f.id}))}>
                    {f.preview} {f.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="btn-apply" onClick={()=>setSheet(null)}>✓ Terapkan</button>
        </div>
      );

      case 'sharesize': return (
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {SHARE_SIZES.map(s=>(
            <button key={s.id} onClick={()=>{setShareSize(s.id);setSheet(null);handleDownloadSized(s.id);}}
              style={{display:'flex',alignItems:'center',gap:12,padding:'10px 14px',borderRadius:10,
                background:shareSize===s.id?`${theme.accent}22`:'var(--surf)',
                border:shareSize===s.id?`1.5px solid ${theme.accent}`:'1.5px solid var(--bdr)',cursor:'pointer'}}>
              <span style={{fontSize:22}}>{s.emoji}</span>
              <div style={{textAlign:'left'}}>
                <div style={{fontSize:13,fontWeight:700,color:'var(--txt)'}}>{s.label}</div>
                <div style={{fontSize:11,color:'var(--txt2)'}}>{s.desc}</div>
              </div>
              <span style={{marginLeft:'auto',fontSize:12,color:theme.accent,fontWeight:700}}>
                {shareSize===s.id?'✓':'↓'}
              </span>
            </button>
          ))}
          <div style={{display:'flex',alignItems:'center',gap:8,padding:'4px 0',borderTop:'1px solid var(--bdr)'}}>
            <span style={{fontSize:12,color:'var(--txt2)'}}>Watermark</span>
            <button className={`tog${wmarkEnabled?' on':''}`} onClick={()=>setWmarkEnabled(v=>!v)} style={{marginLeft:'auto'}}>
              {wmarkEnabled?'ON':'OFF'}
            </button>
          </div>
        </div>
      );

      case 'watermark': return (
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span style={{fontSize:13,fontWeight:600}}>Watermark</span>
            <button className={`tog${wmarkEnabled?' on':''}`} onClick={()=>setWmarkEnabled(v=>!v)}>
              {wmarkEnabled?'ON':'OFF'}
            </button>
          </div>
          <input value={wmarkText} onChange={e=>setWmarkText(e.target.value)}
            placeholder="@namakamu" className="cap-input"/>
          <div style={{display:'flex',gap:6,alignItems:'center'}}>
            <span style={{fontSize:11,color:'var(--txt2)',minWidth:56}}>Opacity</span>
            <input type="range" min={10} max={100} value={wmarkOpacity}
              onChange={e=>setWmarkOpacity(Number(e.target.value))} style={{flex:1}}/>
            <span style={{fontSize:11,color:'var(--txt2)',minWidth:28}}>{wmarkOpacity}%</span>
          </div>
          <div className="sg5">
            {WMARK_POS.map(p=>(
              <button key={p.id} className={`sc${wmarkPos===p.id?' on':''}`}
                onClick={()=>setWmarkPos(p.id)}>
                <span className="se" style={{fontSize:18}}>{p.emoji}</span>
                <span style={{fontSize:9}}>{p.label}</span>
              </button>
            ))}
          </div>
          <div style={{position:'relative',height:80,borderRadius:8,overflow:'hidden',background:'rgba(100,100,120,0.3)'}}>
            <span style={{
              position:'absolute',
              top:wmarkPos.includes('b')?'auto':wmarkPos==='center'?'50%':8,
              bottom:wmarkPos.includes('b')?8:'auto',
              left:wmarkPos.includes('l')?8:wmarkPos==='center'?'50%':'auto',
              right:wmarkPos.includes('r')?8:'auto',
              transform:wmarkPos==='center'?'translate(-50%,-50%)':undefined,
              fontSize:11,fontWeight:700,color:`rgba(255,255,255,${wmarkOpacity/100})`,
              textShadow:'0 1px 4px rgba(0,0,0,0.8)',whiteSpace:'nowrap',
            }}>{wmarkText||'@snapbooth'}</span>
          </div>
          <button className="btn-apply" onClick={()=>setSheet(null)}>✓ Terapkan</button>
        </div>
      );

      case 'presets': return (
        <div style={{display:'flex',flexDirection:'column',gap:14}}>
          <div style={{display:'flex',gap:8}}>
            <input value={newPresetName} onChange={e=>setNewPresetName(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&handleSavePreset()}
              placeholder="Nama preset baru..." className="cap-input" style={{flex:1}}/>
            <button className="btn-apply" style={{width:'auto',padding:'0 14px',flexShrink:0,fontSize:12}}
              onClick={handleSavePreset}>+ Simpan</button>
          </div>
          <div style={{fontSize:11,color:'var(--txt2)',lineHeight:1.8,background:'var(--surf)',padding:'8px 10px',borderRadius:8}}>
            {frame.label} · {filter.label} · {theme.label}
          </div>
          {!presets.length&&<p style={{fontSize:12,color:'var(--txt2)',textAlign:'center',padding:'8px 0'}}>Belum ada preset tersimpan 💾</p>}
          {presets.map(p=>(
            <div key={p.id} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:10,background:'var(--surf)',border:'1px solid var(--bdr)'}}>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:700,color:'var(--txt)'}}>{p.name}</div>
                <div style={{fontSize:10,color:'var(--txt2)'}}>{FRAMES.find(f=>f.id===p.frameId)?.label} · {FILTERS.find(f=>f.id===p.filterId)?.label} · {THEMES.find(t=>t.id===p.themeId)?.label}</div>
              </div>
              <button onClick={()=>handleLoadPreset(p)} style={{padding:'5px 12px',borderRadius:8,fontSize:11,fontWeight:700,background:`${theme.accent}22`,color:theme.accent,border:`1px solid ${theme.accent}44`,cursor:'pointer'}}>Pakai</button>
              <button onClick={()=>handleDeletePreset(p.id)} style={{color:'#ef4444',fontSize:16,padding:'0 4px',cursor:'pointer'}}>✕</button>
            </div>
          ))}
        </div>
      );

      default: return null;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="app">

      {/* ── HOME ──────────────────────────────────────────────────── */}
      {screen === 'home' && (
        <div className="screen">
          <header className="hdr">
            <div className="hdr-brand"><Camera size={18}/><span>SnapBooth</span></div>
            <span className="hdr-sub">Photo Studio</span>
          </header>
          <div className="home-body">
            <div className="preview-wrap">
              <div className="preview-lbl">✦ PREVIEW ✦</div>
              <div className="preview-stage">
                <Frame {...frameProps} photos={Array(frame.slots).fill(null)} activeSlot={-1} stream={null} onSlotClick={()=>{}} countdown={0}/>
              </div>
              <div className="preview-info">
                <span>{frame.label}</span><span className="dot">·</span>
                <span>{frame.slots} foto</span><span className="dot">·</span>
                <span>{filter.label}</span>
              </div>
            </div>
          </div>
          <div className="home-cta">
            <button className="btn-primary" onClick={startShooting}><Camera size={18}/><span>Mulai Foto</span></button>
            <button className="btn-secondary" onClick={startFromGallery}><ImagePlus size={16}/><span>Dari Galeri</span></button>
          </div>
          <nav className="bnav">
            {(['frame','filter','theme','bg','presets'] as SheetId[]).map((id,i) => {
              const icons=['⊞','✦','◐','❋','💾'], labels=['Frame','Filter','Tema','BG','Preset'];
              return (
                <button key={id} className={`nb${sheet===id?' on':''}`} onClick={()=>setSheet(s=>s===id?null:id)}>
                  <span className="nb-icon">{icons[i]}</span>
                  <span className="nb-label">{labels[i]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ── CAMERA ────────────────────────────────────────────────── */}
      {screen === 'camera' && (
        <div className="screen cam-screen">
          <header className="hdr">
            <button className="ic-btn" onClick={handleReset}><ArrowLeft size={18}/></button>
            <div className="cam-settings">
              <div className="pill-grp">
                {TIMER_OPTIONS.map(t=>(
                  <button key={t} className={`pill${timerSec===t?' on':''}`} onClick={()=>setTimerSec(t)}>
                    {t===0?'⚡':`${t}s`}
                  </button>
                ))}
              </div>
              <button className="ic-btn" onClick={()=>setSoundOn(v=>!v)}>
                {soundOn?<Volume2 size={16}/>:<VolumeX size={16}/>}
              </button>
              <button className="ic-btn" onClick={()=>setMirrored(v=>!v)}><FlipHorizontal size={16}/></button>
              {camera.stream&&<button className="ic-btn" onClick={camera.flip}><RotateCcw size={16}/></button>}
            </div>
          </header>

          <div className="cam-body">
            <div className="cam-frame">
              <Frame {...frameProps} photos={photos} activeSlot={activeSlot} stream={camera.stream}
                onSlotClick={handleSlotClick}
                onDeleteSlot={idx=>{const u=[...photos];u[idx]=null;setPhotos(u);setActiveSlot(idx);}}
                onGallery={handleGalleryUpload} countdown={countdown}/>
            </div>
          </div>

          {countdown>0&&<CountdownOverlay count={countdown} accent={theme.accent}/>}
          {flash&&<div className="flash"/>}

          <div className="cam-ctrl">
            <div className="slot-pills">
              {photos.map((p,i)=>(
                <button key={i} className={`sp${p?' done':''}${activeSlot===i?' cur':''}`}
                  onClick={()=>handleSlotClick(i)}
                  style={activeSlot===i?{borderColor:theme.accent}:{}}>
                  {p?'✓':i+1}
                </button>
              ))}
            </div>
            <div className="cam-main">
              <button className={`btn-auto${autoSeqRunning?' running':''}`} onClick={handleAutoSequence}
                title={autoSeqRunning?'Stop':'Auto-Sequence'}
                style={autoSeqRunning?{background:'rgba(239,68,68,0.3)',borderColor:'#ef4444',color:'#ef4444'}:{}}>
                {autoSeqRunning?'■':<Play size={15}/>}
              </button>
              <button className="btn-shutter" onClick={()=>{haptic('heavy');handleShutter();}}
                style={{boxShadow:`0 0 0 4px ${theme.accent}44`}}>
                <div className="shutter-dot" style={{background:theme.accent}}/>
              </button>
              <button className="btn-gallery" onClick={()=>handleGalleryUpload(activeSlot)}><ImagePlus size={16}/></button>
            </div>
          </div>

          <nav className="bnav">
            {(['filter','theme','bg','border'] as SheetId[]).map((id,i)=>{
              const icons=['✦','◐','❋','⬡'], labels=['Filter','Tema','BG','Border'];
              return (
                <button key={id} className={`nb${sheet===id?' on':''}`} onClick={()=>setSheet(s=>s===id?null:id)}>
                  <span className="nb-icon">{icons[i]}</span><span className="nb-label">{labels[i]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ── RESULT ────────────────────────────────────────────────── */}
      {screen === 'result' && (
        <div className="screen res-screen">
          <header className="hdr">
            <button className="ic-btn" onClick={handleReset}><ArrowLeft size={18}/></button>
            <div style={{display:'flex',gap:4}}>
              <button className="ic-btn" onClick={handleUndo} disabled={histIdx<=0}
                style={{opacity:histIdx<=0?0.3:1}} title="Undo">↩</button>
              <button className="ic-btn" onClick={handleRedo} disabled={histIdx>=history.length-1}
                style={{opacity:histIdx>=history.length-1?0.3:1}} title="Redo">↪</button>
            </div>
            <div style={{display:'flex',gap:4}}>
              <button className="ic-btn" title="Slideshow" onClick={()=>setSlideshowActive(v=>!v)}
                style={slideshowActive?{background:`${theme.accent}33`,borderColor:theme.accent,color:theme.accent}:{}}>
                <Film size={15}/>
              </button>
              <button className={`ic-btn${gifGenerating?' loading':''}`} title="Export Animasi" onClick={handleExportGif}>
                <Layers size={15}/>
              </button>
              <button className="ic-btn" title="QR Code" onClick={handleGenerateQR}>▦</button>
              <button className="ic-btn" onClick={handleShare}><Share2 size={15}/></button>
              <button className={`ic-btn accent${downloading?' loading':''}`} onClick={()=>setSheet('sharesize')} title="Download">
                <Download size={15}/>
              </button>
            </div>
          </header>

          {/* QR Modal */}
          {qrVisible&&qrDataUrl&&(
            <div className="slideshow-overlay" onClick={()=>setQrVisible(false)}>
              <div style={{background:'#fff',borderRadius:16,padding:20,display:'flex',flexDirection:'column',alignItems:'center',gap:12}} onClick={e=>e.stopPropagation()}>
                <div style={{fontSize:14,fontWeight:700,color:'#111'}}>QR Code Foto</div>
                <img src={qrDataUrl} alt="QR" style={{width:180,height:180,borderRadius:8}}/>
                <div style={{fontSize:11,color:'#666',textAlign:'center',maxWidth:180}}>Scan untuk melihat foto. Berlaku selama browser terbuka.</div>
                <button onClick={()=>setQrVisible(false)} style={{padding:'8px 24px',borderRadius:8,background:'#111',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer'}}>Tutup</button>
              </div>
            </div>
          )}

          {/* Slideshow overlay */}
          {slideshowActive&&(()=>{
            const valid=photos.filter(Boolean) as string[];
            const photo=valid[slideshowIndex%valid.length];
            const sf=slotFilters[slideshowIndex%valid.length];
            const fCss=sf?FILTER_CSS[sf]:filter.css;
            return (
              <div className="slideshow-overlay" onClick={()=>setSlideshowActive(false)}>
                <img src={photo} alt="" className="slideshow-img"
                  style={{filter:fCss==='none'?undefined:fCss}}/>
                <div className="slideshow-dots">
                  {valid.map((_,i)=>(
                    <div key={i} className={`slideshow-dot${i===slideshowIndex%valid.length?' active':''}`}
                      style={i===slideshowIndex%valid.length?{background:theme.accent}:{}}/>
                  ))}
                </div>
                <div className="slideshow-hint">Tap untuk tutup</div>
              </div>
            );
          })()}

          <div className="res-body">
            <div style={{display:'flex',gap:8,paddingBottom:2}}>
              <button className="btn-secondary" style={{flex:1,height:34,fontSize:12,gap:6}} onClick={handleAutoFix}>
                <Zap size={13}/> Auto-fix Cahaya
              </button>
              <button className="btn-secondary" style={{flex:1,height:34,fontSize:12,gap:6}} onClick={()=>setSheet('slotfilter')}>
                <Palette size={13}/> Filter Per Slot
              </button>
            </div>
            <div className="res-frame">
              <Frame ref={resultRef} {...frameProps} photos={photos} activeSlot={-1} stream={null} onSlotClick={()=>{}} countdown={0}/>
            </div>
            <div className="retake-strip">
              {photos.map((p,i)=>(
                <div key={i} className="rt-item">
                  <div className="rt-thumb">
                    {p?<img src={p} alt="" style={{filter:(()=>{const sf=slotFilters[i];const css=sf?FILTER_CSS[sf]:filter.css;return css==='none'?undefined:css;})()}}/>:<Camera size={16}/>}
                    <span className="rt-n">{i+1}</span>
                    {slotFilters[i]&&<span style={{position:'absolute',top:2,left:2,fontSize:8,background:theme.accent,color:'#fff',borderRadius:3,padding:'1px 3px',fontWeight:700}}>{FILTERS.find(f=>f.id===slotFilters[i])?.preview}</span>}
                  </div>
                  <div className="rt-btns">
                    <button onClick={()=>handleRetake(i)}><Camera size={12}/></button>
                    <button onClick={()=>handleResultGallery(i)}><ImagePlus size={12}/></button>
                    <button onClick={()=>handleBurstCapture(i)} style={{color:theme.accent}}><Zap size={12}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <nav className="bnav bnav--scroll">
            {([
              ['filter','✦','Filter'],['theme','◐','Tema'],['bg','❋','BG'],
              ['sticker','★','Stiker'],['washistyle','🎀','Washi'],['border','⬡','Border'],
              ['captfont','T','Font'],['customsticker','📎','Upload'],
              ['textoverlay','Aa','Teks'],['watermark','💧','Mark'],['presets','💾','Preset'],
            ] as [SheetId,string,string][]).map(([id,icon,label])=>(
              <button key={id} className={`nb${sheet===id?' on':''}`}
                onClick={()=>{setSheet(s=>s===id?null:id);haptic('light');}}>
                <span className="nb-icon" style={{fontSize:['textoverlay','captfont'].includes(id)?11:14}}>{icon}</span>
                <span className="nb-label">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── BURST PICKER ──────────────────────────────────────────── */}
      {screen === 'burst' && burstResult && (
        <div className="screen">
          <header className="hdr">
            <button className="ic-btn" onClick={()=>{setScreen('result');setBurstResult(null);}}><ArrowLeft size={18}/></button>
            <span className="hdr-title">Pilih Foto Terbaik 📸</span>
          </header>
          <div style={{flex:1,overflowY:'auto',padding:14,display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {burstResult.photos.map((p,i)=>(
              <div key={i} style={{display:'flex',flexDirection:'column',gap:6}}>
                <div style={{position:'relative',borderRadius:10,overflow:'hidden',aspectRatio:'3/4',cursor:'pointer',boxShadow:'0 4px 16px rgba(0,0,0,0.4)'}} onClick={()=>handleBurstPick(p)}>
                  <img src={p} alt="" style={{width:'100%',height:'100%',objectFit:'cover',filter:filter.css==='none'?undefined:filter.css}}/>
                  <div style={{position:'absolute',top:6,left:6,background:'rgba(0,0,0,0.6)',color:'#fff',fontSize:10,fontWeight:700,padding:'2px 6px',borderRadius:6}}>#{i+1}</div>
                </div>
                <button onClick={()=>handleBurstPick(p)} style={{background:`linear-gradient(135deg,${theme.accent},${theme.accent}bb)`,color:'#fff',borderRadius:8,padding:'6px 0',fontSize:12,fontWeight:700}}>✓ Pilih ini</button>
              </div>
            ))}
          </div>
          <div style={{padding:'10px 14px',flexShrink:0}}>
            <button className="btn-secondary" onClick={()=>{setScreen('result');setBurstResult(null);}}>Batal</button>
          </div>
        </div>
      )}

      {/* ── SHEETS ────────────────────────────────────────────────── */}
      <Sheet open={sheet!==null} title={sheet?navTitles[sheet]:''} onClose={()=>setSheet(null)}>
        {sheet&&renderSheet(sheet)}
      </Sheet>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FrameThumb SVG
// ─────────────────────────────────────────────────────────────────────────────
function FrameThumb({ id }: { id: FrameId }) {
  const W=44,H=58,P=3,G=2,sw=W-P*2,sh=H-P*2;
  const rects=(()=>{
    switch(id){
      case 'strip4':{const h=(sh-G*3)/4;return[0,1,2,3].map(i=>({x:P,y:P+i*(h+G),w:sw,h}));}
      case 'strip3':{const h=(sh-G*2)/3;return[0,1,2].map(i=>({x:P,y:P+i*(h+G),w:sw,h}));}
      case 'strip2':{const h=(sh-G)/2;return[0,1].map(i=>({x:P,y:P+i*(h+G),w:sw,h}));}
      case 'grid4':{const cw=(sw-G)/2,ch=(sh-G)/2;return[0,1,2,3].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch}));}
      case 'grid6':{const cw=(sw-G)/2,ch=(sh-G*2)/3;return[0,1,2,3,4,5].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch}));}
      case 'diptych':{const cw=(sw-G)/2;return[0,1].map(i=>({x:P+i*(cw+G),y:P,w:cw,h:sh}));}
      case 'triptych':{const cw=(sw-G*2)/3;return[0,1,2].map(i=>({x:P+i*(cw+G),y:P,w:cw,h:sh}));}
      case 'polaroid':return[{x:P,y:P,w:sw,h:sh*0.8}];
      case 'widescreen':return[{x:P,y:P+sh*0.3,w:sw,h:sh*0.4}];
      case 'filmroll':{const h=(sh-G*3)/4;return[0,1,2,3].map(i=>({x:P+5,y:P+i*(h+G),w:sw-10,h}));}
      case 'bigsmall':{const bh=sh*0.55,ch=sh-bh-G,cw=(sw-G)/2;return[{x:P,y:P,w:sw,h:bh},{x:P,y:P+bh+G,w:cw,h:ch},{x:P+cw+G,y:P+bh+G,w:cw,h:ch}];}
      case 'mosaic':{const cw=(sw-G)/2,ch=(sh-G)/2;return[{x:P,y:P,w:cw,h:sh},{x:P+cw+G,y:P,w:cw,h:ch},{x:P+cw+G,y:P+ch+G,w:cw,h:ch}];}
      case 'scrapbook':return[{x:P+2,y:P+2,w:sw-8,h:sh*0.38},{x:P+6,y:P+sh*0.33,w:sw-8,h:sh*0.38},{x:P+2,y:P+sh*0.62,w:sw-8,h:sh*0.38}];
      case 'instax':return[{x:P,y:P+2,w:sw*0.52,h:sh*0.55},{x:P+sw*0.24,y:P+sh*0.2,w:sw*0.52,h:sh*0.55},{x:P+sw*0.46,y:P+4,w:sw*0.52,h:sh*0.55}];
      case 'diagonal':return[{x:P,y:P,w:sw*0.5,h:sh*0.38},{x:P+sw*0.18,y:P+sh*0.2,w:sw*0.5,h:sh*0.38},{x:P+sw*0.36,y:P+sh*0.1,w:sw*0.5,h:sh*0.38},{x:P+sw*0.54,y:P+sh*0.3,w:sw*0.5,h:sh*0.38}];
      case 'magazine':{const bh=sh*0.45,rh=sh-bh-G,cw=(sw-G)/2;return[{x:P,y:P,w:sw,h:bh},{x:P,y:P+bh+G,w:cw,h:rh},{x:P+cw+G,y:P+bh+G,w:cw,h:rh}];}
      case 'bento':{const lw=sw*0.6,rw=sw-lw-G,rh=(sh-G)/2;return[{x:P,y:P,w:lw,h:sh},{x:P+lw+G,y:P,w:rw,h:rh},{x:P+lw+G,y:P+rh+G,w:rw,h:rh}];}
      case 'heart':{const cw=(sw-G)/2,ch=(sh-G)/2;return[0,1,2,3].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch}));}
      case 'canvas3':return[{x:P+2,y:P+2,w:sw-8,h:sh*0.38},{x:P+6,y:P+sh*0.33,w:sw-8,h:sh*0.38},{x:P+2,y:P+sh*0.62,w:sw-8,h:sh*0.38}];
      case 'canvas4':{const cw=(sw-G)/2,ch=(sh-G)/2;return[0,1,2,3].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch}));}
      case 'freeform2':return[{x:P,y:P,w:sw*0.7,h:sh*0.45},{x:P+sw*0.25,y:P+sh*0.5,w:sw*0.7,h:sh*0.45}];
      case 'freeform3':return[{x:P,y:P,w:sw*0.6,h:sh*0.38},{x:P+sw*0.3,y:P+sh*0.28,w:sw*0.6,h:sh*0.38},{x:P+sw*0.1,y:P+sh*0.56,w:sw*0.6,h:sh*0.38}];
      case 'freeform4':return[{x:P,y:P,w:sw*0.5,h:sh*0.32},{x:P+sw*0.42,y:P+sh*0.06,w:sw*0.5,h:sh*0.32},{x:P+sw*0.06,y:P+sh*0.46,w:sw*0.5,h:sh*0.32},{x:P+sw*0.42,y:P+sh*0.52,w:sw*0.5,h:sh*0.32}];
      default:return[{x:P,y:P,w:sw,h:sh}];
    }
  })();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{display:'block'}}>
      <rect width={W} height={H} rx={4} fill="rgba(255,255,255,0.06)"/>
      {rects.map((r,i)=><rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={2} fill={i===0?'rgba(139,92,246,0.75)':'rgba(139,92,246,0.4)'}/>)}
    </svg>
  );
}
