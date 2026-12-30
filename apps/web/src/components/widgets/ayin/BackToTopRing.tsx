'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import { IconArrowUp } from './AyinIcons'

const RADIUS = 16
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Minimalist Back-to-Top SVG Circular Reading Progress Ring.
 * Only appears once scrolled past 320px; aligned cleanly above the left control chip
 * with zero overlap against the bottom-right desktop pet.
 */
export const BackToTopRing = () => {
  const [pct, setPct] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const docH =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio = docH > 0 ? Math.max(0, Math.min(1, y / docH)) : 0
      setPct(ratio)
      setVisible(y > 320)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const dashOffset = CIRCUMFERENCE * (1 - pct)

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title={`回到顶部 (${Math.round(pct * 100)}%)`}
      aria-label="回到顶部"
      className={clsx(
        'fixed bottom-[8.6rem] left-3 z-40 flex size-9 items-center justify-center rounded-full border border-zinc-200/80 bg-white/85 text-zinc-600 shadow-md backdrop-blur-md transition-all duration-300 hover:border-accent hover:text-accent md:bottom-[6.6rem] md:left-4 dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-300',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <svg
        viewBox="0 0 36 36"
        className="pointer-events-none absolute inset-0 size-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth="2"
        />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          stroke="var(--color-accent, #33a6b8)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <IconArrowUp className="size-3.5" />
    </button>
  )
}
