'use client'

import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState } from 'react'

import { IconMusic, IconSparkles } from './AyinIcons'

const MUYU_KEY = 'ayin-muyu-count-v1'
const MERIT_WORDS = [
  'Bug -1',
  '功德 +1',
  '需求退散',
  '欧气 +1',
  '灵感 +1',
  '构建秒过',
]

interface FloatWord {
  id: number
  text: string
  offsetX: number
}

interface PianoKey {
  note: string
  label: string
  keyHint: string
  freq: number
  black?: boolean
  whiteIdx?: number
}

const PIANO_KEYS: PianoKey[] = [
  { note: 'C5', label: '1', keyHint: 'A', freq: 523.25 },
  { note: 'C#5', label: '1#', keyHint: 'W', freq: 554.37, black: true, whiteIdx: 0 },
  { note: 'D5', label: '2', keyHint: 'S', freq: 587.33 },
  { note: 'D#5', label: '2#', keyHint: 'E', freq: 622.25, black: true, whiteIdx: 1 },
  { note: 'E5', label: '3', keyHint: 'D', freq: 659.25 },
  { note: 'F5', label: '4', keyHint: 'F', freq: 698.46 },
  { note: 'F#5', label: '4#', keyHint: 'T', freq: 739.99, black: true, whiteIdx: 3 },
  { note: 'G5', label: '5', keyHint: 'G', freq: 783.99 },
  { note: 'G#5', label: '5#', keyHint: 'Y', freq: 830.61, black: true, whiteIdx: 4 },
  { note: 'A5', label: '6', keyHint: 'H', freq: 880.0 },
  { note: 'A#5', label: '6#', keyHint: 'U', freq: 932.33, black: true, whiteIdx: 5 },
  { note: 'B5', label: '7', keyHint: 'J', freq: 987.77 },
  { note: 'C6', label: 'i', keyHint: 'K', freq: 1046.5 },
]

const DEMO_MELODY = [
  'C5', 'G5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5',
]

