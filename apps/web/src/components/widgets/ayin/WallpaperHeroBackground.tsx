'use client'

import clsx from 'clsx'
import type { CSSProperties } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { HeroPaperPlane } from './HeroPaperPlane'

export interface WallpaperSlide {
  src: string
  thumb: string
  title: string
}

export const DEFAULT_WALLPAPERS: WallpaperSlide[] = [
  {
    src: '/wallpapers/1.jpg',
    thumb: '/wallpapers/thumb-1.jpg',
    title: '暮色星湖',
  },
  {
    src: '/wallpapers/2.jpg',
    thumb: '/wallpapers/thumb-2.jpg',
    title: '樱风海岬',
  },
  {
    src: '/wallpapers/3.jpg',
    thumb: '/wallpapers/thumb-3.jpg',
    title: '星空天文台',
  },
  {
    src: '/wallpapers/4.jpg',
    thumb: '/wallpapers/thumb-4.jpg',
    title: '晨光森池',
  },
]

const PARTICLES = Array.from({ length: 12 }, (_, index) => ({
  x: (index * 43 + 11) % 100,
  drift: ((index * 31) % 24) - 12,
  delay: -((index * 17) % 19),
  duration: 12 + (index % 7) * 2,
  size: 4 + (index % 4) * 2,
  isPetal: index % 3 === 0,
}))

const STORAGE_KEY = 'ayin-shiro-wallpaper-index'
const ENABLED_KEY = 'ayin-shiro-wallpaper-enabled'
const CUSTOM_WP_KEY = 'ayin-shiro-custom-wallpaper'

