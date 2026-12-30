'use client'

import clsx from 'clsx'
import type { FormEvent, PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconDownload,
  IconFeather,
  IconTrash,
  IconUndo,
} from './AyinIcons'
import { CorkboardPanel } from './CorkboardPanel'
import { DanmakuBar } from './DanmakuBar'
import { SpotlightCard } from './SpotlightCard'
import { ZenPondPanel } from './ZenPondPanel'

interface StrokePath {
  color: string
  width: number
  points: { x: number; y: number }[]
}

interface GuestbookEntry {
  id: string
  author: string
  note: string
  date: string
  imageDataUrl?: string
  svgKind?: 'wave' | 'star' | 'leaf'
  custom?: boolean
}

const STORAGE_KEY = 'ayin-guestbook-entries-v1'

const INK_COLORS = [
  { id: 'ink', label: '墨黑', hex: '#18181b' },
  { id: 'teal', label: '初音青', hex: '#39C5BB' },
  { id: 'crimson', label: '朱砂', hex: '#e11d48' },
] as const

const DEFAULT_ENTRIES: GuestbookEntry[] = [
  {
    id: 'seed-1',
    author: 'ayin · 主理人',
    note: '欢迎推开这扇数字花园的门。留一笔涂鸦，或者写一句路过的心情吧。',
    date: '2026.12.29',
    svgKind: 'wave',
  },
  {
    id: 'seed-2',
    author: '星湖访客',
    note: '暖纸手账配合窗外细雨白噪音，在这里发呆了十分钟，很舒服的小站。',
    date: '2026.12.29',
    svgKind: 'star',
  },
  {
    id: 'seed-3',
    author: '深夜代码人',
    note: '零成本跑起来的一整套云端架构太酷了，愿这里一直亮着灯。',
    date: '2026.12.29',
    svgKind: 'leaf',
  },
]

const SpecimenSketch = ({ kind }: { kind: 'wave' | 'star' | 'leaf' }) => {
  if (kind === 'wave') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="h-28 w-full text-zinc-700 dark:text-zinc-300"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M24 72 C52 38, 86 96, 120 62 C154 28, 188 92, 224 58 C240 42, 252 48, 258 56" />
        <path
          d="M42 88 C74 66, 114 102, 152 78 C184 58, 212 88, 240 74"
          stroke="#39C5BB"
          strokeWidth="1.8"
        />
        <circle cx="212" cy="30" r="8" stroke="#39C5BB" strokeWidth="1.6" />
      </svg>
    )
  }
  if (kind === 'star') {
    return (
      <svg
        viewBox="0 0 280 120"
        className="h-28 w-full text-zinc-700 dark:text-zinc-300"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M52 78 Q138 22 230 68" strokeDasharray="4 6" opacity="0.45" />
        <path
          d="M140 24 L147 46 L170 52 L147 58 L140 80 L133 58 L110 52 L133 46 Z"
          stroke="#39C5BB"
        />
        <circle cx="80" cy="44" r="2.5" fill="currentColor" />
        <circle cx="204" cy="36" r="2" fill="#39C5BB" />
        <circle cx="192" cy="84" r="2.5" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 280 120"
      className="h-28 w-full text-zinc-700 dark:text-zinc-300"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M62 96 C92 78, 146 56, 214 30" />
      <path
        d="M114 70 C106 44, 134 32, 154 46 C144 62, 128 70, 114 70 Z"
        stroke="#39C5BB"
      />
      <path d="M164 50 C172 28, 198 22, 206 38 C194 48, 178 52, 164 50 Z" />
    </svg>
  )
}

