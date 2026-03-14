import React, { forwardRef, useRef, useEffect, useState, useCallback } from 'react'
import { X, RotateCw, Maximize2 } from 'lucide-react'
import BgLayer from './BgLayer'
import type { BgId, StickerItem } from '../types'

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
  stickers: StickerItem[]
  onSlotClick: (i: number) => void
  onDeleteSlot?: (i: number) => void
  onGallery?: (i: number) => void
  onStickerMove: (id: string, x: number, y: number) => void
  onStickerDelete: (id: string) => void
  onStickerResize: (id: string, scale: number) => void
  countdown: number
  isMirror: boolean
  frameId: string
}

function VideoSlot({ stream, isMirror }: { stream: MediaStream | null; isMirror: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    if (!ref.current || !stream) return
    ref.current.srcObject = stream
    ref.current.play().catch(() => {})
    return () => { if (ref.current) ref.current.srcObject = null }
  }, [stream])
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        objectFit: 'cover',
        transform: isMirror ? 'scaleX(-1)' : 'none',
      }}
    />
  )
}

function DraggableSticker({
  item,
  containerRef,
  onMove,
  onDelete,
  onResize,
}: {
  item: StickerItem
  containerRef: React.RefObject<HTMLDivElement | null>
  onMove: (id: string, x: number, y: number) => void
  onDelete: (id: string) => void
  onResize: (id: string, scale: number) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [showDel, setShowDel] = useState(false)
  const startPos = useRef({ px: 0, py: 0, ix: 0, iy: 0 })

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.stk-del')) return
    e.preventDefault()
    e.stopPropagation()
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    startPos.current = { px: e.clientX, py: e.clientY, ix: item.x, iy: item.y }
    setDragging(true)
    setShowDel(true)
  }, [item.x, item.y])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return
    e.preventDefault()
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const dx = (e.clientX - startPos.current.px) / rect.width * 100
    const dy = (e.clientY - startPos.current.py) / rect.height * 100
    const nx = Math.max(5, Math.min(95, startPos.current.ix + dx))
    const ny = Math.max(5, Math.min(95, startPos.current.iy + dy))
    onMove(item.id, nx, ny)
  }, [dragging, item.id, onMove, containerRef])

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    setDragging(false)
    setTimeout(() => setShowDel(false), 2500)
  }, [])

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.15 : 0.15
    onResize(item.id, Math.max(0.4, Math.min(3.5, item.scale + delta)))
  }, [item.id, item.scale, onResize])

  return (
    <div
      className={`stk${dragging ? ' dragging' : ''}`}
      style={{
        left: `${item.x}%`,
        top: `${item.y}%`,
        fontSize: `${item.scale * 30}px`,
        cursor: dragging ? 'grabbing' : 'grab',
        touchAction: 'none',
        userSelect: 'none',
        zIndex: dragging ? 99 : 10,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClick={() => setShowDel(v => !v)}
    >
      <span>{item.emoji}</span>
      {showDel && (
        <button
          className="stk-del no-export"
          onPointerDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onDelete(item.id) }}
        >
          <X size={9} />
        </button>
      )}
    </div>
  )
}

// ── Freeform draggable photo slot ────────────────────────────────────
interface SlotTransform { x: number; y: number; w: number; rot: number }

const DEFAULT_FREEFORM_2: SlotTransform[] = [
  { x: 5,  y: 5,  w: 70, rot: -4 },
  { x: 22, y: 42, w: 70, rot: 5  },
]
const DEFAULT_FREEFORM_3: SlotTransform[] = [
  { x: 4,  y: 4,  w: 60, rot: -5 },
  { x: 28, y: 25, w: 60, rot: 4  },
  { x: 12, y: 52, w: 60, rot: -2 },
]
const DEFAULT_FREEFORM_4: SlotTransform[] = [
  { x: 2,  y: 2,  w: 52, rot: -6 },
  { x: 40, y: 5,  w: 52, rot: 4  },
  { x: 8,  y: 46, w: 52, rot: 3  },
  { x: 44, y: 42, w: 52, rot: -5 },
]
const DEFAULT_CANVAS_3: SlotTransform[] = [
  { x: 3,  y: 3,  w: 62, rot: -3 },
  { x: 30, y: 32, w: 62, rot: 3  },
  { x: 3,  y: 55, w: 62, rot: -2 },
]
const DEFAULT_CANVAS_4: SlotTransform[] = [
  { x: 2,  y: 2,  w: 47, rot: -4 },
  { x: 48, y: 4,  w: 47, rot: 3  },
  { x: 5,  y: 50, w: 47, rot: 2  },
  { x: 46, y: 48, w: 47, rot: -5 },
]