export const WallpaperHeroBackground = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [customUrl, setCustomUrl] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(true)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY))
      if (
        Number.isInteger(saved) &&
        saved >= 0 &&
        saved < DEFAULT_WALLPAPERS.length
      ) {
        setActiveIndex(saved)
      }
      const savedCustom = localStorage.getItem(CUSTOM_WP_KEY)
      if (savedCustom && /^(https?:\/\/|data:image\/)/i.test(savedCustom)) {
        setCustomUrl(savedCustom)
      }
      const savedEnabled = localStorage.getItem(ENABLED_KEY)
      if (savedEnabled === 'false') setEnabled(false)
    } catch {}
  }, [])

  const resetTimer = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    timerRef.current = window.setInterval(() => {
      if (document.hidden) return
      setActiveIndex((prev) => (prev + 1) % DEFAULT_WALLPAPERS.length)
    }, 10000)
  }, [])

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) window.clearInterval(timerRef.current)
      return
    }
    resetTimer()
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [enabled, resetTimer])

  const selectSlide = useCallback(
    (next: number) => {
      const wrapped =
        (next + DEFAULT_WALLPAPERS.length) % DEFAULT_WALLPAPERS.length
      setActiveIndex(wrapped)
      setCustomUrl(null)
      setEnabled(true)
      try {
        localStorage.setItem(STORAGE_KEY, String(wrapped))
        localStorage.setItem(ENABLED_KEY, 'true')
        localStorage.removeItem(CUSTOM_WP_KEY)
      } catch {}
      resetTimer()
    },
    [resetTimer],
  )

  const toggleEnabled = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(ENABLED_KEY, String(next))
      } catch {}
      return next
    })
  }, [])

  useEffect(() => {
    const onNext = () =>
      setActiveIndex((prev) => {
        const next = (prev + 1) % DEFAULT_WALLPAPERS.length
        try {
          localStorage.setItem(STORAGE_KEY, String(next))
          localStorage.setItem(ENABLED_KEY, 'true')
        } catch {}
        return next
      })
    const onToggle = () => toggleEnabled()
    const onSet = (e: Event) => {
      const idx = Number((e as CustomEvent).detail)
      if (Number.isInteger(idx)) selectSlide(idx)
    }
    const onCustom = (e: Event) => {
      const url = String((e as CustomEvent).detail || '').trim()
      if (!/^(https?:\/\/|data:image\/)/i.test(url)) return
      setCustomUrl(url)
      setEnabled(true)
      try {
        localStorage.setItem(CUSTOM_WP_KEY, url)
        localStorage.setItem(ENABLED_KEY, 'true')
      } catch {}
    }
    window.addEventListener('ayin:wallpaper-next', onNext)
    window.addEventListener('ayin:wallpaper-toggle', onToggle)
    window.addEventListener('ayin:wallpaper-set', onSet)
    window.addEventListener('ayin:wallpaper-custom', onCustom)
    return () => {
      window.removeEventListener('ayin:wallpaper-next', onNext)
      window.removeEventListener('ayin:wallpaper-toggle', onToggle)
      window.removeEventListener('ayin:wallpaper-set', onSet)
      window.removeEventListener('ayin:wallpaper-custom', onCustom)
    }
  }, [selectSlide, toggleEnabled])

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="false"
    >
      {enabled && (
        <>
          {/* Full-bleed crossfade wallpaper slides (or custom ImgBed URL) */}
          <div className="absolute inset-0">
            {customUrl ? (
              <div className="absolute inset-0 z-[1] opacity-100 transition-opacity duration-700">
                <img
                  src={customUrl}
                  alt="自定义图床首页壁纸"
                  className="size-full scale-[1.03] object-cover object-center"
                />
              </div>
            ) : (
              DEFAULT_WALLPAPERS.map((slide, index) => {
                const isActive = index === activeIndex
                return (
                  <div
                    key={slide.src}
                    className={clsx(
                      'absolute inset-0 transition-opacity duration-[1300ms] ease-in-out',
                      isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0',
                    )}
                  >
                    <img
                      src={slide.src}
                      alt={slide.title}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={clsx(
                        'size-full object-cover object-center transition-transform duration-[8000ms] ease-out',
                        isActive ? 'scale-[1.04]' : 'scale-100',
                      )}
                    />
                  </div>
                )
              })
            )}
          </div>

          {/* Soft light/dark readability veil */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-b from-white/55 via-white/35 to-white/75 dark:from-zinc-950/68 dark:via-zinc-950/48 dark:to-zinc-950/85" />

          {/* Floating starlight & sakura petal particles */}
          <div
            className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
            aria-hidden="true"
          >
            {PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className={clsx(
                  'ayin-cover-particle absolute -top-[8%]',
                  p.isPetal
                    ? 'rounded-[80%_5%_80%_5%] bg-pink-200/80'
                    : 'rounded-full bg-white/75 shadow-[0_0_10px_rgba(255,255,255,0.45)]',
                )}
                style={
                  {
                    left: `${p.x}%`,
                    width: `${p.isPetal ? p.size * 1.5 : p.size}px`,
                    height: `${p.size}px`,
                    '--ayin-drift': `${p.drift}vw`,
                    '--ayin-delay': `${p.delay}s`,
                    '--ayin-duration': `${p.duration}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>

          {/* Interactive Catchable Origami Paper Plane */}
          <HeroPaperPlane />

          {/* 3-layer flowing SVG wave blending into Shiro's root background */}
          <div
            className="pointer-events-none absolute inset-x-0 -bottom-px z-[4] h-16 overflow-hidden md:h-24"
            aria-hidden="true"
          >
            <svg
              className="ayin-wave-back absolute bottom-0 h-full w-[200%] max-w-none opacity-40"
              style={{ fill: 'var(--color-root-bg)' }}
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path d="M0 56 Q180 -12 360 56 T720 56 T1080 56 T1440 56 V120 H0 Z" />
            </svg>
            <svg
              className="ayin-wave-middle absolute bottom-0 h-[85%] w-[200%] max-w-none opacity-65"
              style={{ fill: 'var(--color-root-bg)' }}
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path d="M0 56 Q180 -12 360 56 T720 56 T1080 56 T1440 56 V120 H0 Z" />
            </svg>
            <svg
              className="ayin-wave-front absolute bottom-0 h-[68%] w-[200%] max-w-none"
              style={{ fill: 'var(--color-root-bg)' }}
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
            >
              <path d="M0 56 Q180 -12 360 56 T720 56 T1080 56 T1440 56 V120 H0 Z" />
            </svg>
          </div>
        </>
      )}

      {/* Bottom-right wallpaper switcher + Pure Paper Mode Toggle */}
      <div
        className="pointer-events-auto absolute right-4 bottom-20 z-[15] flex items-center gap-2 md:right-8 md:bottom-24"
        role="group"
        aria-label="切换首页壁纸或纸张模式"
      >
        <button
          type="button"
          onClick={toggleEnabled}
          title={enabled ? '切换为纯净纸张白底' : '开启氛围轮播壁纸'}
          className={clsx(
            'rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition',
            enabled
              ? 'border-white/55 bg-slate-900/35 text-white hover:bg-white/25'
              : 'border-zinc-300 bg-white/90 text-zinc-700 shadow-sm hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200',
          )}
        >
          {enabled ? '纯净模式' : '开启壁纸'}
        </button>

        {enabled && (
          <>
            <button
              type="button"
              onClick={() => selectSlide(activeIndex - 1)}
              aria-label="上一张壁纸"
              title="上一张壁纸"
              className="flex size-8 items-center justify-center rounded-full border border-white/60 bg-slate-900/35 text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => selectSlide(activeIndex + 1)}
              aria-label="下一张壁纸"
              title="下一张壁纸"
              className="flex size-8 items-center justify-center rounded-full border border-white/60 bg-slate-900/35 text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>

            <div className="flex items-center gap-1.5 md:gap-2">
              {DEFAULT_WALLPAPERS.map((slide, index) => {
                const isActive = index === activeIndex
                return (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => selectSlide(index)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`切换到第 ${index + 1} 张壁纸：${slide.title}`}
                    title={slide.title}
                    className={clsx(
                      'relative h-9 w-14 overflow-hidden rounded-md border-2 bg-slate-700 shadow-lg transition-all duration-300 md:h-11 md:w-[4.5rem]',
                      isActive
                        ? '-translate-y-1.5 border-white shadow-[0_0_0_2px_rgba(255,202,218,0.85),0_10px_22px_rgba(7,11,30,0.45)]'
                        : 'border-white/60 opacity-85 hover:-translate-y-1 hover:opacity-100',
                    )}
                  >
                    <img
                      src={slide.thumb}
                      alt={slide.title}
                      className="size-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent px-1.5 py-0.5 text-left text-[10px] font-bold text-white">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
