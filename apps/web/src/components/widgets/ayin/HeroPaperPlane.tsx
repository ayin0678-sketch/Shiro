'use client'

import { useEffect, useState } from 'react'

interface Whisper {
  id: number
  text: string
}

const WHISPERS = [
  '接住了一封来自晴空的折纸信笺 ✧',
  '风起的时候，别忘了抬头看看云 ♪',
  '愿今天的代码零报错，心情像晴空一样清透 ♡',
  '慢一点没关系，美好的事情正在赶来的路上',
  '叮咚！纸飞机为你捎来一整天的好运 ✧',
  '写给未来的星光，已经折好寄出啦 ♪',
]

/**
 * Inspired by makicat-blog's interactive HeroPaperPlane.
 * Glides gently across the hero sky; clicking catches it and reveals a healing whisper.
 * Automatically disabled in Pure Paper mode and respects prefers-reduced-motion.
 */
export const HeroPaperPlane = () => {
  const [flightKey, setFlightKey] = useState(0)
  const [flying, setFlying] = useState(false)
  const [topPct, setTopPct] = useState(22)
  const [whisper, setWhisper] = useState<Whisper | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let timeoutId: number | null = null
    let hideId: number | null = null

    const launch = () => {
      if (document.hidden) {
        timeoutId = window.setTimeout(launch, 6000)
        return
      }
      setTopPct(16 + Math.floor(Math.random() * 24))
      setFlightKey((k) => k + 1)
      setFlying(true)

      hideId = window.setTimeout(() => {
        setFlying(false)
        timeoutId = window.setTimeout(launch, 14000 + Math.random() * 8000)
      }, 11500)
    }

    timeoutId = window.setTimeout(launch, 3800)
    return () => {
      if (timeoutId) window.clearTimeout(timeoutId)
      if (hideId) window.clearTimeout(hideId)
    }
  }, [])

  const catchPlane = () => {
    setFlying(false)
    const msg = WHISPERS[Math.floor(Math.random() * WHISPERS.length)]
    const id = Date.now()
    setWhisper({ id, text: msg })
    window.dispatchEvent(new CustomEvent('ayin:toast', { detail: msg }))
    window.setTimeout(() => {
      setWhisper((prev) => (prev?.id === id ? null : prev))
    }, 3400)
  }

  return (
    <>
      {flying && (
        <button
          key={flightKey}
          type="button"
          onClick={catchPlane}
          title="点我接住这架折纸飞机"
          aria-label="接住首页折纸飞机"
          style={{
            top: `${topPct}%`,
            animation: 'ayin-plane-glide 11.2s cubic-bezier(0.32, 0.08, 0.45, 0.96) forwards',
          }}
          className="pointer-events-auto absolute -left-16 z-[12] flex items-center gap-1 rounded-full p-2 text-accent/90 transition-transform hover:scale-125 focus:outline-none"
        >
          {/* Minimalist Trailing Stardust Dots */}
          <span
            aria-hidden="true"
            className="flex items-center gap-1 opacity-70"
          >
            <i className="size-1 rounded-full bg-current opacity-35" />
            <i className="size-1.5 rounded-full bg-current opacity-60" />
            <i className="h-[1.5px] w-5 rounded-full bg-gradient-to-r from-transparent to-current" />
          </span>

          {/* Crisp Monochrome Origami Paper Plane SVG */}
          <svg
            viewBox="0 0 24 24"
            className="size-6 drop-shadow-[0_2px_8px_color-mix(in_srgb,var(--color-accent)_45%,transparent)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M22 2 11 13"
              className="opacity-85"
            />
            <path
              d="M22 2 15 22l-4-9-9-4Z"
              fill="rgba(255,255,255,0.75)"
            />
          </svg>
        </button>
      )}

      {whisper && (
        <div
          role="status"
          className="pointer-events-none absolute top-24 left-1/2 z-[16] -translate-x-1/2 rounded-full border border-accent/40 bg-white/88 px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-lg backdrop-blur-md dark:bg-zinc-900/90 dark:text-zinc-100"
        >
          {whisper.text}
        </div>
      )}
    </>
  )
}
