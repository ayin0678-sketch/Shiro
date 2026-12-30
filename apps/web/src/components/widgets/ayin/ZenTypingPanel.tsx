'use client'

import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

import { IconRefresh, IconSparkles, IconVolume } from './AyinIcons'

const BEST_WPM_KEY = 'ayin-typing-best-wpm-v1'

const PASSAGES: Record<'quote' | 'code', string[]> = {
  quote: [
    'Simplicity is the ultimate sophistication, and a quiet digital garden grows one thoughtful note at a time.',
    'Beyond the twilight horizon, every tiny starlight carries a letter we wrote to our future selves.',
    'Good interfaces feel like calm physical tools: responsive, honest, and gentle under your fingertips.',
  ],
  code: [
    'const garden = await fetch("https://api.ayin123.online/api/v2/ping").then((r) => r.json());',
    'export function clamp(val: number, min: number, max: number) { return Math.max(min, Math.min(max, val)); }',
    'document.startViewTransition?.(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"));',
  ],
}

export const ZenTypingPanel = () => {
  const [mode, setMode] = useState<'quote' | 'code'>('quote')
  const [idx, setIdx] = useState(0)
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finishedWpm, setFinishedWpm] = useState<number | null>(null)
  const [bestWpm, setBestWpm] = useState(0)
  const [soundOn, setSoundOn] = useState(true)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  const target = PASSAGES[mode][idx % PASSAGES[mode].length]

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_WPM_KEY) || 0)
      if (Number.isFinite(saved)) setBestWpm(saved)
    } catch {}
  }, [])

  const playKeyClick = () => {
    if (!soundOn) return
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
      osc.frequency.setValueAtTime(620 + Math.random() * 140, now)
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.025)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.032)
    } catch {}
  }

  const reset = (nextMode = mode, nextIdx = idx) => {
    setMode(nextMode)
    setIdx(nextIdx)
    setTyped('')
    setStartedAt(null)
    setFinishedWpm(null)
    window.setTimeout(() => inputRef.current?.focus(), 20)
  }

  const handleChange = (val: string) => {
    if (finishedWpm !== null) return
    if (val.length > typed.length) playKeyClick()
    const now = Date.now()
    const start = startedAt ?? now
    if (!startedAt && val.length > 0) setStartedAt(now)
    setTyped(val)

    if (val.length >= target.length) {
      const mins = Math.max(0.02, (now - start) / 60000)
      const wpm = Math.round(target.length / 5 / mins)
      setFinishedWpm(wpm)
      if (wpm > bestWpm) {
        setBestWpm(wpm)
        try {
          localStorage.setItem(BEST_WPM_KEY, String(wpm))
        } catch {}
      }
    }
  }

  let correctChars = 0
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === target[i]) correctChars += 1
  }
  const accuracy =
    typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100
  const liveWpm =
    finishedWpm ??
    (startedAt && typed.length > 3
      ? Math.round(
          typed.length / 5 / Math.max(0.02, (Date.now() - startedAt) / 60000),
        )
      : 0)

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'quote', label: '诗意短句' },
              { id: 'code', label: '代码片段' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => reset(m.id, 0)}
              className={clsx(
                'rounded-full border px-3 py-1 text-xs font-medium transition',
                mode === m.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-zinc-200 text-zinc-500 hover:border-accent dark:border-zinc-700 dark:text-zinc-400',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            WPM <strong className="text-accent">{liveWpm}</strong>
          </span>
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            ACC <strong>{accuracy}%</strong>
          </span>
          <span className="hidden rounded-lg border border-zinc-200/80 px-2.5 py-1 sm:inline dark:border-zinc-800">
            BEST <strong>{bestWpm}</strong>
          </span>
          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            title="开关机械键盘键声"
            className={clsx(
              'rounded-lg border p-1.5 transition',
              soundOn
                ? 'border-accent/50 bg-accent/10 text-accent'
                : 'border-zinc-200 text-zinc-400 dark:border-zinc-700',
            )}
          >
            <IconVolume className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Passage Box */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="cursor-text rounded-2xl border border-zinc-200/85 bg-zinc-50/75 p-6 font-mono text-base leading-8 tracking-wide dark:border-zinc-800 dark:bg-zinc-950/60"
      >
        {[...target].map((ch, i) => {
          const entered = typed[i]
          const isCur = i === typed.length && finishedWpm === null
          return (
            <span
              key={i}
              className={clsx(
                isCur && 'border-b-2 border-accent bg-accent/15',
                entered === undefined
                  ? 'text-zinc-400 dark:text-zinc-500'
                  : entered === ch
                    ? 'text-zinc-900 dark:text-zinc-100'
                    : 'rounded bg-rose-500/20 text-rose-600 dark:text-rose-400',
              )}
            >
              {ch}
            </span>
          )
        })}
      </div>

      <input
        ref={inputRef}
        type="text"
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="点击此处直接开始盲打，实时测速..."
        spellCheck={false}
        autoComplete="off"
        className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 font-mono text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        {finishedWpm !== null ? (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/12 px-3.5 py-1 text-xs font-medium text-accent">
            <IconSparkles className="size-3.5" />
            <span>
              完成！键速 {finishedWpm} WPM · 准确率 {accuracy}%
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-zinc-400">
            Monkeytype 极简手感 · 敲完自动统计 WPM 并记录最高分
          </span>
        )}

        <button
          type="button"
          onClick={() => reset(mode, idx + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
        >
          <IconRefresh className="size-3.5" />
          <span>换一句 / 重来</span>
        </button>
      </div>
    </div>
  )
}