function getDefaultTransforms(frameId: string, count: number): SlotTransform[] {
  if (frameId === 'freeform2') return DEFAULT_FREEFORM_2.slice(0, count)
  if (frameId === 'freeform3') return DEFAULT_FREEFORM_3.slice(0, count)
  if (frameId === 'freeform4') return DEFAULT_FREEFORM_4.slice(0, count)
  if (frameId === 'canvas3')   return DEFAULT_CANVAS_3.slice(0, count)
  if (frameId === 'canvas4')   return DEFAULT_CANVAS_4.slice(0, count)
  return Array.from({length: count}, (_, i) => ({
    x: 5 + (i % 2) * 45, y: 5 + Math.floor(i / 2) * 48, w: 50, rot: (i % 2 === 0 ? -3 : 3)
  }))
}

function FreeformSlot({
  idx, photo, isActive, stream, isMirror, filterCss, themeAccent,
  transform, containerSize, onSlotClick, onDeleteSlot, onGallery, countdown,
  onTransformChange, isEditing,
}: {
  idx: number
  photo: string | null
  isActive: boolean
  stream: MediaStream | null
  isMirror: boolean
  filterCss: string
  themeAccent: string
  transform: SlotTransform
  containerSize: { w: number; h: number }
  onSlotClick: (i: number) => void
  onDeleteSlot?: (i: number) => void
  onGallery?: (i: number) => void
  countdown: number
  onTransformChange: (idx: number, t: SlotTransform) => void
  isEditing: boolean
}) {
  const isLive = isActive && !photo && !!stream
  const dragRef = useRef<{ mode: 'move' | 'rot'; px: number; py: number; ix: number; iy: number; irot: number } | null>(null)
  const elRef = useRef<HTMLDivElement>(null)

  const onPointerDownMove = useCallback((e: React.PointerEvent) => {
    if (!isEditing) return
    e.preventDefault()
    e.stopPropagation()
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    dragRef.current = { mode: 'move', px: e.clientX, py: e.clientY, ix: transform.x, iy: transform.y, irot: transform.rot }
  }, [isEditing, transform])

  const onPointerDownRot = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    dragRef.current = { mode: 'rot', px: e.clientX, py: e.clientY, ix: transform.x, iy: transform.y, irot: transform.rot }
  }, [transform])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragRef.current || !containerSize.w) return
    e.preventDefault()
    const d = dragRef.current
    if (d.mode === 'move') {
      const dx = (e.clientX - d.px) / containerSize.w * 100
      const dy = (e.clientY - d.py) / containerSize.h * 100
      onTransformChange(idx, { ...transform, x: Math.max(0, Math.min(100-transform.w, d.ix + dx)), y: Math.max(0, Math.min(95, d.iy + dy)) })
    } else {
      const dx = e.clientX - d.px
      onTransformChange(idx, { ...transform, rot: d.irot + dx * 0.5 })
    }
  }, [containerSize, idx, transform, onTransformChange])

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    dragRef.current = null
  }, [])

  const onWheel = useCallback((e: React.WheelEvent) => {
    if (!isEditing) return
    e.preventDefault()
    const delta = e.deltaY > 0 ? -3 : 3
    onTransformChange(idx, { ...transform, w: Math.max(20, Math.min(90, transform.w + delta)) })
  }, [isEditing, idx, transform, onTransformChange])

  const pxW = containerSize.w ? (transform.w / 100) * containerSize.w : 0

  return (
    <div
      ref={elRef}
      style={{
        position: 'absolute',
        left: `${transform.x}%`,
        top: `${transform.y}%`,
        width: `${transform.w}%`,
        transform: `rotate(${transform.rot}deg)`,
        transformOrigin: 'top left',
        background: '#fff',
        padding: '4px 4px 16px',
        borderRadius: 3,
        boxShadow: isActive && isEditing
          ? `0 6px 24px rgba(0,0,0,0.35), 0 0 0 2px ${themeAccent}`
          : '0 4px 16px rgba(0,0,0,0.28)',
        cursor: isEditing ? 'grab' : 'pointer',
        zIndex: isActive ? 10 : idx + 1,
        touchAction: 'none',
        userSelect: 'none',
      }}
      onPointerDown={onPointerDownMove}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClick={() => !isEditing && onSlotClick(idx)}
    >
      <div style={{ position: 'relative', aspectRatio: '3/4', borderRadius: 2, overflow: 'hidden',
        background: photo ? 'transparent' : themeAccent + '18',
        border: isActive && !photo ? `2px solid ${themeAccent}` : '2px solid transparent',
      }}>
        {!photo && !isLive && (
          <div style={{ position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:4 }}>
            <span style={{ fontSize: 14, color: themeAccent + '66' }}>{String(idx+1).padStart(2,'0')}</span>
            {onGallery && (
              <button className="no-export" style={{ fontSize:12,padding:'2px 6px',borderRadius:4,background:themeAccent+'22',color:themeAccent,border:'none',cursor:'pointer' }}
                onClick={e => { e.stopPropagation(); onGallery(idx) }}>🖼️</button>
            )}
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
          <button className="no-export" style={{ position:'absolute',top:4,right:4,width:20,height:20,borderRadius:'50%',background:'rgba(0,0,0,0.6)',color:'#fff',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',zIndex:6,padding:0 }}
            onClick={e => { e.stopPropagation(); onDeleteSlot(idx) }}>
            <X size={10} />
          </button>
        )}
      </div>
      {/* Rotate handle */}
      {isEditing && isActive && (
        <div className="no-export" style={{ position:'absolute',bottom:-14,right:-14,width:22,height:22,borderRadius:'50%',background:themeAccent,display:'flex',alignItems:'center',justifyContent:'center',cursor:'ew-resize',zIndex:20,boxShadow:'0 2px 6px rgba(0,0,0,0.4)' }}
          onPointerDown={onPointerDownRot}>
          <RotateCw size={11} color="#fff"/>
        </div>
      )}
      {/* Resize handle */}
      {isEditing && isActive && (
        <div className="no-export" style={{ position:'absolute',bottom:-14,left:'50%',transform:'translateX(-50%)',fontSize:9,color:themeAccent+'aa',whiteSpace:'nowrap',pointerEvents:'none' }}>
          scroll = resize
        </div>
      )}
    </div>
  )
}

// ── Grid layout helpers ───────────────────────────────────────────────
function getGridCols(frameId: string, count: number): number {
  if (frameId === 'diptych') return 2
  if (frameId === 'triptych') return 3
  if (frameId === 'grid4') return 2
  if (frameId === 'grid6') return 2
  if (frameId === 'widescreen' || frameId === 'polaroid') return 1
  if (count <= 3) return 1
  return 2
}

function getSlotAspect(frameId: string): string {
  if (frameId === 'widescreen') return '16/9'
  if (frameId === 'polaroid') return '1/1'
  if (frameId === 'grid4' || frameId === 'grid6') return '1/1'
  if (frameId === 'diptych') return '4/5'
  if (frameId === 'triptych') return '4/5'
  return '3/4'
}

const Frame = forwardRef<HTMLDivElement, FrameProps>(({
  photos,
  activeSlot,
  stream,
  filterCss,
  themeCard,
  themeAccent,
  themeGrad,
  bgId,
  caption,
  showDate,
  stickers,
  onSlotClick,
  onDeleteSlot,
  onGallery,
  onStickerMove,
  onStickerDelete,
  onStickerResize,
  countdown,
  isMirror,
  frameId,
}, ref) => {
  const hasBg = bgId !== 'none'
  const containerRef = useRef<HTMLDivElement>(null)
  const cols = getGridCols(frameId, photos.length)
  const slotAspect = getSlotAspect(frameId)

  const isBigSmall  = frameId === 'bigsmall'
  const isMosaic    = frameId === 'mosaic'
  const isFilm      = frameId === 'filmroll'
  const isScrapbook = frameId === 'scrapbook'
  const isInstax    = frameId === 'instax'
  const isDiagonal  = frameId === 'diagonal'
  const isMagazine  = frameId === 'magazine'
  const isBento     = frameId === 'bento'
  const isHeart     = frameId === 'heart'
  const isFreeform  = ['freeform2','freeform3','freeform4','canvas3','canvas4'].includes(frameId)

  // Freeform drag state
  const [freeformEditing, setFreeformEditing] = useState(false)
  const [slotTransforms, setSlotTransforms] = useState<SlotTransform[]>(() =>
    getDefaultTransforms(frameId, photos.length)
  )
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 })

  // Reset transforms when frame changes
  useEffect(() => {
    if (isFreeform) {
      setSlotTransforms(getDefaultTransforms(frameId, photos.length))
    }
  }, [frameId, photos.length, isFreeform])

  // Track container size
  useEffect(() => {
    if (!isFreeform) return
    const el = containerRef.current
    if (!el) return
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

  const resetTransforms = useCallback(() => {
    setSlotTransforms(getDefaultTransforms(frameId, photos.length))
  }, [frameId, photos.length])

  const renderSlot = (idx: number, style?: React.CSSProperties) => {
    const photo = photos[idx] ?? null
    const isActive = activeSlot === idx
    const isLive = isActive && !photo && !!stream

    return (
      <div
        key={idx}
        className="fr-slot"
        style={{
          position: 'relative',
          aspectRatio: style ? undefined : slotAspect,
          borderRadius: 6,
          overflow: 'hidden',
          background: photo ? 'transparent' : themeAccent + '18',
          cursor: 'pointer',
          border: isActive && !photo ? `2px solid ${themeAccent}` : '2px solid transparent',
          transition: 'border-color 0.2s',
          ...style,
        }}
        onClick={() => onSlotClick?.(idx)}
      >
        {/* Empty */}
        {!photo && !isLive && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: 4,
          }}>
            <span style={{ fontSize: 'clamp(10px,12%,22px)', color: themeAccent + '66' }}>
              {String(idx + 1).padStart(2, '0')}
            </span>
            {onGallery && (
              <button
                className="no-export"
                style={{
                  fontSize: 'clamp(8px,9%,14px)',
                  padding: '2px 6px',
                  borderRadius: 4,
                  background: themeAccent + '22',
                  color: themeAccent,
                  border: 'none',
                  cursor: 'pointer',
                }}
                onClick={e => { e.stopPropagation(); onGallery(idx) }}
              >
                🖼️
              </button>
            )}
          </div>
        )}

        {/* Live video */}
        {isLive && stream && <VideoSlot stream={stream} isMirror={isMirror} />}

        {/* Photo */}
        {photo && (
          <img
            src={photo}
            alt=""
            style={{
              position: 'absolute', inset: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
              filter: filterCss === 'none' ? undefined : filterCss,
            }}
          />
        )}

        {/* Countdown */}
        {isActive && countdown > 0 && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)',
            zIndex: 5,
          }}>
            <span style={{
              fontSize: 'clamp(18px,20%,48px)',
              fontWeight: 900,
              color: '#fff',
              textShadow: `0 0 20px ${themeAccent}`,
            }}>
              {countdown}
            </span>
          </div>
        )}

        {/* Active glow */}
        {isActive && isLive && (
          <div className="no-export" style={{
            position: 'absolute', inset: 0,
            boxShadow: `inset 0 0 0 2px ${themeAccent}`,
            borderRadius: 4,
            pointerEvents: 'none',
            zIndex: 4,
          }} />
        )}

        {/* Delete button */}
        {photo && onDeleteSlot && (
          <button
            className="no-export"
            style={{
              position: 'absolute', top: 4, right: 4,
              width: 20, height: 20, borderRadius: '50%',
              background: 'rgba(0,0,0,0.6)',
              color: '#fff', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 6, padding: 0,
            }}
            onClick={e => { e.stopPropagation(); onDeleteSlot(idx) }}
          >
            <X size={10} />
          </button>
        )}
      </div>
    )
  }

  const renderSlots = () => {
    if (isBigSmall && photos.length >= 3) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
          {renderSlot(0, { aspectRatio: '16/9', width: '100%' })}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
            {renderSlot(1, { aspectRatio: '1/1' })}
            {renderSlot(2, { aspectRatio: '1/1' })}
          </div>
        </div>
      )
    }

    if (isMosaic && photos.length >= 3) {
      return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 3, flex: 1, minHeight: 0 }}>
          {renderSlot(0, { gridRow: '1/3', aspectRatio: undefined, height: '100%' })}
          {renderSlot(1, { aspectRatio: '1/1' })}
          {renderSlot(2, { aspectRatio: '1/1' })}
        </div>
      )
    }

    if (isFilm) {
      return (
        <div style={{ display: 'flex', gap: 3, flex: 1 }}>
          {/* Film holes */}
          <div style={{
            width: 10, display: 'flex', flexDirection: 'column',
            justifyContent: 'space-around', alignItems: 'center',
            background: themeAccent + '11', borderRadius: 4,
            paddingBlock: 6,
          }}>
            {[0,1,2,3,4,5,6].map(i => (
              <div key={i} style={{
                width: 5, height: 5, borderRadius: '50%',
                background: themeAccent + '55',
              }} />
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {photos.map((_, i) => renderSlot(i))}
          </div>
          <div style={{
            width: 10, display: 'flex', flexDirection: 'column',
            justifyContent: 'space-around', alignItems: 'center',
            background: themeAccent + '11', borderRadius: 4,
            paddingBlock: 6,
          }}>
            {[0,1,2,3,4,5,6].map(i => (
              <div key={i} style={{
                width: 5, height: 5, borderRadius: '50%',
                background: themeAccent + '55',
              }} />
            ))}
          </div>
        </div>
      )
    }

    // ── Scrapbook ────────────────────────────────────────────────
    if (isScrapbook && photos.length >= 3) {
      const rotations = [-4, 3, -2]
      const offsets   = [{ x: 0, y: 0 }, { x: 6, y: 4 }, { x: -4, y: 8 }]
      return (
        <div style={{ position: 'relative', flex: 1, minHeight: 200 }}>
          {/* Tape decorations */}
          {[20, 55, 80].map((left, i) => (
            <div key={i} style={{
              position: 'absolute',
              top: i === 0 ? -6 : i === 1 ? '30%' : '62%',
              left: `${left}%`,
              transform: `rotate(${i % 2 === 0 ? -12 : 10}deg)`,
              width: 32, height: 10,
              background: 'rgba(255,220,100,0.55)',
              borderRadius: 2,
              zIndex: 10,
              pointerEvents: 'none',
            }} />
          ))}
          {photos.map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              top: `${i * 28}%`,
              left: `${5 + i * 8}%`,
              width: '75%',
              transform: `rotate(${rotations[i]}deg) translate(${offsets[i].x}px,${offsets[i].y}px)`,
              boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
              background: '#fff',
              padding: '5px 5px 18px',
              borderRadius: 3,
              zIndex: i + 1,
            }}>
              {renderSlot(i, { aspectRatio: '4/3', position: 'relative', borderRadius: 2 })}
            </div>
          ))}
        </div>
      )
    }

    // ── Instax ───────────────────────────────────────────────────
    if (isInstax && photos.length >= 3) {
      const rots = [-6, 0, 5]
      const tops = [8, 18, 10]
      const lefts = [2, 22, 44]
      return (
        <div style={{ position: 'relative', flex: 1, minHeight: 200 }}>
          {photos.map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              top: `${tops[i]}%`,
              left: `${lefts[i]}%`,
              width: '52%',
              transform: `rotate(${rots[i]}deg)`,
              background: '#fff',
              padding: '5px 5px 20px',
              borderRadius: 4,
              boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
              zIndex: i + 1,
            }}>
              {renderSlot(i, { aspectRatio: '3/4', position: 'relative', borderRadius: 2 })}
              <div style={{
                textAlign: 'center', fontSize: 7,
                color: '#bbb', marginTop: 4, fontFamily: 'monospace',
              }}>instax mini</div>
            </div>
          ))}
        </div>
      )
    }

    // ── Diagonal overlap ─────────────────────────────────────────
    if (isDiagonal && photos.length >= 4) {
      const positions = [
        { top: '0%',  left: '0%',  rot: -5, z: 1 },
        { top: '5%',  left: '20%', rot: 3,  z: 2 },
        { top: '10%', left: '40%', rot: -2, z: 3 },
        { top: '15%', left: '60%', rot: 4,  z: 4 },
      ]
      return (
        <div style={{ position: 'relative', flex: 1, minHeight: 220 }}>
          {photos.map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              top: positions[i].top,
              left: positions[i].left,
              width: '50%',
              transform: `rotate(${positions[i].rot}deg)`,
              background: '#fff',
              padding: '4px 4px 14px',
              boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
              borderRadius: 3,
              zIndex: positions[i].z,
            }}>
              {renderSlot(i, { aspectRatio: '3/4', position: 'relative', borderRadius: 2 })}
            </div>
          ))}
        </div>
      )
    }

    // ── Magazine ─────────────────────────────────────────────────
    if (isMagazine && photos.length >= 3) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
          {renderSlot(0, { aspectRatio: '16/9', width: '100%' })}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
            {renderSlot(1, { aspectRatio: '4/3' })}
            {renderSlot(2, { aspectRatio: '4/3' })}
          </div>
        </div>
      )
    }

    // ── Bento ────────────────────────────────────────────────────
    if (isBento && photos.length >= 4) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: 3, flex: 1,
        }}>
          {renderSlot(0, { gridRow: '1/3', aspectRatio: undefined, height: '100%' })}
          {renderSlot(1, { aspectRatio: '1/1' })}
          {renderSlot(2, { aspectRatio: '1/1' })}
        </div>
      )
    }

    // ── Heart ────────────────────────────────────────────────────
    if (isHeart && photos.length >= 4) {
      return (
        <div style={{ position: 'relative', flex: 1 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 3, height: '100%',
          }}>
            {photos.map((_, i) => renderSlot(i, { aspectRatio: '1/1' }))}
          </div>
          {/* Heart overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none', zIndex: 5,
          }}>
            <span style={{
              fontSize: 48, opacity: 0.15,
              filter: 'drop-shadow(0 0 8px rgba(255,100,150,0.8))',
            }}>💖</span>
          </div>
          {/* Corner hearts */}
          {['topleft','topright','bottomleft','bottomright'].map((pos, i) => (
            <div key={i} style={{
              position: 'absolute',
              top: pos.includes('top') ? 4 : 'auto',
              bottom: pos.includes('bottom') ? 4 : 'auto',
              left: pos.includes('left') ? 4 : 'auto',
              right: pos.includes('right') ? 4 : 'auto',
              fontSize: 10, opacity: 0.6, pointerEvents: 'none', zIndex: 6,
            }}>❤️</div>
          ))}
        </div>
      )
    }

    // ── Freeform / Canvas (drag layout) ─────────────────────────
    if (isFreeform) {
      return (
        <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          {/* Edit mode toggle */}
          <div className="no-export" style={{
            position: 'absolute', top: -28, right: 0, zIndex: 20,
            display: 'flex', gap: 4,
          }}>
            <button
              onClick={() => setFreeformEditing(v => !v)}
              style={{
                fontSize: 9, padding: '2px 8px', borderRadius: 10,
                background: freeformEditing ? themeAccent : themeAccent + '22',
                color: freeformEditing ? '#fff' : themeAccent,
                border: `1px solid ${themeAccent}44`,
                cursor: 'pointer', fontWeight: 700,
              }}
            >
              {freeformEditing ? '✓ Selesai' : '✦ Atur Layout'}
            </button>
            <button
              onClick={resetTransforms}
              style={{
                fontSize: 9, padding: '2px 6px', borderRadius: 10,
                background: 'rgba(0,0,0,0.1)',
                color: themeAccent,
                border: `1px solid ${themeAccent}33`,
                cursor: 'pointer',
              }}
            >↺</button>
          </div>
          {/* Freeform canvas area */}
          <div
            ref={containerRef as React.RefObject<HTMLDivElement>}
            style={{ position: 'relative', width: '100%', height: '100%', minHeight: 220 }}
          >
            {(frameId === 'canvas3' || frameId === 'canvas4') && (
              /* Canvas background texture */
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(180,160,140,0.08) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(180,160,140,0.08) 1px, transparent 1px)
                `,
                backgroundSize: '18px 18px',
                borderRadius: 6,
                pointerEvents: 'none',
              }} />
            )}
            {photos.map((photo, i) => (
              <FreeformSlot
                key={i}
                idx={i}
                photo={photo}
                isActive={activeSlot === i}
                stream={stream}
                isMirror={isMirror}
                filterCss={filterCss}
                themeAccent={themeAccent}
                transform={slotTransforms[i] ?? getDefaultTransforms(frameId, photos.length)[i]}
                containerSize={containerSize}
                onSlotClick={onSlotClick}
                onDeleteSlot={onDeleteSlot}
                onGallery={onGallery}
                countdown={countdown}
                onTransformChange={handleTransformChange}
                isEditing={freeformEditing}
              />
            ))}
            {/* Hint overlay when not editing */}
            {!freeformEditing && photos.every(p => p === null) && (
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                <span style={{ fontSize: 10, color: themeAccent + '55', textAlign: 'center', lineHeight: 1.6 }}>
                  Tap foto untuk capture<br/>✦ Atur Layout untuk drag & resize
                </span>
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: 3,
        flex: 1,
      }}>
        {photos.map((_, i) => renderSlot(i))}
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className="fr-wrap"
      style={{
        position: 'relative',
        padding: hasBg ? 20 : 0,
        display: 'inline-flex',
        flexDirection: 'column',
        width: '100%',
      }}
    >
      {hasBg && <BgLayer id={bgId} />}

      <div
        ref={containerRef}
        className="fr-card"
        style={{
          position: 'relative',
          zIndex: 1,
          background: themeCard,
          border: `1.5px solid ${themeAccent}33`,
          boxShadow: `0 4px 24px ${themeAccent}22, 0 1px 4px rgba(0,0,0,0.1)`,
          borderRadius: 14,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header strip */}
        <div style={{
          background: themeGrad,
          padding: '7px 10px 5px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          borderBottom: `1px solid ${themeAccent}22`,
        }}>
          {['ff5f57','ffbd2e','28c840'].map(c => (
            <div key={c} style={{ width: 7, height: 7, borderRadius: '50%', background: `#${c}` }} />
          ))}
        </div>

        {/* Slots */}
        <div style={{ padding: 6, display: 'flex', flexDirection: 'column', flex: 1 }}>
          {renderSlots()}
        </div>

        {/* Footer */}
        <div style={{
          background: themeGrad,
          padding: '5px 10px 7px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: `1px solid ${themeAccent}22`,
        }}>
          <span style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: themeAccent,
          }}>
            SnapBooth
          </span>
          {(caption || showDate) && (
            <span style={{ fontSize: 8, color: themeAccent + 'aa' }}>
              {caption || new Date().toLocaleDateString('id-ID', {
                day: 'numeric', month: 'short', year: 'numeric',
              })}
            </span>
          )}
        </div>

        {/* Stickers layer */}
        {stickers.length > 0 && (
          <div style={{
            position: 'absolute', inset: 0,
            pointerEvents: 'none',
            borderRadius: 14,
            overflow: 'hidden',
          }}>
            <div style={{ position: 'relative', width: '100%', height: '100%', pointerEvents: 'auto' }}>
              {stickers.map(stk => (
                <DraggableSticker
                  key={stk.id}
                  item={stk}
                  containerRef={containerRef}
                  onMove={onStickerMove}
                  onDelete={onStickerDelete}
                  onResize={onStickerResize}
                />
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
