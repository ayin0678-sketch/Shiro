'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import {
  IconCloudSun,
  IconMoon,
  IconMusic,
  IconSkipNext,
  IconSun,
} from './AyinIcons'

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

/**
 * Inspired by Apple StandBy Mode & Fliqlo minimalist desk flip clocks.
 * Press `F` (when not typing) or trigger `ayin:standby-toggle` for a studio-grade
 * OLED Dark / Paper Light fullscreen desk clock with live weather & music control.
 */
export const StandbyClockWidget = () => {
  const [open, setOpen] = useState(false)
  const [oledDark, setOledDark] = useState(true)
  const [now, setNow] = useState<Date | null>(null)
  const [temp, setTemp] = useState<number | null>(null)
  const [quote, setQuote] = useState('把喜欢的事情，一点一点做成生活。')

  useEffect(() => {
    const onToggle = () => setOpen((v) => !v)
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (
        !isInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'f'
      ) {
        e.preventDefault()
        setOpen((v) => !v)
        return
      }
      if (open && e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {})
        }
      }
    }
    window.addEventListener('ayin:standby-toggle', onToggle)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:standby-toggle', onToggle)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    setNow(new Date())
    const timer = window.setInterval(() => setNow(new Date()), 1000)

    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&current=temperature_2m&timezone=Asia%2FShanghai',
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.current?.temperature_2m !== undefined) {
          setTemp(Math.round(Number(d.current.temperature_2m)))
        }
      })
      .catch(() => {})

    fetch('https://v1.hitokoto.cn/?c=a&c=b&encode=json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.hitokoto) {
          setQuote(`${d.hitokoto}${d.from ? ` ——《${d.from}》` : ''}`)
        }
      })
      .catch(() => {})

    return () => window.clearInterval(timer)
  }, [open])

  if (!open) return null

  const hh = now ? String(now.getHours()).padStart(2, '0') : '--'
  const mm = now ? String(now.getMinutes()).padStart(2, '0') : '--'
  const ss = now ? String(now.getSeconds()).padStart(2, '0') : '--'
  const dateLabel = now
    ? `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${WEEKDAYS[now.getDay()]}`
    : ''

  const toggleBrowserFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {})
    } else {
      void document.exitFullscreen().catch(() => {})
    }
  }

  const closeStandby = () => {
    setOpen(false)
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {})
    }
  }

  return (
    <div
      className={clsx(
        'fixed inset-0 z-[95] flex flex-col justify-between p-6 transition-colors duration-500 select-none sm:p-10',
        oledDark ? 'bg-[#050608] text-zinc-100' : 'bg-[#faf7f2] text-zinc-900',
      )}
      role="dialog"
      aria-modal="true"
      aria-label="极简翻页时钟屏保"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between opacity-75 transition hover:opacity-100">
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 animate-pulse rounded-full bg-accent" />
            <span>STANDBY · AYIN</span>
          </span>
          {temp !== null && (
            <span className="inline-flex items-center gap-1 opacity-75">
              <IconCloudSun className="size-3.5 text-accent" />
              <span>{temp}°C</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('ayin:music-toggle'))
            }
            title="播放 / 暂停音乐"
            className="flex size-8 items-center justify-center rounded-full border border-current/15 transition hover:border-accent hover:text-accent"
          >
            <IconMusic className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('ayin:music-next'))
            }
            title="切换下一首"
            className="flex size-8 items-center justify-center rounded-full border border-current/15 transition hover:border-accent hover:text-accent"
          >
            <IconSkipNext className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setOledDark((v) => !v)}
            title="切换 OLED 暗夜 / 暖纸浅色"
            className="flex size-8 items-center justify-center rounded-full border border-current/15 transition hover:border-accent hover:text-accent"
          >
            {oledDark ? (
              <IconSun className="size-3.5" />
            ) : (
              <IconMoon className="size-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="rounded-full border border-current/15 px-3 py-1 font-mono text-[11px] transition hover:border-accent hover:text-accent"
          >
            全屏
          </button>
          <button
            type="button"
            onClick={closeStandby}
            className="rounded-full border border-current/15 px-3 py-1 font-mono text-[11px] transition hover:border-accent hover:text-accent"
          >
            退出 (ESC)
          </button>
        </div>
      </div>

      {/* Centerpiece Flip Clock */}
      <div className="my-auto flex flex-col items-center">
        <div className="flex items-end gap-3 sm:gap-5">
          {[hh, mm].map((unit, idx) => (
            <div key={idx} className="flex items-center gap-3 sm:gap-5">
              <div
                className={clsx(
                  'relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl border shadow-2xl sm:h-48 sm:w-48',
                  oledDark
                    ? 'border-zinc-800/90 bg-zinc-900/90'
                    : 'border-zinc-200 bg-white',
                )}
              >
                <span className="font-mono text-7xl font-bold tracking-tighter tabular-nums sm:text-[7.5rem]">
                  {unit}
                </span>
                {/* Physical Split-Flap Center Hinge */}
                <span
                  aria-hidden="true"
                  className={clsx(
                    'pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2',
                    oledDark ? 'bg-black/75' : 'bg-zinc-200/90',
                  )}
                />
              </div>
              {idx === 0 && (
                <span className="font-mono text-5xl font-light text-accent opacity-80 sm:text-7xl">
                  :
                </span>
              )}
            </div>
          ))}

          {/* Seconds Sub-Tile */}
          <div
            className={clsx(
              'mb-1 hidden h-16 w-16 flex-col items-center justify-center rounded-2xl border sm:flex',
              oledDark
                ? 'border-zinc-800 bg-zinc-900/80 text-zinc-400'
                : 'border-zinc-200 bg-white text-zinc-500',
            )}
          >
            <span className="font-mono text-2xl font-semibold text-accent tabular-nums">
              {ss}
            </span>
            <span className="font-mono text-[9px] tracking-widest uppercase opacity-60">
              SEC
            </span>
          </div>
        </div>

        <div className="mt-7 font-mono text-xs tracking-[0.2em] opacity-60 sm:text-sm">
          {dateLabel}
        </div>
        <p className="mt-4 max-w-lg text-center font-serif text-xs leading-relaxed opacity-65 sm:text-sm">
          “{quote}”
        </p>
      </div>

      {/* Footer Hint */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-widest uppercase opacity-40">
        <span>AYIN123.ONLINE · DIGITAL GARDEN</span>
        <span>PRESS F OR ESC TO RETURN</span>
      </div>
    </div>
  )
}
