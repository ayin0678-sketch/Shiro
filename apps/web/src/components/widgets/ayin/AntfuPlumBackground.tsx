'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Inspired by antfu.me's generative ink-plum canvas.
 * Only renders when site style is set to 'ink' (水墨枝桠), growing ultra-delicate
 * 1px monochrome branches quietly along the viewport edges with zero pointer interference.
 */
export const AntfuPlumBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const syncStyle = () => {
      setEnabled(document.documentElement.getAttribute('data-ayin-style') === 'ink')
    }
    syncStyle()
    const observer = new MutationObserver(syncStyle)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ayin-style'],
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (reduced) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      document.documentElement.classList.contains('dark')
    ctx.strokeStyle = isDark
      ? 'rgba(200, 212, 224, 0.14)'
      : 'rgba(100, 116, 139, 0.16)'
    ctx.lineWidth = 1

    const r15 = Math.PI / 12
    const MIN_BRANCH = 28
    const LEN = 6
    let steps: (() => void)[] = []
    let prevSteps: (() => void)[] = []
    let stopped = false

    const step = (x: number, y: number, rad: number, counter = { v: 0 }) => {
      const length = Math.random() * LEN
      counter.v += 1
      const nx = x + length * Math.cos(rad)
      const ny = y + length * Math.sin(rad)

      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(nx, ny)
      ctx.stroke()

      if (nx < -60 || nx > w + 60 || ny < -60 || ny > h + 60) return
      if (counter.v > 180) return

      const rate = counter.v <= MIN_BRANCH ? 0.8 : 0.48
      if (Math.random() < rate) {
        steps.push(() =>
          step(nx, ny, rad + Math.random() * r15, { v: counter.v }),
        )
      }
      if (Math.random() < rate) {
        steps.push(() =>
          step(nx, ny, rad - Math.random() * r15, { v: counter.v }),
        )
      }
    }

    const randPos = () => Math.random() * 0.6 + 0.2
    steps = [
      () => step(randPos() * w, -5, Math.PI / 2),
      () => step(randPos() * w, h + 5, -Math.PI / 2),
      () => step(-5, randPos() * h, 0),
      () => step(w + 5, randPos() * h, Math.PI),
    ]

    let rafId = 0
    let lastTime = 0
    const frame = (ts: number) => {
      if (stopped) return
      if (ts - lastTime > 26) {
        lastTime = ts
        prevSteps = steps
        steps = []
        if (prevSteps.length === 0) return
        for (const fn of prevSteps) {
          if (Math.random() < 0.5) steps.push(fn)
          else fn()
        }
      }
      rafId = window.requestAnimationFrame(frame)
    }

    rafId = window.requestAnimationFrame(frame)
    return () => {
      stopped = true
      window.cancelAnimationFrame(rafId)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{
        maskImage:
          'radial-gradient(circle, transparent 15%, black 100%)',
        WebkitMaskImage:
          'radial-gradient(circle, transparent 15%, black 100%)',
      }}
    />
  )
}
