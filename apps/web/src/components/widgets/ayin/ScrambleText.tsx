'use client'

import { useRef, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·'

interface ScrambleTextProps {
  text: string
  className?: string
}

/**
 * Inspired by ibelick/motion-primitives TextScramble.
 * Decodes eyebrow text cleanly in ~260ms on hover with zero layout shift.
 */
export const ScrambleText = ({ text, className }: ScrambleTextProps) => {
  const [display, setDisplay] = useState(text)
  const timerRef = useRef<number | null>(null)

  const trigger = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    if (timerRef.current) window.clearInterval(timerRef.current)
    let frame = 0
    const totalFrames = 10
    timerRef.current = window.setInterval(() => {
      frame += 1
      const progress = frame / totalFrames
      const resolved = Math.floor(progress * text.length)
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '/' || idx < resolved) return ch
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        })
        .join('')
      setDisplay(next)
      if (frame >= totalFrames) {
        if (timerRef.current) window.clearInterval(timerRef.current)
        setDisplay(text)
      }
    }, 26)
  }

  return (
    <span onMouseEnter={trigger} className={className}>
      {display}
    </span>
  )
}
