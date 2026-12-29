'use client'

import clsx from 'clsx'
import type { MouseEvent, ReactNode } from 'react'
import { useRef } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
}

export const SpotlightCard = ({ children, className }: SpotlightCardProps) => {
  const cardRef = useRef<HTMLDivElement | null>(null)

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={clsx(
        'ayin-spotlight-card ayin-bento-card group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/80 shadow-[0_2px_20px_rgba(15,23,42,0.03)] backdrop-blur-md transition-colors duration-300 hover:border-zinc-300/90 dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:hover:border-zinc-700/90',
        className,
      )}
    >
      <div
        className="ayin-spotlight-glow pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden="true"
      />
      <div className="relative z-[1] flex size-full flex-col">{children}</div>
    </div>
  )
}
