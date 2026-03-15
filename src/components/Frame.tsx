import React, { forwardRef, useRef, useEffect, useState, useCallback } from 'react'
import { X, RotateCw } from 'lucide-react'
import BgLayer from './BgLayer'
import type { BgId, StickerItem, TextOverlayItem, SlotTransform } from '../types'

// ─────────────────────────────────────────────────────────────────────────────
// FrameProps
// ─────────────────────────────────────────────────────────────────────────────
interface FrameProps {
  photos: (string | null)[]
  activeSlot: number
  stream: MediaStream | null
  filterCss: string
  themeCard: string
  themeAccent: string
  themeGrad: string
  bgId: BgId
  caption: string
  showDate: boolean
  captionFontFamily?: string
  stickers: StickerItem[]
  textOverlays: TextOverlayItem[]
  borderDecoCss?: React.CSSProperties
  slotFilters?: Record<number, string>
  slotBorderColor?: string
  washiEnabled?: boolean
  washiColor?: string
  washiPattern?: boolean
  onSlotClick: (i: number) => void
  onDeleteSlot?: (i: number) => void
  onGallery?: (i: number) => void
  onStickerMove: (id: string, x: number, y: number) => void
  onStickerDelete: (id: string) => void
  onStickerResize: (id: string, scale: number) => void
  onTextOverlayMove?: (id: string, x: number, y: number) => void
  onTextOverlayDelete?: (id: string) => void
  countdown: number
  isMirror: boolean
  frameId: string
}

