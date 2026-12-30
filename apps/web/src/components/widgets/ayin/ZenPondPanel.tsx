'use client'

import type { FormEvent, MouseEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { IconShuffle, IconSparkles } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface Ripple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
}

interface Koi {
  x: number
  y: number
  angle: number
  speed: number
  size: number
  accent: boolean
  turn: number
}

const POND_KEY = 'ayin-pond-wishes-v1'

const DEFAULT_WISHES = [
  '愿今年写下的每一行代码都稳如磐石，少一点加班，多一点看日落的时间。',
  '希望明年能去一次海边，听着浪声看完一整本喜欢的书。',
  '祝所有推开这座数字花园的旅人，所求皆如愿，所行化坦途。',
  '愿我们的零成本云端小窝十年后依然亮着灯。',
  '慢一点也没关系，风会替你把烦恼吹散在湖面上。',
]

/**
 * Inspired by spring_blogs /pond × Awwwards Water Ripple Canvas.
 * Moving or clicking the pond spawns concentric ripples while ink-drawn koi swim underneath.
 */
export const ZenPondPanel = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ripplesRef = useRef<Ripple[]>([])
  const [wishes, setWishes] = useState<string[]>(DEFAULT_WISHES)
  const [wishInput, setWishInput] = useState('')
  const [fished, setFished] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POND_KEY) || 'null')
      if (Array.isArray(saved) && saved.length > 0) setWishes(saved)
    } catch {}
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = canvas.clientWidth || 720
    let h = canvas.clientHeight || 320
    const resize = () => {
      w = canvas.clientWidth || 720
      h = canvas.clientHeight || 320
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const kois: Koi[] = Array.from({ length: 4 }, (_, i) => ({
      x: (w / 5) * (i + 1),
      y: 70 + (i % 2) * 140,
      angle: Math.random() * Math.PI * 2,
      speed: 0.45 + (i % 3) * 0.14,
      size: 13 + (i % 2) * 4,
      accent: i % 2 === 0,
      turn: (Math.random() - 0.5) * 0.02,
    }))

    let rafId = 0
    const draw = (ts: number) => {
      rafId = window.requestAnimationFrame(draw)
      if (document.hidden) return

      ctx.clearRect(0, 0, w, h)
      const isDark =
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark'
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim() || '#33a6b8'

      // Draw graceful ink koi fish
      kois.forEach((k, idx) => {
        k.angle += Math.sin(ts * 0.001 + idx * 2) * 0.012 + k.turn
        k.x += Math.cos(k.angle) * k.speed
        k.y += Math.sin(k.angle) * k.speed
        if (k.x < -30) k.x = w + 30
        if (k.x > w + 30) k.x = -30
        if (k.y < -30) k.y = h + 30
        if (k.y > h + 30) k.y = -30

        const wag = Math.sin(ts * 0.008 + idx) * 0.35
        ctx.save()
        ctx.translate(k.x, k.y)
        ctx.rotate(k.angle)
        ctx.fillStyle = k.accent
          ? accent
          : isDark
            ? 'rgba(228,228,231,0.55)'
            : 'rgba(39,39,42,0.55)'
        ctx.globalAlpha = k.accent ? 0.58 : 0.42
        // Body
        ctx.beginPath()
        ctx.ellipse(0, 0, k.size, k.size * 0.36, 0, 0, Math.PI * 2)
        ctx.fill()
        // Tail
        ctx.beginPath()
        ctx.moveTo(-k.size * 0.85, 0)
        ctx.lineTo(-k.size * 1.6, -k.size * (0.42 + wag * 0.35))
        ctx.lineTo(-k.size * 1.6, k.size * (0.42 - wag * 0.35))
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      })

      // Draw expanding concentric water ripples
      const list = ripplesRef.current
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const rp = list[i]
        rp.r += 1.35
        rp.alpha *= 0.968
        if (rp.alpha < 0.02 || rp.r > rp.maxR) {
          list.splice(i, 1)
          continue
        }
        ctx.strokeStyle = accent
        ctx.lineWidth = 1.2
        ctx.globalAlpha = rp.alpha
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2)
        ctx.stroke()

        if (rp.r > 14) {
          ctx.globalAlpha = rp.alpha * 0.45
          ctx.beginPath()
          ctx.arc(rp.x, rp.y, rp.r - 12, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
    }

    rafId = window.requestAnimationFrame(draw)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const spawnRipple = (x: number, y: number, big = false) => {
    ripplesRef.current.push({
      x,
      y,
      r: 4,
      maxR: big ? 130 : 76,
      alpha: big ? 0.65 : 0.36,
    })
    if (ripplesRef.current.length > 26) ripplesRef.current.shift()
  }

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    if (Math.random() > 0.25) return
    const rect = e.currentTarget.getBoundingClientRect()
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top, false)
  }

  const handleClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top, true)
  }

  const castWish = (e: FormEvent) => {
    e.preventDefault()
    const clean = wishInput.trim()
    if (!clean) return
    const next = [clean, ...wishes].slice(0, 30)
    setWishes(next)
    try {
      localStorage.setItem(POND_KEY, JSON.stringify(next))
    } catch {}
    setWishInput('')
    setFished(`已将心愿投入池中：「${clean}」`)
    if (canvasRef.current) {
      spawnRipple(
        canvasRef.current.clientWidth * 0.5,
        canvasRef.current.clientHeight * 0.5,
        true,
      )
    }
  }

  const fishWish = () => {
    const pick = wishes[Math.floor(Math.random() * wishes.length)]
    setFished(pick)
    if (canvasRef.current) {
      spawnRipple(
        canvasRef.current.clientWidth * (0.25 + Math.random() * 0.5),
        canvasRef.current.clientHeight * (0.25 + Math.random() * 0.5),
        true,
      )
    }
  }

  return (
    <div className="space-y-5">
      <SpotlightCard className="overflow-hidden p-0">
        <div className="relative bg-gradient-to-b from-teal-50/55 via-[#f7fbfb] to-sky-50/50 dark:from-zinc-950 dark:via-slate-950/90 dark:to-zinc-950">
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onClick={handleClick}
            aria-label="水墨涟漪许愿池"
            className="block h-[320px] w-full cursor-pointer"
          />
          <span className="pointer-events-none absolute top-3 left-4 font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
            INK RIPPLE POND · 轻点或滑过水面泛起涟漪
          </span>
          <button
            type="button"
            onClick={fishWish}
            className="absolute right-4 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200/85 bg-white/88 px-3.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm backdrop-blur-md transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/88 dark:text-zinc-200"
          >
            <IconShuffle className="size-3.5 text-accent" />
            <span>捞一枚池底签语</span>
          </button>
        </div>

        <div className="border-t border-zinc-100 p-4 dark:border-zinc-800">
          {fished && (
            <div className="mb-3 flex items-start gap-2 rounded-xl border border-accent/30 bg-accent/8 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
              <IconSparkles className="mt-0.5 size-3.5 shrink-0 text-accent" />
              <span>{fished}</span>
            </div>
          )}

          <form onSubmit={castWish} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={wishInput}
              onChange={(e) => setWishInput(e.target.value)}
              maxLength={90}
              placeholder="写下一句愿望或漂流瓶短笺，投入水墨池中..."
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm hover:opacity-90"
            >
              投入心愿
            </button>
          </form>
        </div>
      </SpotlightCard>
    </div>
  )
}