export const GuestbookWallClient = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [strokes, setStrokes] = useState<StrokePath[]>([])
  const activeStrokeRef = useRef<StrokePath | null>(null)
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex)
  const [strokeWidth, setStrokeWidth] = useState<number>(2.6)

  const [author, setAuthor] = useState('')
  const [note, setNote] = useState('')
  const [entries, setEntries] = useState<GuestbookEntry[]>(DEFAULT_ENTRIES)
  const [boardTab, setBoardTab] = useState<'sketch' | 'corkboard' | 'pond'>(
    'sketch',
  )

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEntries([...parsed, ...DEFAULT_ENTRIES])
        }
      }
    } catch {}
  }, [])

  const redrawCanvas = (allStrokes: StrokePath[]) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth || 560
    const h = canvas.clientHeight || 200
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    for (const s of allStrokes) {
      if (s.points.length === 0) continue
      ctx.strokeStyle = s.color
      ctx.lineWidth = s.width
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(s.points[0].x, s.points[0].y)
      for (let i = 1; i < s.points.length; i += 1) {
        const prev = s.points[i - 1]
        const curr = s.points[i]
        const midX = (prev.x + curr.x) / 2
        const midY = (prev.y + curr.y) / 2
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY)
      }
      ctx.stroke()
    }
  }

  useEffect(() => {
    redrawCanvas(strokes)
  }, [strokes])

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = getPoint(e)
    const newStroke: StrokePath = {
      color: inkColor,
      width: strokeWidth,
      points: [pt, { x: pt.x + 0.1, y: pt.y + 0.1 }],
    }
    activeStrokeRef.current = newStroke
    redrawCanvas([...strokes, newStroke])
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return
    const pt = getPoint(e)
    activeStrokeRef.current.points.push(pt)
    redrawCanvas([...strokes, activeStrokeRef.current])
  }

  const finishStroke = () => {
    if (!activeStrokeRef.current) return
    const finished = activeStrokeRef.current
    activeStrokeRef.current = null
    setStrokes((prev) => [...prev, finished])
  }

  const handleDownloadSketch = () => {
    const canvas = canvasRef.current
    if (!canvas || strokes.length === 0) return
    const link = document.createElement('a')
    link.download = `ayin-guestbook-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim() && strokes.length === 0) return
    const dataUrl =
      strokes.length > 0 && canvasRef.current
        ? canvasRef.current.toDataURL('image/png')
        : undefined
    const d = new Date()
    const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
    const created: GuestbookEntry = {
      id: `gb-${Date.now()}`,
      author: author.trim() || '路过的旅人',
      note: note.trim() || '留下一笔墨迹，到此一游。',
      date: dateStr,
      imageDataUrl: dataUrl,
      custom: true,
    }
    const nextCustom = [created, ...entries.filter((item) => item.custom)]
    setEntries([...nextCustom, ...DEFAULT_ENTRIES])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setStrokes([])
    setAuthor('')
    setNote('')
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>GUESTBOOK · 墨迹签名与便签软木板</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            留一笔手绘涂鸦与自由贴纸
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            比起冰冷的评论框，更喜欢一笔一划与纸质便签的温度。可以自由手绘落款，也可以切换到软木板贴上可随意拖拽的彩色便签贴纸。
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-zinc-200/85 bg-white/80 p-1 text-xs dark:border-zinc-800 dark:bg-zinc-900/80">
          <button
            type="button"
            onClick={() => setBoardTab('sketch')}
            className={clsx(
              'rounded-lg px-3.5 py-1.5 font-medium transition',
              boardTab === 'sketch'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100',
            )}
          >
            墨迹手绘板
          </button>
          <button
            type="button"
            onClick={() => setBoardTab('corkboard')}
            className={clsx(
              'rounded-lg px-3.5 py-1.5 font-medium transition',
              boardTab === 'corkboard'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100',
            )}
          >
            自由便签软木板
          </button>
          <button
            type="button"
            onClick={() => setBoardTab('pond')}
            className={clsx(
              'rounded-lg px-3.5 py-1.5 font-medium transition',
              boardTab === 'pond'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100',
            )}
          >
            水墨许愿池
          </button>
        </div>
      </header>

      {/* Lightweight Toggleable Danmaku Stream */}
      <DanmakuBar seedMessages={entries.map((e) => e.note)} />

      {boardTab === 'corkboard' ? (
        <CorkboardPanel />
      ) : boardTab === 'pond' ? (
        <ZenPondPanel />
      ) : (
        <>
          {/* Interactive Ink Sketchpad */}
          <SpotlightCard className="mb-10 p-5">
        <form onSubmit={handleSubmit}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
              <IconFeather className="size-4 text-accent" />
              <span>手绘签名画板</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Ink Color Swatches */}
              <div className="flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-2 py-1 dark:border-zinc-800 dark:bg-zinc-800/60">
                {INK_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setInkColor(c.hex)}
                    title={c.label}
                    aria-label={c.label}
                    className={clsx(
                      'size-4 rounded-full transition-transform',
                      inkColor === c.hex
                        ? 'scale-110 ring-2 ring-accent ring-offset-1 dark:ring-offset-zinc-900'
                        : 'opacity-70 hover:opacity-100',
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              {/* Stroke Weight */}
              <div className="flex items-center gap-1 rounded-lg border border-zinc-200/80 p-0.5 text-[11px] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setStrokeWidth(2)}
                  className={clsx(
                    'rounded-md px-2 py-0.5 transition',
                    strokeWidth <= 2.2
                      ? 'bg-accent/15 text-accent'
                      : 'text-zinc-400 hover:text-zinc-700',
                  )}
                >
                  细笔
                </button>
                <button
                  type="button"
                  onClick={() => setStrokeWidth(4.5)}
                  className={clsx(
                    'rounded-md px-2 py-0.5 transition',
                    strokeWidth > 2.2
                      ? 'bg-accent/15 text-accent'
                      : 'text-zinc-400 hover:text-zinc-700',
                  )}
                >
                  粗笔
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                disabled={strokes.length === 0}
                title="撤销一笔"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 px-2 py-1 text-[11px] text-zinc-500 transition hover:text-accent disabled:opacity-40 dark:border-zinc-800"
              >
                <IconUndo className="size-3.5" />
                <span>撤销</span>
              </button>
              <button
                type="button"
                onClick={() => setStrokes([])}
                disabled={strokes.length === 0}
                title="清空画板"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 px-2 py-1 text-[11px] text-zinc-500 transition hover:text-rose-500 disabled:opacity-40 dark:border-zinc-800"
              >
                <IconTrash className="size-3.5" />
                <span>清空</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSketch}
                disabled={strokes.length === 0}
                title="保存涂鸦 PNG"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 px-2 py-1 text-[11px] text-zinc-500 transition hover:text-accent disabled:opacity-40 dark:border-zinc-800"
              >
                <IconDownload className="size-3.5" />
                <span>保存</span>
              </button>
            </div>
          </div>

          {/* Dot-Grid Paper Canvas */}
          <div
            className="relative overflow-hidden rounded-xl border border-dashed border-zinc-300/90 bg-[#fffdf9] dark:border-zinc-700 dark:bg-zinc-950/60"
            style={{
              backgroundImage:
                'radial-gradient(rgba(161, 161, 170, 0.25) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              aria-label="手绘墨迹签名画板"
              className="h-[196px] w-full cursor-crosshair touch-none"
            />
            {strokes.length === 0 && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-zinc-400/75 select-none">
                在此自由涂鸦或签下你的名字...
              </span>
            )}
          </div>

          {/* Name & Note Inputs */}
          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={24}
              placeholder="你的昵称（可选）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-accent sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={120}
              placeholder="留下一句路过的心情或祝福..."
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-accent sm:col-span-7 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90 sm:col-span-2"
            >
              落款张贴
            </button>
          </div>
        </form>
      </SpotlightCard>

      {/* Wall of Polaroid Ink Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <SpotlightCard key={entry.id} className="p-4">
            <div className="mb-3 flex h-32 items-center justify-center overflow-hidden rounded-xl border border-zinc-100 bg-[#fffdf9] p-2 dark:border-zinc-800 dark:bg-zinc-950/60">
              {entry.imageDataUrl ? (
                <img
                  src={entry.imageDataUrl}
                  alt={`${entry.author} 的手绘签名`}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <SpecimenSketch kind={entry.svgKind || 'wave'} />
              )}
            </div>
            <p className="flex-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              {entry.note}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-200/80 pt-2.5 text-[11px] dark:border-zinc-800">
              <span className="font-medium text-zinc-800 dark:text-zinc-100">
                {entry.author}
              </span>
              <span className="font-mono text-[10px] text-zinc-400">
                {entry.date}
              </span>
            </div>
          </SpotlightCard>
        ))}
      </div>
        </>
      )}

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/letter" className="transition hover:text-accent">
          ← 岁月信箱
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