export const RelaxToysPanel = () => {
  const audioCtxRef = useRef<AudioContext | null>(null)
  const [merit, setMerit] = useState(0)
  const [knocking, setKnocking] = useState(false)
  const [autoKnock, setAutoKnock] = useState(false)
  const [floats, setFloats] = useState<FloatWord[]>([])
  const [activeNote, setActiveNote] = useState<string | null>(null)
  const [playingDemo, setPlayingDemo] = useState(false)

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(MUYU_KEY) || 0)
      if (Number.isFinite(saved) && saved >= 0) setMerit(saved)
    } catch {}
  }, [])

  const getCtx = () => {
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      if (Ctor) audioCtxRef.current = new Ctor()
    }
    if (audioCtxRef.current?.state === 'suspended') {
      void audioCtxRef.current.resume()
    }
    return audioCtxRef.current
  }

  const playMuyuSound = useCallback(() => {
    try {
      const ctx = getCtx()
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(340, now)
      osc.frequency.exponentialRampToValueAtTime(148, now + 0.09)
      gain.gain.setValueAtTime(0.28, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.17)
    } catch {}
  }, [])

  const knockMuyu = useCallback(() => {
    playMuyuSound()
    setKnocking(true)
    window.setTimeout(() => setKnocking(false), 120)

    setMerit((prev) => {
      const next = prev + 1
      try {
        localStorage.setItem(MUYU_KEY, String(next))
      } catch {}
      return next
    })

    const id = Date.now() + Math.random()
    const word = MERIT_WORDS[Math.floor(Math.random() * MERIT_WORDS.length)]
    const offsetX = Math.round((Math.random() - 0.5) * 64)
    setFloats((prev) => [...prev.slice(-6), { id, text: word, offsetX }])
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id))
    }, 950)
  }, [playMuyuSound])

  useEffect(() => {
    if (!autoKnock) return
    const timer = window.setInterval(knockMuyu, 850)
    return () => window.clearInterval(timer)
  }, [autoKnock, knockMuyu])

  const playMusicBoxNote = useCallback((keyItem: PianoKey) => {
    setActiveNote(keyItem.note)
    window.setTimeout(() => {
      setActiveNote((prev) => (prev === keyItem.note ? null : prev))
    }, 180)
    try {
      const ctx = getCtx()
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const overtone = ctx.createOscillator()
      const gain = ctx.createGain()
      const overGain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(keyItem.freq, now)
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(keyItem.freq * 2, now)

      gain.gain.setValueAtTime(0.22, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9)
      overGain.gain.setValueAtTime(0.06, now)
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)

      osc.connect(gain)
      overtone.connect(overGain)
      gain.connect(ctx.destination)
      overGain.connect(ctx.destination)
      osc.start(now)
      overtone.start(now)
      osc.stop(now + 0.92)
      overtone.stop(now + 0.38)
    } catch {}
  }, [])

  // Keyboard playability for the 13-key music box
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const found = PIANO_KEYS.find(
        (k) => k.keyHint.toLowerCase() === e.key.toLowerCase(),
      )
      if (found) {
        e.preventDefault()
        playMusicBoxNote(found)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [playMusicBoxNote])

  const playDemoMelody = () => {
    if (playingDemo) return
    setPlayingDemo(true)
    DEMO_MELODY.forEach((noteName, i) => {
      window.setTimeout(() => {
        const found = PIANO_KEYS.find((k) => k.note === noteName)
        if (found) playMusicBoxNote(found)
        if (i === DEMO_MELODY.length - 1) {
          window.setTimeout(() => setPlayingDemo(false), 450)
        }
      }, i * 320)
    })
  }

  const whiteKeys = PIANO_KEYS.filter((k) => !k.black)
  const blackKeys = PIANO_KEYS.filter((k) => k.black)

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left: Minimalist Cyber Wooden Fish (赛博木鱼) */}
      <div className="flex flex-col items-center justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconSparkles className="size-4 text-accent" />
            <span>极简赛博木鱼</span>
          </div>
          <span className="rounded-md bg-accent/12 px-2 py-0.5 font-mono text-xs font-semibold text-accent tabular-nums">
            累计 {merit}
          </span>
        </div>

        <div className="relative my-6 flex h-40 w-full items-center justify-center">
          {/* Rising Floating Merit Words */}
          {floats.map((f) => (
            <span
              key={f.id}
              style={{ transform: `translateX(${f.offsetX}px)` }}
              className="pointer-events-none absolute top-2 animate-[bounce_0.9s_ease-out] font-mono text-xs font-semibold text-accent"
            >
              {f.text}
            </span>
          ))}

          <button
            type="button"
            onClick={knockMuyu}
            aria-label="敲击赛博木鱼"
            className={clsx(
              'group relative flex size-28 items-center justify-center rounded-full border border-zinc-200/90 bg-white shadow-lg transition-transform duration-100 hover:border-accent/60 dark:border-zinc-700 dark:bg-zinc-900',
              knocking && 'scale-92 border-accent',
            )}
          >
            {/* Monochrome Vector Wooden Fish + Mallet */}
            <svg
              viewBox="0 0 64 64"
              className="size-16 text-zinc-700 transition group-hover:text-accent dark:text-zinc-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 36c0-11 9-20 21-20 11 0 19 8 19 18 0 9-8 16-20 16-12 0-20-6-20-14Z" />
              <path d="M36 34h16" />
              <circle cx="34" cy="34" r="3" fill="currentColor" />
              <path
                d="M14 14l14 10"
                className={clsx(
                  'origin-[14px_14px] transition-transform duration-100',
                  knocking ? 'rotate-12' : '-rotate-12',
                )}
              />
              <circle
                cx="28"
                cy="24"
                r="3.2"
                fill="currentColor"
                className={clsx(
                  'origin-[14px_14px] transition-transform duration-100',
                  knocking ? 'rotate-12' : '-rotate-12',
                )}
              />
            </svg>
          </button>
        </div>

        <div className="flex w-full items-center justify-between gap-2 text-xs">
          <span className="text-zinc-400">点击木鱼清脆解压</span>
          <button
            type="button"
            onClick={() => setAutoKnock((v) => !v)}
            className={clsx(
              'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition',
              autoKnock
                ? 'border-accent bg-accent text-white'
                : 'border-zinc-200 text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300',
            )}
          >
            {autoKnock ? '停止自动敲击' : '自动敲击'}
          </button>
        </div>
      </div>

      {/* Right: Playable 13-Key Crystal Music Box (八音盒小键盘) */}
      <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-6 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconMusic className="size-4 text-accent" />
            <span>13 键晶莹八音盒</span>
          </div>
          <button
            type="button"
            disabled={playingDemo}
            onClick={playDemoMelody}
            className="rounded-lg bg-accent px-3 py-1 text-[11px] font-medium text-white transition hover:opacity-90 disabled:opacity-55"
          >
            {playingDemo ? '演奏中 ♪' : '试听《星光小夜曲》'}
          </button>
        </div>

        {/* Keyboard Piano Bed */}
        <div className="relative mx-auto my-6 h-44 w-full max-w-md select-none">
          <div className="grid h-full grid-cols-8 gap-1">
            {whiteKeys.map((k) => {
              const active = activeNote === k.note
              return (
                <button
                  key={k.note}
                  type="button"
                  onPointerDown={() => playMusicBoxNote(k)}
                  className={clsx(
                    'flex h-full flex-col items-center justify-end rounded-b-xl border pb-2.5 transition-all duration-75',
                    active
                      ? 'translate-y-0.5 border-accent bg-accent/18 text-accent shadow-inner'
                      : 'border-zinc-300/90 bg-white text-zinc-500 shadow-sm hover:border-accent/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
                  )}
                >
                  <span className="text-xs font-semibold">{k.label}</span>
                  <span className="mt-0.5 font-mono text-[9.5px] opacity-60">
                    {k.keyHint}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Black Sharp Keys */}
          {blackKeys.map((k) => {
            const active = activeNote === k.note
            const leftPct = ((k.whiteIdx || 0) + 0.68) * (100 / 8)
            return (
              <button
                key={k.note}
                type="button"
                onPointerDown={() => playMusicBoxNote(k)}
                style={{ left: `${leftPct}%`, width: `${100 / 12.5}%` }}
                className={clsx(
                  'absolute top-0 z-10 flex h-[58%] flex-col items-center justify-end rounded-b-lg border pb-2 font-mono text-[9px] transition-all duration-75',
                  active
                    ? 'translate-y-0.5 border-accent bg-accent text-white'
                    : 'border-zinc-900 bg-zinc-800 text-zinc-400 shadow-md hover:bg-zinc-700',
                )}
              >
                {k.keyHint}
              </button>
            )
          })}
        </div>

        <p className="text-center font-mono text-[10.5px] text-zinc-400">
          支持鼠标点按或键盘 A S D F G H J K（黑键 W E T Y U）直接弹奏 · 纯 Web Audio 合成
        </p>
      </div>
    </div>
  )
}
