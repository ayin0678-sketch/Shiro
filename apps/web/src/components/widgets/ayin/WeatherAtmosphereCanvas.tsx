'use client'

import { useEffect, useRef, useState } from 'react'

export type AtmosphereMode = 'off' | 'sakura' | 'rain' | 'snow' | 'meteor'
export const ATMOSPHERE_KEY = 'ayin-atmosphere-v1'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vrot: number
  alpha: number
  len: number
}

/**
 * Inspired by makicat-blog SnowfallCanvas × Lunaris MeteorField.
 * Zero-idle-CPU global atmospheric canvas: when mode === 'off', renders nothing at all.
 */
export const WeatherAtmosphereCanvas = () => {
  const [mode, setMode] = useState<AtmosphereMode>('off')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ATMOSPHERE_KEY) as AtmosphereMode | null
      if (
        saved &&
        ['off', 'sakura', 'rain', 'snow', 'meteor'].includes(saved)
      ) {
        setMode(saved)
      }
    } catch {}

    const onSet = (e: Event) => {
      const next = (e as CustomEvent<AtmosphereMode>).detail
      if (
        next &&
        ['off', 'sakura', 'rain', 'snow', 'meteor'].includes(next)
      ) {
        setMode(next)
      }
    }
    window.addEventListener('ayin:atmosphere-set', onSet)
    return () => window.removeEventListener('ayin:atmosphere-set', onSet)
  }, [])

  useEffect(() => {
    if (mode === 'off') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = window.innerWidth
    let h = window.innerHeight
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const count =
      mode === 'rain' ? 62 : mode === 'snow' ? 42 : mode === 'sakura' ? 24 : 7

    const spawn = (randomY = false): Particle => {
      if (mode === 'rain') {
        return {
          x: Math.random() * (w + 120) - 60,
          y: randomY ? Math.random() * h : -20 - Math.random() * 80,
          vx: -1.4,
          vy: 11 + Math.random() * 6,
          size: 1.1,
          rot: 0,
          vrot: 0,
          alpha: 0.16 + Math.random() * 0.22,
          len: 14 + Math.random() * 14,
        }
      }
      if (mode === 'snow') {
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : -12 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 0.8 + Math.random() * 1.1,
          size: 1.8 + Math.random() * 2.6,
          rot: Math.random() * Math.PI * 2,
          vrot: 0.01 + Math.random() * 0.02,
          alpha: 0.35 + Math.random() * 0.45,
          len: 0,
        }
      }
      if (mode === 'sakura') {
        return {
          x: Math.random() * w,
          y: randomY ? Math.random() * h : -16 - Math.random() * 60,
          vx: -0.4 - Math.random() * 0.6,
          vy: 0.9 + Math.random() * 0.9,
          size: 4 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.04,
          alpha: 0.35 + Math.random() * 0.35,
          len: 0,
        }
      }
      // meteor
      return {
        x: w * 0.25 + Math.random() * w * 0.9,
        y: -40 - Math.random() * h * 0.5,
        vx: -7.5 - Math.random() * 4.5,
        vy: 4.5 + Math.random() * 2.8,
        size: 1.4 + Math.random() * 0.8,
        rot: 0,
        vrot: 0,
        alpha: 0.45 + Math.random() * 0.45,
        len: 75 + Math.random() * 80,
      }
    }

    const particles: Particle[] = Array.from({ length: count }, () =>
      spawn(true),
    )

    let rafId = 0
    const render = () => {
      rafId = window.requestAnimationFrame(render)
      if (
        document.hidden ||
        document.documentElement.getAttribute('data-ayin-zen') === 'true'
      ) {
        return
      }

      ctx.clearRect(0, 0, w, h)
      const isDark =
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark'
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim() || '#33a6b8'

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vrot

        if (mode === 'snow') {
          p.x += Math.sin(p.rot) * 0.45
          ctx.fillStyle = isDark ? '#ffffff' : '#94a3b8'
          ctx.globalAlpha = p.alpha
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        } else if (mode === 'rain') {
          ctx.strokeStyle = isDark ? 'rgba(186,230,253,0.75)' : accent
          ctx.globalAlpha = p.alpha
          ctx.lineWidth = p.size
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + p.vx * 1.8, p.y + p.len)
          ctx.stroke()
        } else if (mode === 'sakura') {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.fillStyle = '#f9a8d4'
          ctx.globalAlpha = p.alpha
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        } else if (mode === 'meteor') {
          const tailX = p.x - p.vx * (p.len / 12)
          const tailY = p.y - p.vy * (p.len / 12)
          const grad = ctx.createLinearGradient(p.x, p.y, tailX, tailY)
          grad.addColorStop(0, isDark ? '#ffffff' : accent)
          grad.addColorStop(1, 'transparent')
          ctx.strokeStyle = grad
          ctx.globalAlpha = p.alpha
          ctx.lineWidth = p.size
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(tailX, tailY)
          ctx.stroke()
        }

        if (p.y > h + 60 || p.x < -160 || p.x > w + 160) {
          particles[i] = spawn(false)
        }
      }
      ctx.globalAlpha = 1
    }

    rafId = window.requestAnimationFrame(render)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [mode])

  if (mode === 'off') return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  )
}
