'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { IconSparkles, IconTrash } from './AyinIcons'

const WHEEL_KEY = 'ayin-decision-wheel-v1'

const PRESETS: { id: string; label: string; items: string[] }[] = [
  {
    id: 'eat',
    label: '今天吃什么',
    items: ['日式拉面', '寿喜烧', '轻食沙拉', '麻辣烫', '咖喱蛋包饭', '手冲咖啡配可颂'],
  },
  {
    id: 'weekend',
    label: '周末怎么放松',
    items: ['补两集新番', '出门扫街拍照', '写点新玩具代码', '逛书店喝茶', '睡到自然醒', '去公园散步'],
  },
  {
    id: 'write',
    label: '下篇写什么',
    items: ['零成本折腾笔记', '近期番剧影评', '生活碎片手记', '前端微交互拆解', '年度好物清单', '摄影光影记录'],
  },
]

const SLICE_FILLS = [
  'rgba(51, 166, 184, 0.22)',
  'rgba(139, 92, 246, 0.18)',
  'rgba(244, 114, 182, 0.18)',
  'rgba(245, 158, 11, 0.18)',
  'rgba(16, 185, 129, 0.18)',
  'rgba(56, 189, 248, 0.2)',
]

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1'
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`
}

export const DecisionWheelTool = () => {
  const [items, setItems] = useState<string[]>(PRESETS[0].items)
  const [newItem, setNewItem] = useState('')
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WHEEL_KEY) || 'null')
      if (Array.isArray(saved) && saved.length >= 2) setItems(saved)
    } catch {}
  }, [])

  const persist = (next: string[]) => {
    setItems(next)
    try {
      localStorage.setItem(WHEEL_KEY, JSON.stringify(next))
    } catch {}
  }

  const playTick = () => {
    try {
      if (!audioCtxRef.current) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        if (Ctor) audioCtxRef.current = new Ctor()
      }
      const ctx = audioCtxRef.current
      if (!ctx) return
      if (ctx.state === 'suspended') void ctx.resume()
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(860 + Math.random() * 140, now)
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.03)
      gain.gain.setValueAtTime(0.11, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.04)
    } catch {}
  }

  const spin = () => {
    if (spinning || items.length < 2) return
    setSpinning(true)
    setWinner(null)

    const sliceAngle = 360 / items.length
    const chosenIdx = Math.floor(Math.random() * items.length)
    // Align chosen slice center under the top pointer (0 deg)
    const targetMod = (360 - (chosenIdx * sliceAngle + sliceAngle / 2)) % 360
    const currentMod = ((rotation % 360) + 360) % 360
    const delta = (targetMod - currentMod + 360) % 360
    const extraSpins = (5 + Math.floor(Math.random() * 2)) * 360
    const nextRot = rotation + extraSpins + delta

    setRotation(nextRot)

    // Decelerating tactile pointer clicks matching the 4.1s spin curve
    const tickTimes = [
      120, 230, 350, 480, 620, 780, 960, 1170, 1410, 1690, 2020, 2400, 2850,
      3380,
    ]
    tickTimes.forEach((ms) => window.setTimeout(playTick, ms))

    window.setTimeout(() => {
      setSpinning(false)
      setWinner(items[chosenIdx])
      window.dispatchEvent(
        new CustomEvent('ayin:toast', {
          detail: `转盘决定：${items[chosenIdx]} ✧`,
        }),
      )
    }, 4150)
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const clean = newItem.trim()
    if (!clean || items.length >= 10) return
    persist([...items, clean])
    setNewItem('')
  }

  const sliceDeg = 360 / Math.max(1, items.length)

  return (
    <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
      {/* Left: SVG Wheel */}
      <div className="flex flex-col items-center md:col-span-6">
        <div className="relative flex items-center justify-center">
          {/* Top Pointer Pin */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
          >
            <svg viewBox="0 0 24 24" className="size-6 text-accent drop-shadow">
              <path d="M12 21L4 5h16L12 21z" fill="currentColor" />
            </svg>
          </div>

          <svg
            viewBox="0 0 280 280"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? 'transform 4.1s cubic-bezier(0.14, 0.85, 0.2, 1)'
                : 'none',
            }}
            className="size-[268px] rounded-full border border-zinc-200/90 bg-white shadow-xl sm:size-[284px] dark:border-zinc-700 dark:bg-zinc-900"
          >
            {items.map((label, idx) => {
              const start = idx * sliceDeg
              const end = start + sliceDeg
              const mid = start + sliceDeg / 2
              const textPos = polarToCartesian(140, 140, 88, mid)
              return (
                <g key={`${label}-${idx}`}>
                  <path
                    d={describeArc(140, 140, 134, start, end)}
                    fill={SLICE_FILLS[idx % SLICE_FILLS.length]}
                    stroke="rgba(161, 161, 170, 0.35)"
                    strokeWidth="1"
                  />
                  <text
                    x={textPos.x}
                    y={textPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${mid}, ${textPos.x}, ${textPos.y})`}
                    className="fill-zinc-700 text-[10.5px] font-medium dark:fill-zinc-200"
                  >
                    {label.length > 6 ? `${label.slice(0, 6)}…` : label}
                  </text>
                </g>
              )
            })}
            <circle
              cx="140"
              cy="140"
              r="22"
              className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700"
              strokeWidth="2"
            />
          </svg>

          {/* Center Spin Button */}
          <button
            type="button"
            disabled={spinning || items.length < 2}
            onClick={spin}
            aria-label="开始旋转决策转盘"
            className="absolute z-10 flex size-12 items-center justify-center rounded-full bg-accent text-xs font-bold text-white shadow-lg transition hover:scale-105 disabled:opacity-60"
          >
            {spinning ? '...' : 'GO'}
          </button>
        </div>

        {winner && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-semibold text-accent">
            <IconSparkles className="size-3.5" />
            <span>结果：{winner}</span>
          </div>
        )}
      </div>

      {/* Right: Presets & Editable Options */}
      <div className="space-y-4 md:col-span-6">
        <div>
          <div className="mb-2 text-xs font-medium text-zinc-500">
            快捷预设场景
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setWinner(null)
                  persist(p.items)
                }}
                className="rounded-full border border-zinc-200/85 bg-zinc-50 px-3 py-1 text-xs text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            maxLength={14}
            placeholder="添加新选项（最多 10 项）..."
            className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            type="submit"
            disabled={items.length >= 10}
            className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-45"
          >
            + 添加
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className={clsx(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs',
                winner === item
                  ? 'border-accent bg-accent/12 font-medium text-accent'
                  : 'border-zinc-200/80 bg-white/80 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
              )}
            >
              <span>{item}</span>
              {items.length > 2 && (
                <button
                  type="button"
                  onClick={() => persist(items.filter((_, i) => i !== idx))}
                  aria-label={`移除 ${item}`}
                  className="text-zinc-400 hover:text-rose-500"
                >
                  <IconTrash className="size-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
