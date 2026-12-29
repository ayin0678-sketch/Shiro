'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

type TimerMode = 'focus' | 'break' | 'breathe'
type BreathPhase = 'inhale' | 'hold' | 'exhale'

const DURATIONS: Record<'focus' | 'break', number> = {
  focus: 25 * 60,
  break: 5 * 60,
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(528, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.35)
    gain.gain.setValueAtTime(0.14, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1.1)
  } catch {}
}

export const FocusPomodoroWidget = () => {
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState<TimerMode>('focus')
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.focus)
  const [running, setRunning] = useState(false)
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale')

  useEffect(() => {
    const onToggle = () => setVisible((v) => !v)
    window.addEventListener('ayin:pomodoro-toggle', onToggle)
    return () => window.removeEventListener('ayin:pomodoro-toggle', onToggle)
  }, [])

  useEffect(() => {
    if (!running || mode === 'breathe') return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          playGentleChime()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running, mode])

  // 4-2-4 Mindful Breathing Rhythm Loop
  useEffect(() => {
    if (!visible || mode !== 'breathe') return
    let cancelled = false
    let t1 = 0
    let t2 = 0
    let t3 = 0

    const cycle = () => {
      if (cancelled) return
      setBreathPhase('inhale')
      t1 = window.setTimeout(() => {
        if (cancelled) return
        setBreathPhase('hold')
        t2 = window.setTimeout(() => {
          if (cancelled) return
          setBreathPhase('exhale')
          t3 = window.setTimeout(cycle, 4000)
        }, 2000)
      }, 4000)
    }
    cycle()
    return () => {
      cancelled = true
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [visible, mode])

  if (!visible) return null

  const total = mode === 'break' ? DURATIONS.break : DURATIONS.focus
  const pct = Math.max(0, Math.min(100, ((total - secondsLeft) / total) * 100))
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const switchMode = (next: TimerMode) => {
    setRunning(false)
    setMode(next)
    if (next !== 'breathe') setSecondsLeft(DURATIONS[next])
  }

  return (
    <div
      className="fixed top-20 right-4 z-40 w-[244px] rounded-2xl border border-zinc-200/85 bg-white/92 p-3.5 shadow-xl backdrop-blur-xl select-none dark:border-zinc-700/85 dark:bg-zinc-900/92"
      role="region"
      aria-label="极简番茄专注钟"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => switchMode('focus')}
            className={clsx(
              'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
              mode === 'focus'
                ? 'bg-accent/15 text-accent'
                : 'text-zinc-400 hover:text-zinc-600',
            )}
          >
            专注
          </button>
          <button
            type="button"
            onClick={() => switchMode('break')}
            className={clsx(
              'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
              mode === 'break'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-400 hover:text-zinc-600',
            )}
          >
            小憩
          </button>
          <button
            type="button"
            onClick={() => switchMode('breathe')}
            className={clsx(
              'rounded-md px-2 py-0.5 text-[11px] font-medium transition',
              mode === 'breathe'
                ? 'bg-accent/15 text-accent'
                : 'text-zinc-400 hover:text-zinc-600',
            )}
          >
            呼吸
          </button>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="关闭番茄钟"
          className="text-sm text-zinc-400 hover:text-zinc-600"
        >
          ×
        </button>
      </div>

      {mode === 'breathe' ? (
        <div className="flex flex-col items-center py-3">
          <div className="relative flex size-24 items-center justify-center">
            <span
              className="absolute inset-0 rounded-full bg-accent/18 transition-transform duration-[4000ms] ease-in-out"
              style={{
                transform:
                  breathPhase === 'inhale' || breathPhase === 'hold'
                    ? 'scale(1)'
                    : 'scale(0.55)',
              }}
            />
            <span className="relative text-xs font-medium text-accent">
              {breathPhase === 'inhale'
                ? '深吸气 · 4s'
                : breathPhase === 'hold'
                  ? '轻屏息 · 2s'
                  : '慢呼气 · 4s'}
            </span>
          </div>
          <p className="mt-2 text-[10.5px] text-zinc-400">
            跟随光环舒缓肩颈与视线
          </p>
        </div>
      ) : (
        <>
          <div className="my-2 text-center font-mono text-3xl font-semibold tracking-tight text-zinc-800 tabular-nums dark:text-zinc-100">
            {mm}:{ss}
          </div>

          <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(DURATIONS[mode])
                setRunning((r) => !r)
              }}
              className="rounded-lg bg-accent py-1.5 text-xs font-medium text-white transition hover:opacity-90"
            >
              {running ? '暂停' : '开始'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false)
                setSecondsLeft(DURATIONS[mode])
              }}
              className="rounded-lg border border-zinc-200 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              重置
            </button>
          </div>
        </>
      )}
    </div>
  )
}
