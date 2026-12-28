'use client'

import { useEffect, useRef } from 'react'

export const ReadingProgressBar = () => {
  const barRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      const el = barRef.current
      if (!el) return
      const doc = document.documentElement
      const scrollTop = window.scrollY || doc.scrollTop || 0
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.max(0, Math.min(1, scrollTop / maxScroll))
      el.style.transform = `scaleX(${progress})`
      el.style.opacity = scrollTop > 16 ? '1' : '0'
    }

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px]"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)', opacity: 0 }}
        className="size-full origin-left bg-gradient-to-r from-accent/70 via-accent to-teal-300 shadow-[0_0_10px_rgba(57,197,187,0.65)] transition-opacity duration-200"
      />
    </div>
  )
}
