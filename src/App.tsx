import { useState, useRef, useCallback, useEffect } from 'react';
import { toPng } from 'html-to-image';
import { ArrowLeft, Volume2, VolumeX, FlipHorizontal, RotateCcw, Zap, ImagePlus, Download, Share2, Camera } from 'lucide-react';
import Frame from './components/Frame';
import Sheet from './components/Sheet';
import { useCamera } from './hooks/useCamera';
import { FRAMES, FILTERS, THEMES, BACKGROUNDS, STICKERS } from './data';
import type { FrameId, FilterId, ThemeId, BgId, StickerItem } from './types';

type Screen = 'home' | 'camera' | 'result';
type SheetId = 'frame' | 'filter' | 'theme' | 'bg' | 'sticker' | 'caption';

const TIMER_OPTIONS = [0, 3, 5, 10];

function useShutter() {
  return useCallback((type: 'click' | 'beep' = 'click') => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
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

export default function App() {
  const camera = useCamera();
  const playSound = useShutter();

  const [screen, setScreen] = useState<Screen>('home');
  const [frameId, setFrameId] = useState<FrameId>('strip4');
  const [filterId, setFilterId] = useState<FilterId>('normal');
  const [themeId, setThemeId] = useState<ThemeId>('white');
  const [bgId, setBgId] = useState<BgId>('none');
  const [caption, setCaption] = useState('');
  const [showDate, setShowDate] = useState(true);
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [timerSec, setTimerSec] = useState(3);
  const [mirrored, setMirrored] = useState(true);
  const [photos, setPhotos] = useState<(string | null)[]>([]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [flash, setFlash] = useState(false);
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [downloading, setDownloading] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<Screen>('home');
  const countdownRef = useRef(0);
  const activeSlotRef = useRef(0);
  const photosRef = useRef<(string | null)[]>([]);
  const timerSecRef = useRef(3);
  const soundOnRef = useRef(true);

  useEffect(() => { screenRef.current = screen; }, [screen]);
  useEffect(() => { countdownRef.current = countdown; }, [countdown]);
  useEffect(() => { activeSlotRef.current = activeSlot; }, [activeSlot]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => { timerSecRef.current = timerSec; }, [timerSec]);
  useEffect(() => { soundOnRef.current = soundOn; }, [soundOn]);

  const frame = FRAMES.find(f => f.id === frameId) ?? FRAMES[0];
  const filter = FILTERS.find(f => f.id === filterId) ?? FILTERS[0];
  const theme = THEMES.find(t => t.id === themeId) ?? THEMES[0];

  useEffect(() => {
    setPhotos(Array(frame.slots).fill(null));
    setActiveSlot(0);
    setCountdown(0);
  }, [frame.slots]);

  const doSnap = useCallback(() => {
    const raw = camera.capture();
    setFlash(true);
    setTimeout(() => setFlash(false), 300);
    if (soundOnRef.current) playSound('click');
    const slot = activeSlotRef.current;
    const newPhotos = [...photosRef.current];
    if (raw) newPhotos[slot] = raw;
    setPhotos(newPhotos);
    setCountdown(0);
    const nextEmpty = newPhotos.findIndex((p, i) => i > slot && p === null);
    const anyEmpty = newPhotos.findIndex(p => p === null);
    if (nextEmpty !== -1) {
      setActiveSlot(nextEmpty);
    } else if (anyEmpty !== -1) {
      setActiveSlot(anyEmpty);
    } else {
      setTimeout(() => { setScreen('result'); camera.stop(); }, 400);
    }
  }, [camera, filter.css, playSound]);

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
      const updated = [...photosRef.current]; updated[idx] = null;
      setPhotos(updated); setActiveSlot(idx); return;
    }
    setActiveSlot(idx);
    const t = timerSecRef.current;
    if (t === 0) doSnap();
    else setCountdown(t);
  }, [doSnap]);

  const handleShutter = useCallback(() => {
    if (countdownRef.current > 0) { setCountdown(0); return; }
    const slot = activeSlotRef.current;
    const p = photosRef.current[slot];
    if (p !== null) {
      const empty = photosRef.current.findIndex(x => x === null);
      if (empty !== -1) setActiveSlot(empty);
      return;
    }
    const t = timerSecRef.current;
    if (t === 0) doSnap();
    else setCountdown(t);
  }, [doSnap]);

  const handleAuto = useCallback(() => {
    if (countdownRef.current > 0) return;
    const empty = photosRef.current.findIndex(p => p === null);
    if (empty === -1) return;
    setActiveSlot(empty);
    const t = timerSecRef.current;
    setTimeout(() => { if (t === 0) doSnap(); else setCountdown(t); }, 50);
  }, [doSnap]);

  const handleGalleryUpload = useCallback((idx: number) => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        const dataUrl = e.target?.result as string; if (!dataUrl) return;
        setPhotos(prev => {
          const next = [...prev]; next[idx] = dataUrl;
          if (next.every(p => p !== null)) {
            setTimeout(() => { setScreen('result'); camera.stop(); }, 300);
          }
          return next;
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, [camera]);

  const handleRetake = useCallback(async (idx: number) => {
    setPhotos(prev => { const n = [...prev]; n[idx] = null; return n; });
    setActiveSlot(idx); setScreen('camera');
    await camera.start('user');
  }, [camera]);

  const handleResultGallery = useCallback((idx: number) => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        const dataUrl = e.target?.result as string; if (!dataUrl) return;
        setPhotos(prev => { const n = [...prev]; n[idx] = dataUrl; return n; });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, []);

  const handleReset = useCallback(() => {
    camera.stop(); setScreen('home'); setPhotos([]); setActiveSlot(0);
    setCountdown(0); setFlash(false); setStickers([]); setCaption(''); setShowDate(true);
  }, [camera]);

  const handleStickerAdd = useCallback((emoji: string) => {
    const s: StickerItem = {
      id: `${Date.now()}-${Math.random()}`,
      emoji, x: 30 + Math.random() * 40, y: 30 + Math.random() * 40, scale: 1,
    };
    setStickers(prev => [...prev, s]);
  }, []);

  const handleStickerMove = useCallback((id: string, x: number, y: number) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, x, y } : s));
  }, []);

  const handleStickerDelete = useCallback((id: string) => {
    setStickers(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleStickerResize = useCallback((id: string, scale: number) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, scale } : s));
  }, []);

  const handleDownload = useCallback(async () => {
    const node = resultRef.current; if (!node) return;
    setDownloading(true);
    try {
      await document.fonts.ready;
      // Hide UI-only elements
      const noExport = document.createElement('style');
      noExport.textContent = '.no-export{display:none!important}';
      document.head.appendChild(noExport);
      // Remove video elements from capture (taint prevention)
      const videos = node.querySelectorAll('video');
      videos.forEach(v => v.style.display = 'none');
      // Warm up render
      await toPng(node, { pixelRatio: 1, cacheBust: true });
      await new Promise(r => setTimeout(r, 150));
      // Final high-res capture
      const dataUrl = await toPng(node, { pixelRatio: 3, cacheBust: true });
      // Restore
      videos.forEach(v => v.style.display = '');
      document.head.removeChild(noExport);
      const a = document.createElement('a');
      a.href = dataUrl; a.download = `snapbooth-${Date.now()}.png`; a.click();
    } catch (e) { console.error(e); }
    finally { setDownloading(false); }
  }, []);

  const handleShare = useCallback(async () => {
    const node = resultRef.current; if (!node) return;
    try {
      await document.fonts.ready;
      const style = document.createElement('style');
      style.textContent = '.no-export{display:none!important}';
      document.head.appendChild(style);
      const videos = node.querySelectorAll('video');
      videos.forEach(v => v.style.display = 'none');
      await toPng(node, { pixelRatio: 1, cacheBust: true });
      await new Promise(r => setTimeout(r, 150));
      const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
      videos.forEach(v => v.style.display = '');
      document.head.removeChild(style);
      const blob = await fetch(dataUrl).then(r => r.blob());
      const file = new File([blob], 'snapbooth.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'SnapBooth' });
      } else if (navigator.share) {
        await navigator.share({ title: 'SnapBooth', text: 'Foto dari SnapBooth!' });
      } else {
        handleDownload();
      }
    } catch { /* user cancelled */ }
  }, [handleDownload]);

  // ── Frame props ────────────────────────────────────────────────────
  const frameProps = {
    filterCss: filter.css,
    themeCard: theme.card,
    themeAccent: theme.accent,
    themeGrad: theme.grad,
    bgId,
    caption,
    showDate,
    stickers,
    onStickerMove: handleStickerMove,
    onStickerDelete: handleStickerDelete,
    onStickerResize: handleStickerResize,
    isMirror: mirrored,
    frameId,
  };

  // ── Sheet content ──────────────────────────────────────────────────
  function renderSheet(id: SheetId) {
    switch (id) {
      case 'frame': return (
        <div className="sg3">
          {FRAMES.map(f => (
            <button key={f.id} className={`sc${frameId === f.id ? ' on' : ''}`}
              onClick={() => { setFrameId(f.id); setSheet(null); }}>
              <FrameThumb id={f.id} />
              <span>{f.label}</span>
              <small>{f.slots} foto</small>
            </button>
          ))}
        </div>
      );
      case 'filter': return (
        <div className="sg4">
          {FILTERS.map(f => (
            <button key={f.id} className={`sc${filterId === f.id ? ' on' : ''}`}
              onClick={() => { setFilterId(f.id); setSheet(null); }}>
              <span className="se">{f.preview}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      );
      case 'theme': return (
        <div className="sg3">
          {THEMES.map(t => (
            <button key={t.id} className={`sc${themeId === t.id ? ' on' : ''}`}
              onClick={() => { setThemeId(t.id); setSheet(null); }}>
              <div className="st" style={{ background: t.card, borderColor: t.border }}>
                <div style={{ width: '60%', height: 5, borderRadius: 3, background: t.accent, margin: '0 auto' }} />
              </div>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      );
      case 'bg': return (
        <div className="sg4">
          {BACKGROUNDS.map(b => (
            <button key={b.id} className={`sc${bgId === b.id ? ' on' : ''}`}
              onClick={() => { setBgId(b.id); setSheet(null); }}>
              <span className="se">{b.emoji}</span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      );
      case 'sticker': return (
        <div className="sg5">
          {STICKERS.map((e, i) => (
            <button key={i} className="ss"
              onClick={() => { handleStickerAdd(e); setSheet(null); }}>
              {e}
            </button>
          ))}
        </div>
      );
      case 'caption': return (
        <div className="caption-panel">
          <textarea value={caption} onChange={e => setCaption(e.target.value)}
            placeholder="Tulis caption di sini..." rows={3} className="cap-input" />
          <label className="cap-toggle">
            <span>Tampilkan Tanggal</span>
            <button className={`tog${showDate ? ' on' : ''}`}
              onClick={() => setShowDate(v => !v)}>
              {showDate ? 'ON' : 'OFF'}
            </button>
          </label>
          <button className="btn-apply" onClick={() => setSheet(null)}>✓ Terapkan</button>
        </div>
      );
    }
  }

  const navTitles: Record<SheetId, string> = {
    frame: 'Pilih Frame', filter: 'Pilih Filter', theme: 'Pilih Tema',
    bg: 'Background', sticker: 'Tambah Stiker', caption: 'Caption',
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="app">

      {/* ── HOME ─────────────────────────────────────────────────── */}
      {screen === 'home' && (
        <div className="screen">
          <header className="hdr">
            <div className="hdr-brand">
              <Camera size={18} />
              <span>SnapBooth</span>
            </div>
            <span className="hdr-sub">Photo Studio</span>
          </header>

          <div className="home-body">
            <div className="preview-wrap">
              <div className="preview-lbl">✦ PREVIEW ✦</div>
              <div className="preview-stage">
                <Frame
                  {...frameProps}
                  photos={Array(frame.slots).fill(null)}
                  activeSlot={-1}
                  stream={null}
                  onSlotClick={() => {}}
                  countdown={0}
                />
              </div>
              <div className="preview-info">
                <span>{frame.label}</span>
                <span className="dot">·</span>
                <span>{frame.slots} foto</span>
                <span className="dot">·</span>
                <span>{filter.label}</span>
              </div>
            </div>
          </div>

          <div className="home-cta">
            <button className="btn-primary" onClick={startShooting}>
              <Camera size={18} />
              <span>Mulai Foto</span>
            </button>
            <button className="btn-secondary" onClick={startFromGallery}>
              <ImagePlus size={16} />
              <span>Dari Galeri</span>
            </button>
          </div>

          <nav className="bnav">
            {(['frame','filter','theme','bg'] as SheetId[]).map((id, i) => {
              const icons = ['⊞','✦','◐','❋'];
              const labels = ['Frame','Filter','Tema','BG'];
              return (
                <button key={id} className={`nb${sheet === id ? ' on' : ''}`}
                  onClick={() => setSheet(s => s === id ? null : id)}>
                  <span className="nb-icon">{icons[i]}</span>
                  <span className="nb-label">{labels[i]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ── CAMERA ───────────────────────────────────────────────── */}
      {screen === 'camera' && (
        <div className="screen cam-screen">
          <header className="hdr">
            <button className="ic-btn" onClick={handleReset}>
              <ArrowLeft size={18} />
            </button>
            <div className="cam-settings">
              <div className="pill-grp">
                {TIMER_OPTIONS.map(t => (
                  <button key={t} className={`pill${timerSec === t ? ' on' : ''}`}
                    onClick={() => setTimerSec(t)}>
                    {t === 0 ? '⚡' : `${t}s`}
                  </button>
                ))}
              </div>
              <button className="ic-btn" onClick={() => setSoundOn(v => !v)}>
                {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button className="ic-btn" onClick={() => setMirrored(v => !v)}>
                <FlipHorizontal size={16} />
              </button>
              {camera.stream && (
                <button className="ic-btn" onClick={camera.flip}>
                  <RotateCcw size={16} />
                </button>
              )}
            </div>
          </header>

          <div className="cam-body">
            <div className="cam-frame">
              <Frame
                {...frameProps}
                photos={photos}
                activeSlot={activeSlot}
                stream={camera.stream}
                onSlotClick={handleSlotClick}
                onDeleteSlot={idx => {
                  const u = [...photos]; u[idx] = null;
                  setPhotos(u); setActiveSlot(idx);
                }}
                onGallery={handleGalleryUpload}
                countdown={countdown}
              />
            </div>
          </div>

          {countdown > 0 && (
            <div className="cd-overlay">
              <div className="cd-bubble"
                style={{ boxShadow: `0 0 40px ${theme.accent}` }}>
                {countdown}
              </div>
            </div>
          )}
          {flash && <div className="flash" />}

          <div className="cam-ctrl">
            <div className="slot-pills">
              {photos.map((p, i) => (
                <button key={i}
                  className={`sp${p ? ' done' : ''}${activeSlot === i ? ' cur' : ''}`}
                  onClick={() => handleSlotClick(i)}
                  style={activeSlot === i ? { borderColor: theme.accent } : {}}>
                  {p ? '✓' : i + 1}
                </button>
              ))}
            </div>
            <div className="cam-main">
              <button className="btn-auto" onClick={handleAuto} title="Auto Capture">
                <Zap size={16} />
              </button>
              <button className="btn-shutter" onClick={handleShutter}
                style={{ boxShadow: `0 0 0 4px ${theme.accent}44` }}>
                <div className="shutter-dot"
                  style={{ background: theme.accent }} />
              </button>
              <button className="btn-gallery" onClick={() => handleGalleryUpload(activeSlot)} title="Dari Galeri">
                <ImagePlus size={16} />
              </button>
            </div>
          </div>

          <nav className="bnav">
            {(['filter','theme','bg'] as SheetId[]).map((id, i) => {
              const icons = ['✦','◐','❋'];
              const labels = ['Filter','Tema','BG'];
              return (
                <button key={id} className={`nb${sheet === id ? ' on' : ''}`}
                  onClick={() => setSheet(s => s === id ? null : id)}>
                  <span className="nb-icon">{icons[i]}</span>
                  <span className="nb-label">{labels[i]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ── RESULT ───────────────────────────────────────────────── */}
      {screen === 'result' && (
        <div className="screen res-screen">
          <header className="hdr">
            <button className="ic-btn" onClick={handleReset}>
              <ArrowLeft size={18} />
            </button>
            <span className="hdr-title">Hasil Foto ✨</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="ic-btn" onClick={handleShare}>
                <Share2 size={16} />
              </button>
              <button className={`ic-btn accent${downloading ? ' loading' : ''}`}
                onClick={handleDownload}>
                <Download size={16} />
              </button>
            </div>
          </header>

          <div className="res-body">
            <div className="res-frame">
              <Frame
                ref={resultRef}
                {...frameProps}
                photos={photos}
                activeSlot={-1}
                stream={null}
                onSlotClick={() => {}}
                countdown={0}
              />
            </div>

            <div className="retake-strip">
              {photos.map((p, i) => (
                <div key={i} className="rt-item">
                  <div className="rt-thumb">
                    {p ? <img src={p} alt="" style={{ filter: filter.css === 'none' ? undefined : filter.css }} /> : <Camera size={16} />}
                    <span className="rt-n">{i + 1}</span>
                  </div>
                  <div className="rt-btns">
                    <button onClick={() => handleRetake(i)}><Camera size={12} /></button>
                    <button onClick={() => handleResultGallery(i)}><ImagePlus size={12} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <nav className="bnav">
            {(['filter','theme','bg','sticker','caption'] as SheetId[]).map((id, i) => {
              const icons = ['✦','◐','❋','★','✎'];
              const labels = ['Filter','Tema','BG','Stiker','Caption'];
              return (
                <button key={id} className={`nb${sheet === id ? ' on' : ''}`}
                  onClick={() => setSheet(s => s === id ? null : id)}>
                  <span className="nb-icon">{icons[i]}</span>
                  <span className="nb-label">{labels[i]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ── SHEETS ───────────────────────────────────────────────── */}
      <Sheet open={sheet !== null} title={sheet ? navTitles[sheet] : ''} onClose={() => setSheet(null)}>
        {sheet && renderSheet(sheet)}
      </Sheet>
    </div>
  );
}

// ── Frame Thumb SVGs ───────────────────────────────────────────────────
function FrameThumb({ id }: { id: FrameId }) {
  const W = 44, H = 58, P = 3, G = 2;
  const sw = W - P * 2, sh = H - P * 2;
  const rects = (() => {
    switch (id) {
      case 'strip4': { const h = (sh - G * 3) / 4; return [0,1,2,3].map(i => ({ x: P, y: P + i*(h+G), w: sw, h })); }
      case 'strip3': { const h = (sh - G * 2) / 3; return [0,1,2].map(i => ({ x: P, y: P + i*(h+G), w: sw, h })); }
      case 'strip2': { const h = (sh - G) / 2; return [0,1].map(i => ({ x: P, y: P + i*(h+G), w: sw, h })); }
      case 'grid4': { const cw = (sw-G)/2, ch = (sh-G)/2; return [0,1,2,3].map(i => ({ x: P+(i%2)*(cw+G), y: P+Math.floor(i/2)*(ch+G), w: cw, h: ch })); }
      case 'grid6': { const cw = (sw-G)/2, ch = (sh-G*2)/3; return [0,1,2,3,4,5].map(i => ({ x: P+(i%2)*(cw+G), y: P+Math.floor(i/2)*(ch+G), w: cw, h: ch })); }
      case 'diptych': { const cw = (sw-G)/2; return [0,1].map(i => ({ x: P+i*(cw+G), y: P, w: cw, h: sh })); }
      case 'triptych': { const cw = (sw-G*2)/3; return [0,1,2].map(i => ({ x: P+i*(cw+G), y: P, w: cw, h: sh })); }
      case 'polaroid': return [{ x: P, y: P, w: sw, h: sh * 0.8 }];
      case 'widescreen': return [{ x: P, y: P + sh*0.3, w: sw, h: sh * 0.4 }];
      case 'filmroll': { const h = (sh-G*3)/4; return [0,1,2,3].map(i => ({ x: P+5, y: P+i*(h+G), w: sw-10, h })); }
      case 'bigsmall': { const bh = sh*0.55; const ch = sh-bh-G; const cw = (sw-G)/2; return [{ x:P, y:P, w:sw, h:bh }, { x:P, y:P+bh+G, w:cw, h:ch }, { x:P+cw+G, y:P+bh+G, w:cw, h:ch }]; }
      case 'mosaic':    { const cw=(sw-G)/2,ch=(sh-G)/2; return [{x:P,y:P,w:cw,h:sh},{x:P+cw+G,y:P,w:cw,h:ch},{x:P+cw+G,y:P+ch+G,w:cw,h:ch}]; }
      case 'scrapbook': return [{x:P+2,y:P+2,w:sw-8,h:sh*0.38},{x:P+6,y:P+sh*0.33,w:sw-8,h:sh*0.38},{x:P+2,y:P+sh*0.62,w:sw-8,h:sh*0.38}];
      case 'instax':    return [{x:P,y:P+2,w:sw*0.52,h:sh*0.55},{x:P+sw*0.24,y:P+sh*0.2,w:sw*0.52,h:sh*0.55},{x:P+sw*0.46,y:P+4,w:sw*0.52,h:sh*0.55}];
      case 'diagonal':  return [{x:P,y:P,w:sw*0.5,h:sh*0.38},{x:P+sw*0.18,y:P+sh*0.2,w:sw*0.5,h:sh*0.38},{x:P+sw*0.36,y:P+sh*0.1,w:sw*0.5,h:sh*0.38},{x:P+sw*0.54,y:P+sh*0.3,w:sw*0.5,h:sh*0.38}];
      case 'magazine':  { const bh=sh*0.45,rh=sh-bh-G,cw=(sw-G)/2; return [{x:P,y:P,w:sw,h:bh},{x:P,y:P+bh+G,w:cw,h:rh},{x:P+cw+G,y:P+bh+G,w:cw,h:rh}]; }
      case 'bento':     { const lw=sw*0.6,rw=sw-lw-G,rh=(sh-G)/2; return [{x:P,y:P,w:lw,h:sh},{x:P+lw+G,y:P,w:rw,h:rh},{x:P+lw+G,y:P+rh+G,w:rw,h:rh}]; }
      case 'heart':     { const cw=(sw-G)/2,ch=(sh-G)/2; return [0,1,2,3].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch})); }
      case 'canvas3':   return [{x:P+2,y:P+2,w:sw-8,h:sh*0.38},{x:P+6,y:P+sh*0.33,w:sw-8,h:sh*0.38},{x:P+2,y:P+sh*0.62,w:sw-8,h:sh*0.38}];
      case 'canvas4':   { const cw=(sw-G)/2,ch=(sh-G)/2; return [0,1,2,3].map(i=>({x:P+(i%2)*(cw+G),y:P+Math.floor(i/2)*(ch+G),w:cw,h:ch})); }
      case 'freeform2': return [{x:P,y:P,w:sw*0.7,h:sh*0.45},{x:P+sw*0.25,y:P+sh*0.5,w:sw*0.7,h:sh*0.45}];
      case 'freeform3': return [{x:P,y:P,w:sw*0.6,h:sh*0.38},{x:P+sw*0.3,y:P+sh*0.28,w:sw*0.6,h:sh*0.38},{x:P+sw*0.1,y:P+sh*0.56,w:sw*0.6,h:sh*0.38}];
      case 'freeform4': return [{x:P,y:P,w:sw*0.5,h:sh*0.32},{x:P+sw*0.42,y:P+sh*0.06,w:sw*0.5,h:sh*0.32},{x:P+sw*0.06,y:P+sh*0.46,w:sw*0.5,h:sh*0.32},{x:P+sw*0.42,y:P+sh*0.52,w:sw*0.5,h:sh*0.32}];
      default: return [{ x: P, y: P, w: sw, h: sh }];
    }
  })();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block' }}>
      <rect width={W} height={H} rx={4} fill="rgba(255,255,255,0.06)" />
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={2}
          fill={i === 0 ? 'rgba(139,92,246,0.75)' : 'rgba(139,92,246,0.4)'} />
      ))}
    </svg>
  );
}