// ─────────────────────────────────────────────────────────────────────────────
// VideoSlot
// ─────────────────────────────────────────────────────────────────────────────
function VideoSlot({ stream, isMirror }: { stream: MediaStream | null; isMirror: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (!ref.current || !stream) return
    ref.current.srcObject = stream
    ref.current.play().catch(() => {})
    return () => { if (ref.current) ref.current.srcObject = null }
  }, [stream])
  return (
    <video ref={ref} autoPlay playsInline muted style={{
      position: 'absolute', inset: 0,
      width: '100%', height: '100%',
      objectFit: 'cover',
      transform: isMirror ? 'scaleX(-1)' : 'none',
    }} />
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DraggableSticker
// ─────────────────────────────────────────────────────────────────────────────
function DraggableSticker({ item, containerRef, onMove, onDelete, onResize }: {
  item: StickerItem
  containerRef: React.RefObject<HTMLDivElement | null>
  onMove: (id: string, x: number, y: number) => void
  onDelete: (id: string) => void
  onResize: (id: string, scale: number) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [showDel, setShowDel] = useState(false)
  const start = useRef({ px: 0, py: 0, ix: 0, iy: 0 })

  const onDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.stk-del')) return
    e.preventDefault(); e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    start.current = { px: e.clientX, py: e.clientY, ix: item.x, iy: item.y }
    setDragging(true); setShowDel(true)
  }, [item.x, item.y])

  const onMove2 = useCallback((e: React.PointerEvent) => {
    if (!dragging) return
    e.preventDefault()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = Math.max(5, Math.min(95, start.current.ix + (e.clientX - start.current.px) / rect.width * 100))
    const ny = Math.max(5, Math.min(95, start.current.iy + (e.clientY - start.current.py) / rect.height * 100))
    onMove(item.id, nx, ny)
  }, [dragging, item.id, onMove, containerRef])

  const onUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault(); setDragging(false)
    setTimeout(() => setShowDel(false), 2500)
  }, [])

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    onResize(item.id, Math.max(0.4, Math.min(3.5, item.scale + (e.deltaY > 0 ? -0.15 : 0.15))))
  }, [item.id, item.scale, onResize])

  // Check if emoji is a data URL (custom sticker)
  const isCustom = item.emoji.startsWith('data:')

  return (
    <div
      className={`stk${dragging ? ' dragging' : ''}`}
      style={{ left: `${item.x}%`, top: `${item.y}%`, fontSize: `${item.scale * 30}px`,
        cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none',
        zIndex: dragging ? 99 : 10 }}
      onPointerDown={onDown} onPointerMove={onMove2}
      onPointerUp={onUp} onPointerCancel={onUp}
      onWheel={onWheel} onClick={() => setShowDel(v => !v)}
    >
      {isCustom
        ? <img src={item.emoji} alt="" style={{ width: item.scale * 48, height: item.scale * 48, objectFit: 'contain' }} />
        : <span>{item.emoji}</span>
      }
      {showDel && (
        <button className="stk-del no-export"
          onPointerDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onDelete(item.id) }}>
          <X size={9} />
        </button>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DraggableTextOverlay
// ─────────────────────────────────────────────────────────────────────────────
function DraggableTextOverlay({ item, containerRef, onMove, onDelete }: {
  item: TextOverlayItem
  containerRef: React.RefObject<HTMLDivElement | null>
  onMove: (id: string, x: number, y: number) => void
  onDelete: (id: string) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [showDel, setShowDel] = useState(false)
  const start = useRef({ px: 0, py: 0, ix: 0, iy: 0 })

  const onDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.stk-del')) return
    e.preventDefault(); e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    start.current = { px: e.clientX, py: e.clientY, ix: item.x, iy: item.y }
    setDragging(true); setShowDel(true)
  }, [item.x, item.y])

  const onMove2 = useCallback((e: React.PointerEvent) => {
    if (!dragging) return
    e.preventDefault()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const nx = Math.max(2, Math.min(98, start.current.ix + (e.clientX - start.current.px) / rect.width * 100))
    const ny = Math.max(2, Math.min(98, start.current.iy + (e.clientY - start.current.py) / rect.height * 100))
    onMove(item.id, nx, ny)
  }, [dragging, item.id, onMove, containerRef])

  const onUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault(); setDragging(false)
    setTimeout(() => setShowDel(false), 2500)
  }, [])

  return (
    <div
      className={`stk${dragging ? ' dragging' : ''}`}
      style={{ left: `${item.x}%`, top: `${item.y}%`, cursor: dragging ? 'grabbing' : 'grab',
        touchAction: 'none', userSelect: 'none', zIndex: dragging ? 98 : 9, maxWidth: '90%' }}
      onPointerDown={onDown} onPointerMove={onMove2}
      onPointerUp={onUp} onPointerCancel={onUp}
      onClick={() => setShowDel(v => !v)}
    >
      <span style={{
        fontSize: item.fontSize, color: item.color,
        fontWeight: item.fontStyle === 'bold' ? 700 : 400,
        fontStyle: item.fontStyle === 'italic' ? 'italic' : 'normal',
        textShadow: '0 1px 4px rgba(0,0,0,0.7)',
        lineHeight: 1.2, whiteSpace: 'nowrap', display: 'block',
      }}>
        {item.text}
      </span>
      {showDel && (
        <button className="stk-del no-export"
          onPointerDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onDelete(item.id) }}>
          <X size={9} />
        </button>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Freeform slot defaults
// ─────────────────────────────────────────────────────────────────────────────
const FREEFORM_DEFAULTS: Record<string, SlotTransform[]> = {
  freeform2: [{ x:5, y:5, w:70, rot:-4 }, { x:22, y:42, w:70, rot:5 }],
  freeform3: [{ x:4, y:4, w:60, rot:-5 }, { x:28, y:25, w:60, rot:4 }, { x:12, y:52, w:60, rot:-2 }],
  freeform4: [{ x:2, y:2, w:52, rot:-6 }, { x:40, y:5, w:52, rot:4 }, { x:8, y:46, w:52, rot:3 }, { x:44, y:42, w:52, rot:-5 }],
  canvas3:   [{ x:3, y:3, w:62, rot:-3 }, { x:30, y:32, w:62, rot:3 }, { x:3, y:55, w:62, rot:-2 }],
  canvas4:   [{ x:2, y:2, w:47, rot:-4 }, { x:48, y:4, w:47, rot:3 }, { x:5, y:50, w:47, rot:2 }, { x:46, y:48, w:47, rot:-5 }],
}

function getDefaultTransforms(frameId: string, count: number): SlotTransform[] {
  const base = FREEFORM_DEFAULTS[frameId] ?? []
  return Array.from({ length: count }, (_, i) => base[i] ?? { x: 5 + (i % 2) * 45, y: 5 + Math.floor(i / 2) * 48, w: 50, rot: i % 2 === 0 ? -3 : 3 })
}

// ─────────────────────────────────────────────────────────────────────────────
// FreeformSlot
// ─────────────────────────────────────────────────────────────────────────────
function FreeformSlot({ idx, photo, isActive, stream, isMirror, filterCss, themeAccent,
  transform, containerSize, onSlotClick, onDeleteSlot, onGallery, countdown, onTransformChange, isEditing }: {
  idx: number; photo: string | null; isActive: boolean; stream: MediaStream | null
  isMirror: boolean; filterCss: string; themeAccent: string; transform: SlotTransform
  containerSize: { w: number; h: number }; onSlotClick: (i: number) => void
  onDeleteSlot?: (i: number) => void; onGallery?: (i: number) => void
  countdown: number; onTransformChange: (i: number, t: SlotTransform) => void; isEditing: boolean
}) {
  const isLive = isActive && !photo && !!stream
  const drag = useRef<{ mode: 'move' | 'rot'; px: number; py: number; ix: number; iy: number; irot: number } | null>(null)

  const onDown = useCallback((e: React.PointerEvent) => {
    if (!isEditing) return
    e.preventDefault(); e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { mode: 'move', px: e.clientX, py: e.clientY, ix: transform.x, iy: transform.y, irot: transform.rot }
  }, [isEditing, transform])

  const onDownRot = useCallback((e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { mode: 'rot', px: e.clientX, py: e.clientY, ix: transform.x, iy: transform.y, irot: transform.rot }
  }, [transform])

  const onMove = useCallback((e: React.PointerEvent) => {
    if (!drag.current || !containerSize.w) return
    e.preventDefault()
    const d = drag.current
    if (d.mode === 'move') {
      onTransformChange(idx, { ...transform,
        x: Math.max(0, Math.min(100 - transform.w, d.ix + (e.clientX - d.px) / containerSize.w * 100)),
        y: Math.max(0, Math.min(95, d.iy + (e.clientY - d.py) / containerSize.h * 100)),
      })
    } else {
      onTransformChange(idx, { ...transform, rot: d.irot + (e.clientX - d.px) * 0.5 })
    }
  }, [containerSize, idx, transform, onTransformChange])

  const onUp = useCallback((e: React.PointerEvent) => { e.preventDefault(); drag.current = null }, [])

  const onWheel = useCallback((e: React.WheelEvent) => {
    if (!isEditing) return
    e.preventDefault()
    onTransformChange(idx, { ...transform, w: Math.max(20, Math.min(90, transform.w + (e.deltaY > 0 ? -3 : 3))) })
  }, [isEditing, idx, transform, onTransformChange])

  return (
    <div style={{
      position: 'absolute', left: `${transform.x}%`, top: `${transform.y}%`, width: `${transform.w}%`,
      transform: `rotate(${transform.rot}deg)`, transformOrigin: 'top left',
      background: '#fff', padding: '4px 4px 16px', borderRadius: 3,
      boxShadow: isActive && isEditing ? `0 6px 24px rgba(0,0,0,0.35), 0 0 0 2px ${themeAccent}` : '0 4px 16px rgba(0,0,0,0.28)',
      cursor: isEditing ? 'grab' : 'pointer', zIndex: isActive ? 10 : idx + 1,
      touchAction: 'none', userSelect: 'none',
    }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
      onWheel={onWheel} onClick={() => !isEditing && onSlotClick(idx)}
    >
      <div style={{
        position: 'relative', aspectRatio: '3/4', borderRadius: 2, overflow: 'hidden',
        background: photo ? 'transparent' : themeAccent + '18',
        border: isActive && !photo ? `2px solid ${themeAccent}` : '2px solid transparent',
      }}>
        {!photo && !isLive && (
          <div style={{ position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4 }}>
            <span style={{ fontSize:14, color: themeAccent + '66' }}>{String(idx+1).padStart(2,'0')}</span>
            {onGallery && <button className="no-export" style={{ fontSize:12,padding:'2px 6px',borderRadius:4,background:themeAccent+'22',color:themeAccent,border:'none',cursor:'pointer' }} onClick={e=>{e.stopPropagation();onGallery(idx)}}>🖼️</button>}
          </div>
        )}
        {isLive && stream && <VideoSlot stream={stream} isMirror={isMirror} />}
        {photo && <img src={photo} alt="" style={{ position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',filter:filterCss==='none'?undefined:filterCss }} />}
        {isActive && countdown > 0 && (
          <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.4)',zIndex:5 }}>
            <span style={{ fontSize:28,fontWeight:900,color:'#fff',textShadow:`0 0 20px ${themeAccent}` }}>{countdown}</span>
          </div>
        )}
        {photo && onDeleteSlot && (
          <button className="no-export" style={{ position:'absolute',top:4,right:4,width:20,height:20,borderRadius:'50%',background:'rgba(0,0,0,0.6)',color:'#fff',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',zIndex:6,padding:0 }} onClick={e=>{e.stopPropagation();onDeleteSlot(idx)}}>
            <X size={10} />
          </button>
        )}
      </div>
      {isEditing && isActive && (
        <div className="no-export" style={{ position:'absolute',bottom:-14,right:-14,width:22,height:22,borderRadius:'50%',background:themeAccent,display:'flex',alignItems:'center',justifyContent:'center',cursor:'ew-resize',zIndex:20,boxShadow:'0 2px 6px rgba(0,0,0,0.4)' }} onPointerDown={onDownRot}>
          <RotateCw size={11} color="#fff" />
        </div>
      )}
      {isEditing && isActive && (
        <div className="no-export" style={{ position:'absolute',bottom:-14,left:'50%',transform:'translateX(-50%)',fontSize:9,color:themeAccent+'aa',whiteSpace:'nowrap',pointerEvents:'none' }}>
          scroll = resize
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const FILTER_MAP: Record<string, string> = {
  normal:'none', bw:'grayscale(1)', sepia:'sepia(0.8)', vivid:'saturate(1.8) contrast(1.1)',
  cool:'hue-rotate(30deg) saturate(1.2)', warm:'sepia(0.3) saturate(1.4) brightness(1.05)',
  fade:'opacity(0.85) brightness(1.1) saturate(0.8)', dramatic:'contrast(1.4) brightness(0.9) saturate(1.2)',
  lomo:'saturate(1.5) contrast(1.3) brightness(0.9)', dreamy:'brightness(1.1) saturate(0.9) blur(0.3px)',
  golden:'sepia(0.5) saturate(1.3) brightness(1.1) hue-rotate(-10deg)', noir:'grayscale(1) contrast(1.5) brightness(0.85)',
}

function getGridCols(frameId: string, count: number): number {
  if (['diptych'].includes(frameId)) return 2
  if (['triptych'].includes(frameId)) return 3
  if (['grid4','grid6'].includes(frameId)) return 2
  if (['widescreen','polaroid'].includes(frameId)) return 1
  return count <= 3 ? 1 : 2
}

function getSlotAspect(frameId: string): string {
  if (frameId === 'widescreen') return '16/9'
  if (frameId === 'polaroid') return '1/1'
  if (['grid4','grid6'].includes(frameId)) return '1/1'
  if (['diptych','triptych'].includes(frameId)) return '4/5'
  return '3/4'
}

// ─────────────────────────────────────────────────────────────────────────────
// Frame component
// ─────────────────────────────────────────────────────────────────────────────
const Frame = forwardRef<HTMLDivElement, FrameProps>((props, ref) => {
  const {
    photos, activeSlot, stream, filterCss, themeCard, themeAccent, themeGrad,
    bgId, caption, showDate, captionFontFamily = "'DM Sans', sans-serif",
    stickers, textOverlays, borderDecoCss = {}, slotFilters = {}, slotBorderColor,
    washiEnabled = false, washiColor = 'rgba(255,220,80,0.65)', washiPattern = false,
    onSlotClick, onDeleteSlot, onGallery,
    onStickerMove, onStickerDelete, onStickerResize,
    onTextOverlayMove, onTextOverlayDelete,
    countdown, isMirror, frameId,
  } = props

  const hasBg = bgId !== 'none'
  const containerRef = useRef<HTMLDivElement>(null)
  const cols = getGridCols(frameId, photos.length)
  const slotAspect = getSlotAspect(frameId)
  const isFreeform = ['freeform2','freeform3','freeform4','canvas3','canvas4'].includes(frameId)

  // Freeform state
  const [freeformEditing, setFreeformEditing] = useState(false)
  const [slotTransforms, setSlotTransforms] = useState<SlotTransform[]>(() => getDefaultTransforms(frameId, photos.length))
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    if (isFreeform) setSlotTransforms(getDefaultTransforms(frameId, photos.length))
  }, [frameId, photos.length, isFreeform])

  useEffect(() => {
    if (!isFreeform) return
    const el = containerRef.current; if (!el) return
    const ro = new ResizeObserver(entries => {
      const r = entries[0].contentRect
      setContainerSize({ w: r.width, h: r.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [isFreeform])

  const handleTransformChange = useCallback((idx: number, t: SlotTransform) => {
    setSlotTransforms(prev => prev.map((s, i) => i === idx ? t : s))
  }, [])

  // ── renderSlot ─────────────────────────────────────────────────────
  const renderSlot = (idx: number, style?: React.CSSProperties) => {
    const photo = photos[idx] ?? null
    const isActive = activeSlot === idx
    const isLive = isActive && !photo && !!stream
    const rawFilter = slotFilters[idx] ? (FILTER_MAP[slotFilters[idx]] ?? filterCss) : filterCss
    const effectiveBorder = slotBorderColor
      ? (isActive && !photo ? `2px solid ${slotBorderColor}` : `1.5px solid ${slotBorderColor}55`)
      : (isActive && !photo ? `2px solid ${themeAccent}` : '2px solid transparent')

    return (
      <div key={idx} className="fr-slot" style={{
        position: 'relative', aspectRatio: style ? undefined : slotAspect,
        borderRadius: 6, overflow: 'hidden',
        background: photo ? 'transparent' : themeAccent + '18',
        cursor: 'pointer', border: effectiveBorder, transition: 'border-color 0.2s', ...style,
      }} onClick={() => onSlotClick?.(idx)}>

        {!photo && !isLive && (
          <div style={{ position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4 }}>
            <span style={{ fontSize:'clamp(10px,12%,22px)', color: themeAccent + '66' }}>{String(idx+1).padStart(2,'0')}</span>
            {onGallery && (
              <button className="no-export" style={{ fontSize:'clamp(8px,9%,14px)',padding:'2px 6px',borderRadius:4,background:themeAccent+'22',color:themeAccent,border:'none',cursor:'pointer' }}
                onClick={e=>{e.stopPropagation();onGallery(idx)}}>🖼️</button>
            )}
          </div>
        )}

        {isLive && stream && <VideoSlot stream={stream} isMirror={isMirror} />}

        {photo && <img src={photo} alt="" style={{
          position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',
          filter: rawFilter === 'none' ? undefined : rawFilter,
        }} />}

        {isActive && countdown > 0 && (
          <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.4)',zIndex:5 }}>
            <span style={{ fontSize:'clamp(18px,20%,48px)',fontWeight:900,color:'#fff',textShadow:`0 0 20px ${themeAccent}` }}>{countdown}</span>
          </div>
        )}

        {isActive && isLive && (
          <div className="no-export" style={{ position:'absolute',inset:0,boxShadow:`inset 0 0 0 2px ${themeAccent}`,borderRadius:4,pointerEvents:'none',zIndex:4 }} />
        )}

        {photo && onDeleteSlot && (
          <button className="no-export" style={{ position:'absolute',top:4,right:4,width:20,height:20,borderRadius:'50%',background:'rgba(0,0,0,0.6)',color:'#fff',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',zIndex:6,padding:0 }}
            onClick={e=>{e.stopPropagation();onDeleteSlot(idx)}}><X size={10} /></button>
        )}
      </div>
    )
  }

  // ── renderSlots ────────────────────────────────────────────────────
  const renderSlots = () => {
    // Freeform
    if (isFreeform) {
      return (
        <div style={{ position:'relative', flex:1, minHeight:0 }}>
          <div className="no-export" style={{ position:'absolute',top:-28,right:0,zIndex:20,display:'flex',gap:4 }}>
            <button onClick={()=>setFreeformEditing(v=>!v)} style={{ fontSize:9,padding:'2px 8px',borderRadius:10,background:freeformEditing?themeAccent:themeAccent+'22',color:freeformEditing?'#fff':themeAccent,border:`1px solid ${themeAccent}44`,cursor:'pointer',fontWeight:700 }}>
              {freeformEditing ? '✓ Selesai' : '✦ Atur Layout'}
            </button>
            <button onClick={()=>setSlotTransforms(getDefaultTransforms(frameId,photos.length))} style={{ fontSize:9,padding:'2px 6px',borderRadius:10,background:'rgba(0,0,0,0.1)',color:themeAccent,border:`1px solid ${themeAccent}33`,cursor:'pointer' }}>↺</button>
          </div>
          <div ref={containerRef as React.RefObject<HTMLDivElement>} style={{ position:'relative',width:'100%',height:'100%',minHeight:220 }}>
            {['canvas3','canvas4'].includes(frameId) && (
              <div style={{ position:'absolute',inset:0,backgroundImage:`linear-gradient(rgba(180,160,140,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(180,160,140,0.08) 1px,transparent 1px)`,backgroundSize:'18px 18px',borderRadius:6,pointerEvents:'none' }} />
            )}
            {photos.map((photo, i) => (
              <FreeformSlot key={i} idx={i} photo={photo} isActive={activeSlot===i}
                stream={stream} isMirror={isMirror}
                filterCss={slotFilters[i] ? (FILTER_MAP[slotFilters[i]] ?? filterCss) : filterCss}
                themeAccent={themeAccent}
                transform={slotTransforms[i] ?? getDefaultTransforms(frameId,photos.length)[i]}
                containerSize={containerSize}
                onSlotClick={onSlotClick} onDeleteSlot={onDeleteSlot} onGallery={onGallery}
                countdown={countdown} onTransformChange={handleTransformChange} isEditing={freeformEditing}
              />
            ))}
          </div>
        </div>
      )
    }

    // BigSmall
    if (frameId === 'bigsmall' && photos.length >= 3) return (
      <div style={{ display:'flex',flexDirection:'column',gap:3,flex:1 }}>
        {renderSlot(0, { aspectRatio:'16/9', width:'100%' })}
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:3 }}>
          {renderSlot(1, { aspectRatio:'1/1' })}{renderSlot(2, { aspectRatio:'1/1' })}
        </div>
      </div>
    )

    // Mosaic
    if (frameId === 'mosaic' && photos.length >= 3) return (
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gridTemplateRows:'1fr 1fr',gap:3,flex:1,minHeight:0 }}>
        {renderSlot(0, { gridRow:'1/3',aspectRatio:undefined,height:'100%' })}
        {renderSlot(1, { aspectRatio:'1/1' })}{renderSlot(2, { aspectRatio:'1/1' })}
      </div>
    )

    // Filmroll
    if (frameId === 'filmroll') return (
      <div style={{ display:'flex',gap:3,flex:1 }}>
        {[0,1].map(side => (
          <div key={side} style={{ width:10,display:'flex',flexDirection:'column',justifyContent:'space-around',alignItems:'center',background:themeAccent+'11',borderRadius:4,paddingBlock:6 }}>
            {[0,1,2,3,4,5,6].map(i => <div key={i} style={{ width:5,height:5,borderRadius:'50%',background:themeAccent+'55' }} />)}
          </div>
        )).slice(0,1)}
        <div style={{ flex:1,display:'flex',flexDirection:'column',gap:3 }}>
          {photos.map((_,i) => renderSlot(i))}
        </div>
        {[0].map(side => (
          <div key={side} style={{ width:10,display:'flex',flexDirection:'column',justifyContent:'space-around',alignItems:'center',background:themeAccent+'11',borderRadius:4,paddingBlock:6 }}>
            {[0,1,2,3,4,5,6].map(i => <div key={i} style={{ width:5,height:5,borderRadius:'50%',background:themeAccent+'55' }} />)}
          </div>
        ))}
      </div>
    )

    // Scrapbook
    if (frameId === 'scrapbook' && photos.length >= 3) {
      const rots = [-4,3,-2], offs = [{x:0,y:0},{x:6,y:4},{x:-4,y:8}]
      return (
        <div style={{ position:'relative',flex:1,minHeight:200 }}>
          {[20,55,80].map((left,i) => <div key={i} style={{ position:'absolute',top:i===0?-6:i===1?'30%':'62%',left:`${left}%`,transform:`rotate(${i%2===0?-12:10}deg)`,width:32,height:10,background:'rgba(255,220,100,0.55)',borderRadius:2,zIndex:10,pointerEvents:'none' }} />)}
          {photos.map((_,i) => (
            <div key={i} style={{ position:'absolute',top:`${i*28}%`,left:`${5+i*8}%`,width:'75%',transform:`rotate(${rots[i]}deg) translate(${offs[i].x}px,${offs[i].y}px)`,boxShadow:'0 4px 16px rgba(0,0,0,0.25)',background:'#fff',padding:'5px 5px 18px',borderRadius:3,zIndex:i+1 }}>
              {renderSlot(i, { aspectRatio:'4/3',position:'relative',borderRadius:2 })}
            </div>
          ))}
        </div>
      )
    }

    // Instax
    if (frameId === 'instax' && photos.length >= 3) {
      const rots=[-6,0,5],tops=[8,18,10],lefts=[2,22,44]
      return (
        <div style={{ position:'relative',flex:1,minHeight:200 }}>
          {photos.map((_,i) => (
            <div key={i} style={{ position:'absolute',top:`${tops[i]}%`,left:`${lefts[i]}%`,width:'52%',transform:`rotate(${rots[i]}deg)`,background:'#fff',padding:'5px 5px 20px',borderRadius:4,boxShadow:'0 6px 20px rgba(0,0,0,0.3)',zIndex:i+1 }}>
              {renderSlot(i, { aspectRatio:'3/4',position:'relative',borderRadius:2 })}
              <div style={{ textAlign:'center',fontSize:7,color:'#bbb',marginTop:4,fontFamily:'monospace' }}>instax mini</div>
            </div>
          ))}
        </div>
      )
    }

    // Diagonal
    if (frameId === 'diagonal' && photos.length >= 4) {
      const pos=[{top:'0%',left:'0%',rot:-5,z:1},{top:'5%',left:'20%',rot:3,z:2},{top:'10%',left:'40%',rot:-2,z:3},{top:'15%',left:'60%',rot:4,z:4}]
      return (
        <div style={{ position:'relative',flex:1,minHeight:220 }}>
          {photos.map((_,i) => (
            <div key={i} style={{ position:'absolute',top:pos[i].top,left:pos[i].left,width:'50%',transform:`rotate(${pos[i].rot}deg)`,background:'#fff',padding:'4px 4px 14px',boxShadow:'0 4px 14px rgba(0,0,0,0.3)',borderRadius:3,zIndex:pos[i].z }}>
              {renderSlot(i, { aspectRatio:'3/4',position:'relative',borderRadius:2 })}
            </div>
          ))}
        </div>
      )
    }

    // Magazine
    if (frameId === 'magazine' && photos.length >= 3) return (
      <div style={{ display:'flex',flexDirection:'column',gap:3,flex:1 }}>
        {renderSlot(0, { aspectRatio:'16/9',width:'100%' })}
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:3 }}>
          {renderSlot(1, { aspectRatio:'4/3' })}{renderSlot(2, { aspectRatio:'4/3' })}
        </div>
      </div>
    )

    // Bento
    if (frameId === 'bento' && photos.length >= 4) return (
      <div style={{ display:'grid',gridTemplateColumns:'2fr 1fr',gridTemplateRows:'1fr 1fr',gap:3,flex:1 }}>
        {renderSlot(0, { gridRow:'1/3',aspectRatio:undefined,height:'100%' })}
        {renderSlot(1, { aspectRatio:'1/1' })}{renderSlot(2, { aspectRatio:'1/1' })}
      </div>
    )

    // Heart
    if (frameId === 'heart' && photos.length >= 4) return (
      <div style={{ position:'relative',flex:1 }}>
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:3,height:'100%' }}>
          {photos.map((_,i) => renderSlot(i, { aspectRatio:'1/1' }))}
        </div>
        <div style={{ position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',zIndex:5 }}>
          <span style={{ fontSize:48,opacity:0.15,filter:'drop-shadow(0 0 8px rgba(255,100,150,0.8))' }}>💖</span>
        </div>
        {['topleft','topright','bottomleft','bottomright'].map((pos,i) => (
          <div key={i} style={{ position:'absolute',top:pos.includes('top')?4:'auto',bottom:pos.includes('bottom')?4:'auto',left:pos.includes('left')?4:'auto',right:pos.includes('right')?4:'auto',fontSize:10,opacity:0.6,pointerEvents:'none',zIndex:6 }}>❤️</div>
        ))}
      </div>
    )

    // Default grid
    return (
      <div style={{ display:'grid',gridTemplateColumns:`repeat(${cols},1fr)`,gap:3,flex:1 }}>
        {photos.map((_,i) => renderSlot(i))}
      </div>
    )
  }

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div ref={ref} className="fr-wrap" style={{ position:'relative',padding:hasBg?20:0,display:'inline-flex',flexDirection:'column',width:'100%' }}>
      {hasBg && <BgLayer id={bgId} />}

      <div ref={containerRef} className="fr-card" style={{
        position:'relative', zIndex:1,
        background: themeCard,
        border: `1.5px solid ${themeAccent}33`,
        boxShadow: `0 4px 24px ${themeAccent}22, 0 1px 4px rgba(0,0,0,0.1)`,
        borderRadius: 14, overflow:'hidden',
        display:'flex', flexDirection:'column',
        ...borderDecoCss,
      }}>
        {/* Washi tape */}
        {washiEnabled && [
          { top:-5, left:'18%', rot:-10 },
          { top:-5, left:'58%', rot:8 },
          { bottom:-5, left:'35%', rot:-6 },
        ].map((pos,i) => (
          <div key={i} className="no-export" style={{
            position:'absolute',
            top: 'bottom' in pos ? 'auto' : pos.top as number,
            bottom: 'bottom' in pos ? (pos as {bottom:number}).bottom : 'auto',
            left: pos.left, width:38, height:12, borderRadius:2, zIndex:20, pointerEvents:'none',
            transform: `rotate(${pos.rot}deg)`,
            background: washiPattern
              ? `repeating-linear-gradient(90deg,${washiColor} 0px,${washiColor} 5px,rgba(255,255,255,0.35) 5px,rgba(255,255,255,0.35) 10px)`
              : washiColor,
          }} />
        ))}

        {/* Header */}
        <div style={{ background:themeGrad,padding:'7px 10px 5px',display:'flex',alignItems:'center',gap:4,borderBottom:`1px solid ${themeAccent}22` }}>
          {['ff5f57','ffbd2e','28c840'].map(c => <div key={c} style={{ width:7,height:7,borderRadius:'50%',background:`#${c}` }} />)}
        </div>

        {/* Slots */}
        <div style={{ padding:6,display:'flex',flexDirection:'column',flex:1 }}>
          {renderSlots()}
        </div>

        {/* Footer */}
        <div style={{ background:themeGrad,padding:'5px 10px 7px',display:'flex',alignItems:'center',justifyContent:'space-between',borderTop:`1px solid ${themeAccent}22` }}>
          <span style={{ fontSize:9,fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:themeAccent,fontFamily:captionFontFamily }}>
            SnapBooth
          </span>
          {(caption || showDate) && (
            <span style={{ fontSize:8,color:themeAccent+'aa',fontFamily:captionFontFamily }}>
              {caption || new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}
            </span>
          )}
        </div>

        {/* Stickers */}
        {stickers.length > 0 && (
          <div style={{ position:'absolute',inset:0,pointerEvents:'none',borderRadius:14,overflow:'hidden' }}>
            <div style={{ position:'relative',width:'100%',height:'100%',pointerEvents:'auto' }}>
              {stickers.map(stk => (
                <DraggableSticker key={stk.id} item={stk} containerRef={containerRef as React.RefObject<HTMLDivElement | null>}
                  onMove={onStickerMove} onDelete={onStickerDelete} onResize={onStickerResize} />
              ))}
            </div>
          </div>
        )}

        {/* Text overlays */}
        {textOverlays.length > 0 && (
          <div style={{ position:'absolute',inset:0,pointerEvents:'none',borderRadius:14,overflow:'hidden' }}>
            <div style={{ position:'relative',width:'100%',height:'100%',pointerEvents:'auto' }}>
              {textOverlays.map(t => (
                <DraggableTextOverlay key={t.id} item={t} containerRef={containerRef as React.RefObject<HTMLDivElement | null>}
                  onMove={onTextOverlayMove ?? (()=>{})} onDelete={onTextOverlayDelete ?? (()=>{})} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
})

Frame.displayName = 'Frame'
export default Frame
