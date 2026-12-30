'use client'

import clsx from 'clsx'
import type { FormEvent, PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { IconSparkles, IconTrash } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

type NoteTone = 'paper' | 'teal' | 'sakura' | 'violet'

interface StickyNote {
  id: string
  author: string
  text: string
  stamp: string
  tone: NoteTone
  x: number
  y: number
  rot: number
  z: number
  custom?: boolean
}

const CORK_KEY = 'ayin-corkboard-notes-v1'
const STAMPS = ['到此一游', 'Bug -1', '咖啡续命', '二次元巡礼', '熬夜冠军'] as const

const TONE_CLASSES: Record<NoteTone, string> = {
  paper:
    'border-amber-200/90 bg-[#fffcf2]/95 text-zinc-800 dark:border-amber-500/30 dark:bg-zinc-900/95 dark:text-zinc-100',
  teal: 'border-teal-200/90 bg-teal-50/92 text-zinc-800 dark:border-teal-500/35 dark:bg-teal-950/75 dark:text-zinc-100',
  sakura:
    'border-pink-200/90 bg-pink-50/92 text-zinc-800 dark:border-pink-500/35 dark:bg-pink-950/70 dark:text-zinc-100',
  violet:
    'border-violet-200/90 bg-violet-50/92 text-zinc-800 dark:border-violet-500/35 dark:bg-violet-950/70 dark:text-zinc-100',
}

const DEFAULT_STICKIES: StickyNote[] = [
  {
    id: 'st-1',
    author: 'ayin',
    text: '拖动任意便签可以自由整理这块软木板位置 ✧',
    stamp: '到此一游',
    tone: 'teal',
    x: 28,
    y: 28,
    rot: -2,
    z: 1,
  },
  {
    id: 'st-2',
    author: '路过的旅人',
    text: '配着 24h 国际电台和飘雪粒子逛博客，太治愈了！',
    stamp: '二次元巡礼',
    tone: 'paper',
    x: 270,
    y: 54,
    rot: 1.8,
    z: 2,
  },
  {
    id: 'st-3',
    author: '深夜开发者',
    text: '愿所有构建一次通过，零报错上线。',
    stamp: 'Bug -1',
    tone: 'violet',
    x: 510,
    y: 34,
    rot: -1.4,
    z: 3,
  },
  {
    id: 'st-4',
    author: '冰美式爱好者',
    text: '来翻一翻画廊里的实体画册和立体书脊书架 ♪',
    stamp: '咖啡续命',
    tone: 'sakura',
    x: 150,
    y: 225,
    rot: 2.2,
    z: 4,
  },
]

export const CorkboardPanel = () => {
  const boardRef = useRef<HTMLDivElement | null>(null)
  const [notes, setNotes] = useState<StickyNote[]>(DEFAULT_STICKIES)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const dragRef = useRef<{
    id: string
    startX: number
    startY: number
    origX: number
    origY: number
  } | null>(null)

  const [author, setAuthor] = useState('')
  const [text, setText] = useState('')
  const [stamp, setStamp] = useState<string>(STAMPS[0])
  const [tone, setTone] = useState<NoteTone>('paper')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CORK_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) setNotes(parsed)
      }
    } catch {}
  }, [])

  const persist = (next: StickyNote[]) => {
    setNotes(next)
    try {
      localStorage.setItem(CORK_KEY, JSON.stringify(next))
    } catch {}
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const boardW = boardRef.current?.clientWidth || 720
    const maxZ = notes.reduce((acc, n) => Math.max(acc, n.z), 4)
    const created: StickyNote = {
      id: `st-${Date.now()}`,
      author: author.trim() || '匿名访客',
      text: text.trim(),
      stamp,
      tone,
      x: Math.round(32 + Math.random() * Math.max(60, boardW - 260)),
      y: Math.round(32 + Math.random() * 190),
      rot: Number(((Math.random() - 0.5) * 6).toFixed(1)),
      z: maxZ + 1,
      custom: true,
    }
    persist([...notes, created])
    setText('')
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>, note: StickyNote) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const maxZ = notes.reduce((acc, n) => Math.max(acc, n.z), 4)
    dragRef.current = {
      id: note.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: note.x,
      origY: note.y,
    }
    setDraggingId(note.id)
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, z: maxZ + 1 } : n)),
    )
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || !boardRef.current) return
    const rect = boardRef.current.getBoundingClientRect()
    const nx = Math.max(
      10,
      Math.min(rect.width - 216, drag.origX + (e.clientX - drag.startX)),
    )
    const ny = Math.max(
      10,
      Math.min(rect.height - 146, drag.origY + (e.clientY - drag.startY)),
    )
    setNotes((prev) =>
      prev.map((n) =>
        n.id === drag.id ? { ...n, x: Math.round(nx), y: Math.round(ny) } : n,
      ),
    )
  }

  const onPointerUp = () => {
    if (!dragRef.current) return
    dragRef.current = null
    setDraggingId(null)
    setNotes((prev) => {
      try {
        localStorage.setItem(CORK_KEY, JSON.stringify(prev))
      } catch {}
      return prev
    })
  }

  return (
    <div className="space-y-5">
      {/* Add Sticky Note Form */}
      <SpotlightCard className="p-4">
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
              <IconSparkles className="size-3.5 text-accent" />
              <span>贴一张可自由拖拽的便签贴纸</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'paper', label: '暖纸' },
                  { id: 'teal', label: '初音青' },
                  { id: 'sakura', label: '樱粉' },
                  { id: 'violet', label: '暮紫' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={clsx(
                    'rounded-full border px-2 py-0.5 text-[10.5px] transition',
                    tone === t.id
                      ? 'border-accent bg-accent/12 font-medium text-accent'
                      : 'border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={18}
              placeholder="署名（可选）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <select
              value={stamp}
              onChange={(e) => setStamp(e.target.value)}
              aria-label="选择印章贴纸"
              className="rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-accent sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
            >
              {STAMPS.map((s) => (
                <option key={s} value={s}>
                  印章 · {s}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={80}
              placeholder="写下你的便签内容，贴上后可任意拖拽摆放..."
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-6 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm hover:opacity-90 sm:col-span-2"
            >
              贴上软木板
            </button>
          </div>
        </form>
      </SpotlightCard>

      {/* Interactive Free-Drag Corkboard Surface */}
      <div
        ref={boardRef}
        style={{
          backgroundImage:
            'radial-gradient(rgba(161, 161, 170, 0.28) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
        className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-zinc-200/90 bg-[#fbf8f1] shadow-inner select-none dark:border-zinc-800 dark:bg-zinc-950/75"
      >
        <span className="pointer-events-none absolute right-4 bottom-3 font-mono text-[10px] tracking-widest text-zinc-400/70 uppercase">
          INTERACTIVE CORKBOARD · DRAG NOTES FREELY
        </span>

        {notes.map((n) => (
          <div
            key={n.id}
            onPointerDown={(e) => onPointerDown(e, n)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{
              left: `${n.x}px`,
              top: `${n.y}px`,
              zIndex: n.z,
              transform: `rotate(${draggingId === n.id ? 0 : n.rot}deg) scale(${draggingId === n.id ? 1.04 : 1})`,
            }}
            className={clsx(
              'absolute flex w-[206px] cursor-grab flex-col justify-between rounded-xl border p-3.5 shadow-md backdrop-blur-md transition-shadow active:cursor-grabbing',
              draggingId === n.id && 'shadow-2xl ring-2 ring-accent/50',
              TONE_CLASSES[n.tone],
            )}
          >
            {/* Top Pin Dot & Stamp Badge */}
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-accent">
                {n.stamp}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-zinc-400/60 shadow-inner" />
                {n.custom && (
                  <button
                    type="button"
                    onClick={() => persist(notes.filter((item) => item.id !== n.id))}
                    aria-label="撕下便签"
                    className="text-zinc-400 hover:text-rose-500"
                  >
                    <IconTrash className="size-3" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs leading-relaxed">{n.text}</p>

            <div className="mt-3 border-t border-dashed border-black/10 pt-1.5 text-right font-mono text-[10px] opacity-65 dark:border-white/10">
              — {n.author}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
