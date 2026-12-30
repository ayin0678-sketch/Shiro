'use client'

import clsx from 'clsx'
import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { usePathname } from '~/i18n/navigation'

type PetMotion = 'walk' | 'run' | 'peek' | 'sleep'

interface PetPrefs {
  size: number
  speed: number
  autoRoam: boolean
  followMouse: boolean
  hidden: boolean
}

const STORAGE_KEY = 'ayin-hoshi-pet-v2'
const AFFECTION_KEY = 'ayin-hoshi-pet-affection-v1'
const SPEECHES = [
  '摸摸头最舒服啦 ♪',
  '今天也要开心呀 ♡',
  '喵呜～在巡逻你的小窝呢！',
  '写代码辛苦啦，记得喝水哦 ♡',
  '要不要喂我一条小鱼干呀 ✧',
]

const ROUTE_DIALOGUES: Record<string, string> = {
  '/radar': '在独立电波里发现了什么好文章吗？♪',
  '/graph': '哇，整座数字花园的星图都在发光 ✧',
  '/tools': '零广告小工具已就位，需要帮手吗？',
  '/arcade': '来 2048 比比谁的分数更高喵！',
  '/gallery': '每一张光影壁纸都可以设为首页哦 ♡',
  '/shelf': '最近也在追治愈系新番吗？♪',
  '/letter': '写给未来的信，我会帮你好好保管 ♡',
  '/guestbook': '画一幅小涂鸦留在这里吧 ✧',
  '/footprints': '下一次想飞去哪座城市看看呢？',
  '/now': '记录此刻的生活切片最浪漫啦 ♪',
  '/bookmarks': '这里藏着好多宝藏独立博客与徽章 ✧',
  '/uses': '零元云架构全天候运转中！',
  '/posts': '挑一篇长文慢慢品读吧 ♪',
  '/notes': '翻翻日常碎碎念与手记～',
}

const SPRITE_MAP: Record<PetMotion, string> = {
  walk: '/pet/pet-walk.png',
  run: '/pet/pet-run.png',
  peek: '/pet/hoshi-pet.png',
  sleep: '/pet/pet-sleep.png',
}

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val))

export const HoshiPetWidget = () => {
  const pathname = usePathname()
  const lastRouteRef = useRef<string | null>(null)
  const cheeredPathRef = useRef<string | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const artRef = useRef<HTMLDivElement | null>(null)
  const fxRef = useRef<HTMLDivElement | null>(null)

  const [motion, setMotion] = useState<PetMotion>('walk')
  const [panelOpen, setPanelOpen] = useState(false)
  const [speech, setSpeech] = useState('')
  const [speechVisible, setSpeechVisible] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [ready, setReady] = useState(false)
  const [affection, setAffection] = useState(12)

  useEffect(() => {
    try {
      const savedAff = Number(localStorage.getItem(AFFECTION_KEY))
      if (Number.isFinite(savedAff) && savedAff >= 0) setAffection(savedAff)
    } catch {}
  }, [])

  const addAffection = (delta: number) => {
    setAffection((prev) => {
      const next = prev + delta
      try {
        localStorage.setItem(AFFECTION_KEY, String(next))
      } catch {}
      return next
    })
  }

  const [prefs, setPrefs] = useState<PetPrefs>({
    size: 132,
    speed: 1,
    autoRoam: true,
    followMouse: false,
    hidden: false,
  })

  // Imperative physics refs (NEVER cause React re-renders during movement!)
  const prefsRef = useRef(prefs)
  const motionRef = useRef<PetMotion>(motion)
  const panelRef = useRef(panelOpen)
  const posRef = useRef({ x: 0, y: 0 })
  const dirRef = useRef<-1 | 1>(-1) // -1 faces LEFT (native sprite direction), +1 flips RIGHT
  const velRef = useRef({ vx: 0, vy: 0 })
  const mouseRef = useRef<{ x: number; y: number } | null>(null)
  const nextDecisionRef = useRef(0)
  const manualLockUntilRef = useRef(0)
  const footTimerRef = useRef(0)
  const speechTimerRef = useRef<number | null>(null)
  const dragRef = useRef<{
    id: number
    startX: number
    startY: number
    originX: number
    originY: number
    moved: boolean
  } | null>(null)

  prefsRef.current = prefs
  motionRef.current = motion
  panelRef.current = panelOpen

  const applyTransform = () => {
    if (!rootRef.current) return
    const { x, y } = posRef.current
    rootRef.current.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
  }

  const applyFacing = (dir: -1 | 1) => {
    dirRef.current = dir
    if (!artRef.current) return
    // Sprites face LEFT naturally; scaleX(-1) flips them cleanly to face RIGHT
    artRef.current.style.transform = `scaleX(${dir === 1 ? -1 : 1})`
  }

  const spawnSparkle = (symbol = '✧') => {
    if (!fxRef.current) return
    const el = document.createElement('span')
    el.className = 'ayin-pet-footprint'
    el.textContent = symbol
    el.style.left = `${42 + Math.random() * 16}%`
    fxRef.current.appendChild(el)
    window.setTimeout(() => el.remove(), 1250)
  }

  const persist = (next: PetPrefs) => {
    setPrefs(next)
    prefsRef.current = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  const say = (msg: string) => {
    if (prefsRef.current.hidden) return
    setSpeech(msg)
    setSpeechVisible(true)
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current)
    speechTimerRef.current = window.setTimeout(
      () => setSpeechVisible(false),
      2300,
    )
  }

  const switchMotion = (next: PetMotion, lockMs = 0) => {
    if (motionRef.current !== next) {
      motionRef.current = next
      setMotion(next)
    }
    if (lockMs > 0) {
      manualLockUntilRef.current = performance.now() + lockMs
      nextDecisionRef.current = performance.now() + lockMs + 800
    }
  }

  useEffect(() => {
    const defaultSize = window.innerWidth < 768 ? 92 : 132
    const bottomSafe = window.innerWidth < 768 ? 136 : 14
    let saved: Partial<PetPrefs> = {}
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}
    } catch {}

    const initPrefs: PetPrefs = {
      size: Number.isFinite(saved.size)
        ? clamp(Number(saved.size), 96, 190)
        : defaultSize,
      speed: Number.isFinite(saved.speed)
        ? clamp(Number(saved.speed), 0.5, 1.8)
        : 1,
      autoRoam: typeof saved.autoRoam === 'boolean' ? saved.autoRoam : true,
      followMouse: Boolean(saved.followMouse),
      hidden: Boolean(saved.hidden),
    }

    setPrefs(initPrefs)
    prefsRef.current = initPrefs
    posRef.current = {
      x: Math.max(16, window.innerWidth - initPrefs.size - 16),
      y: Math.max(16, window.innerHeight - initPrefs.size - bottomSafe),
    }
    nextDecisionRef.current = performance.now() + 4500
    setReady(true)

    // Preload all 4 pose sprites so switching poses is instantaneous with zero flicker
    Object.values(SPRITE_MAP).forEach((src) => {
      const img = new window.Image()
      img.src = src
    })

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    const onResize = () => {
      const s = prefsRef.current.size
      posRef.current.x = clamp(
        posRef.current.x,
        8,
        Math.max(8, window.innerWidth - s - 8),
      )
      const safeBottom = window.innerWidth < 768 ? 136 : 8
      posRef.current.y = clamp(
        posRef.current.y,
        8,
        Math.max(8, window.innerHeight - s - safeBottom),
      )
      applyTransform()
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('resize', onResize)

    let rafId = 0
    let lastTime = performance.now()

    const tick = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, (time - lastTime) / 1000))
      lastTime = time

      const p = prefsRef.current
      const w = window.innerWidth
      const h = window.innerHeight

      if (
        rootRef.current &&
        !dragRef.current &&
        !panelRef.current &&
        !p.hidden &&
        !document.hidden
      ) {
        if (p.followMouse && mouseRef.current) {
          // Follow Mouse Mode: smoothly chase cursor across the entire viewport!
          const targetX = clamp(
            mouseRef.current.x - p.size * 0.5,
            8,
            Math.max(8, w - p.size - 8),
          )
          const targetY = clamp(
            mouseRef.current.y - p.size * 0.5,
            8,
            Math.max(8, h - p.size - 8),
          )
          const dx = targetX - posRef.current.x
          const dy = targetY - posRef.current.y
          const dist = Math.hypot(dx, dy)

          if (dist > 46) {
            const isFar = dist > 200
            switchMotion(isFar ? 'run' : 'walk')
            applyFacing(dx >= 0 ? 1 : -1)
            const moveSpeed = (isFar ? 175 : 95) * p.speed
            posRef.current.x += (dx / dist) * moveSpeed * dt
            posRef.current.y += (dy / dist) * moveSpeed * dt
            applyTransform()

            footTimerRef.current += dt
            if (footTimerRef.current > (isFar ? 0.25 : 0.48)) {
              footTimerRef.current = 0
              spawnSparkle(isFar ? '✦' : '✧')
            }
          } else {
            switchMotion('peek')
          }
        } else if (p.autoRoam) {
          // Autonomous Free Roaming Mode across the whole page!
          if (
            time >= nextDecisionRef.current &&
            time >= manualLockUntilRef.current
          ) {
            const roll = Math.random()
            if (motionRef.current === 'sleep' || motionRef.current === 'peek') {
              const nextDir: -1 | 1 =
                posRef.current.x < w * 0.25
                  ? 1
                  : posRef.current.x > w * 0.75
                    ? -1
                    : Math.random() < 0.5
                      ? -1
                      : 1
              applyFacing(nextDir)
              const nextMove: PetMotion = roll < 0.35 ? 'run' : 'walk'
              switchMotion(nextMove)
              nextDecisionRef.current = time + 3600 + Math.random() * 4400
            } else {
              const restMove: PetMotion = roll < 0.45 ? 'sleep' : 'peek'
              switchMotion(restMove)
              nextDecisionRef.current = time + 2600 + Math.random() * 2800
            }
          }

          // Move horizontally when walking or running
          if (motionRef.current === 'walk' || motionRef.current === 'run') {
            const baseSpeed = motionRef.current === 'run' ? 148 : 68
            const targetVx = dirRef.current * baseSpeed * p.speed
            velRef.current.vx +=
              (targetVx - velRef.current.vx) * Math.min(1, dt * 6)

            let nextX = posRef.current.x + velRef.current.vx * dt
            const minX = w < 768 ? Math.max(12, Math.round(w * 0.56)) : 12
            const maxX = Math.max(minX, w - p.size - 12)

            if (nextX <= minX) {
              nextX = minX
              applyFacing(1)
              velRef.current.vx = Math.abs(velRef.current.vx)
            } else if (nextX >= maxX) {
              nextX = maxX
              applyFacing(-1)
              velRef.current.vx = -Math.abs(velRef.current.vx)
            }

            posRef.current.x = nextX
            applyTransform()

            footTimerRef.current += dt
            const footInterval = motionRef.current === 'run' ? 0.28 : 0.52
            if (footTimerRef.current > footInterval) {
              footTimerRef.current = 0
              spawnSparkle(motionRef.current === 'run' ? '✦' : '✧')
            }
          } else {
            velRef.current.vx *= 0.85
          }
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Apply initial DOM transform right after ready mounts rootRef
  useEffect(() => {
    if (ready) {
      applyTransform()
      applyFacing(dirRef.current)
    }
  }, [ready, prefs.hidden])

  useEffect(() => {
    const onMotion = (e: Event) => {
      const m = (e as CustomEvent).detail as PetMotion
      if (m === 'walk' || m === 'run' || m === 'peek' || m === 'sleep') {
        if (prefsRef.current.hidden) {
          persist({ ...prefsRef.current, hidden: false })
        }
        switchMotion(m, 6000)
        if (m === 'run') say('冲呀！✧')
        if (m === 'sleep') say('休息一会儿 Zzz')
        if (m === 'peek') say('哈喽～ ♪')
      }
    }
    const onFollow = () => {
      const nextFollow = !prefsRef.current.followMouse
      persist({
        ...prefsRef.current,
        hidden: false,
        followMouse: nextFollow,
        autoRoam: nextFollow ? false : true,
      })
      say(nextFollow ? '我去追你的鼠标咯！✧' : '改回自由散步啦～')
    }
    const onToggleHide = () => {
      const nextHidden = !prefsRef.current.hidden
      setPanelOpen(false)
      persist({ ...prefsRef.current, hidden: nextHidden })
      if (!nextHidden) say('我回来啦～')
    }
    window.addEventListener('ayin:pet-motion', onMotion)
    window.addEventListener('ayin:pet-follow', onFollow)
    window.addEventListener('ayin:pet-toggle-hide', onToggleHide)
    return () => {
      window.removeEventListener('ayin:pet-motion', onMotion)
      window.removeEventListener('ayin:pet-follow', onFollow)
      window.removeEventListener('ayin:pet-toggle-hide', onToggleHide)
    }
  }, [])

  // Context-aware route greeting when visiting different digital garden rooms
  useEffect(() => {
    if (!pathname) return
    if (lastRouteRef.current === null) {
      lastRouteRef.current = pathname
      return
    }
    if (lastRouteRef.current === pathname) return
    lastRouteRef.current = pathname
    const line = ROUTE_DIALOGUES[pathname]
    if (!line) return
    const timer = window.setTimeout(() => {
      say(line)
      spawnSparkle('✧')
    }, 650)
    return () => window.clearTimeout(timer)
  }, [pathname])

  // Reading completion cheer on articles & notes (92%+ scroll depth)
  useEffect(() => {
    if (
      !pathname ||
      (!pathname.startsWith('/posts/') && !pathname.startsWith('/notes/'))
    ) {
      return
    }
    const onScroll = () => {
      if (cheeredPathRef.current === pathname) return
      const docH =
        document.documentElement.scrollHeight - window.innerHeight
      if (docH < 400) return
      if (window.scrollY / docH >= 0.92) {
        cheeredPathRef.current = pathname
        addAffection(2)
        say('哇，读完一整篇啦，给你小红花喵 ♡')
        spawnSparkle('♡')
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  if (!ready) return null

  const currentW = prefs.hidden ? 50 : prefs.size
  const currentH = prefs.hidden ? 50 : prefs.size

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      moved: false,
    }
    velRef.current = { vx: 0, vy: 0 }
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (Math.hypot(dx, dy) > 6) drag.moved = true
    if (!drag.moved) return
    posRef.current.x = clamp(
      drag.originX + dx,
      4,
      window.innerWidth - prefs.size - 4,
    )
    posRef.current.y = clamp(
      drag.originY + dy,
      4,
      window.innerHeight - prefs.size - 4,
    )
    applyTransform()
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    const moved = drag.moved
    dragRef.current = null
    setIsDragging(false)
    if (moved) {
      switchMotion('peek', 1800)
      say('把我放在这里啦～')
    } else {
      switchMotion('peek', 2400)
      spawnSparkle('♡')
      say(SPEECHES[Math.floor(Math.random() * SPEECHES.length)])
    }
  }

  const resetCorner = () => {
    posRef.current = {
      x: Math.max(12, window.innerWidth - prefs.size - 24),
      y: Math.max(12, window.innerHeight - prefs.size - 14),
    }
    applyTransform()
    applyFacing(-1)
    switchMotion('walk', 2500)
    say('回到右下角啦～')
  }

  return (
    <div
      ref={rootRef}
      id="hoshi-pet"
      style={{
        left: 0,
        top: 0,
        width: `${currentW}px`,
        height: `${currentH}px`,
        willChange: 'transform',
      }}
      className="pointer-events-none fixed z-40 select-none"
      aria-label="猫耳桌宠"
    >
      {prefs.hidden ? (
        <button
          type="button"
          onClick={() => {
            persist({ ...prefs, hidden: false })
            say('我回来啦～')
          }}
          title="唤出桌宠"
          aria-label="唤出桌宠"
          className="pointer-events-auto size-[50px] overflow-hidden rounded-full border border-zinc-200/90 bg-white/95 p-1 shadow-lg backdrop-blur-md transition hover:scale-105 dark:border-zinc-700 dark:bg-zinc-900/95"
        >
          <img
            src="/pet/hoshi-pet.png"
            alt="唤出桌宠"
            className="size-full object-contain"
          />
        </button>
      ) : (
        <>
          {/* Speech Bubble */}
          <div
            role="status"
            aria-live="polite"
            className={clsx(
              'pointer-events-none absolute -top-9 left-1/2 w-max max-w-[220px] -translate-x-1/2 rounded-xl border border-zinc-200/80 bg-white/95 px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-lg backdrop-blur-md transition-all duration-200 dark:border-zinc-700/80 dark:bg-zinc-900/95 dark:text-zinc-200',
              speechVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-1.5 opacity-0',
            )}
          >
            {speech}
          </div>

          {/* Floating Zzz when sleeping */}
          {motion === 'sleep' && (
            <span
              className="ayin-pet-zzz pointer-events-none absolute -top-1 right-2 text-xs font-semibold text-accent/80"
              aria-hidden="true"
            >
              Zzz
            </span>
          )}

          {/* Interactive Pet Sprite */}
          <div
            role="button"
            tabIndex={0}
            title="点击摸摸 · 按住拖动"
            aria-label="点击摸摸猫耳桌宠，按住可拖动"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              dragRef.current = null
              setIsDragging(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                switchMotion('peek', 2400)
                say(SPEECHES[Math.floor(Math.random() * SPEECHES.length)])
              }
            }}
            className={clsx(
              'pointer-events-auto absolute inset-0 touch-none outline-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
          >
            {/* Ground shadow */}
            <div
              className="absolute bottom-[4%] left-1/4 h-[6%] w-1/2 rounded-full bg-zinc-900/20 blur-[4px] dark:bg-black/45"
              aria-hidden="true"
            />

            {/* Facing container */}
            <div
              ref={artRef}
              className="absolute inset-0 transition-transform duration-150"
            >
              <img
                src={SPRITE_MAP[motion]}
                alt={`猫耳桌宠-${motion}`}
                draggable={false}
                className={clsx(
                  'pointer-events-none size-full object-contain object-bottom drop-shadow-[0_4px_12px_rgba(15,23,42,0.16)]',
                  motion === 'walk' && 'ayin-pet-walk',
                  motion === 'run' && 'ayin-pet-run',
                  motion === 'peek' && 'ayin-pet-peek',
                  motion === 'sleep' && 'ayin-pet-sleep',
                )}
              />
            </div>

            {/* Imperative Sparkle FX Layer (zero React re-renders!) */}
            <div
              ref={fxRef}
              className="pointer-events-none absolute inset-0 overflow-visible"
              aria-hidden="true"
            />
          </div>

          {/* Modern Minimalist Settings Gear */}
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label="打开桌宠设置"
            title="桌宠设置"
            className="pointer-events-auto absolute -right-1 bottom-1 z-[2] flex size-7 items-center justify-center rounded-full border border-zinc-200/80 bg-white/90 text-zinc-600 shadow-md backdrop-blur-md transition hover:scale-105 hover:text-accent dark:border-zinc-700/80 dark:bg-zinc-900/90 dark:text-zinc-300"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          {/* Modern Frosted-Glass Control Popover */}
          {panelOpen && (
            <div className="pointer-events-auto absolute right-0 bottom-full mb-2.5 w-[236px] rounded-2xl border border-zinc-200/80 bg-white/92 p-3.5 text-xs text-zinc-700 shadow-2xl backdrop-blur-xl dark:border-zinc-700/80 dark:bg-zinc-900/92 dark:text-zinc-200">
              <div className="mb-2.5 flex items-center justify-between border-b border-zinc-100 pb-2 dark:border-zinc-800">
                <strong className="text-xs font-semibold">猫耳桌宠</strong>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="text-base leading-none text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  ×
                </button>
              </div>

              {/* Affection Level & Interactive Petting / Feeding */}
              <div className="mb-3 rounded-xl border border-zinc-100 bg-zinc-50/85 p-2.5 dark:border-zinc-800 dark:bg-zinc-800/50">
                <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    亲密度 Lv.{Math.floor(affection / 20) + 1}
                  </span>
                  <span className="font-mono text-accent tabular-nums">
                    {affection % 20}/20 ♡
                  </span>
                </div>
                <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-700">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${((affection % 20) / 20) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      addAffection(2)
                      switchMotion('peek', 4500)
                      spawnSparkle('♡')
                      say('摸摸头最舒服啦 ♡ (+2)')
                    }}
                    className="rounded-lg border border-zinc-200/80 bg-white/80 py-1 text-[11px] text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300"
                  >
                    摸摸头 +2
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addAffection(5)
                      switchMotion('run', 4500)
                      spawnSparkle('✧')
                      say('小鱼干真香！最喜欢 ayin 啦 ♪ (+5)')
                    }}
                    className="rounded-lg bg-accent/15 py-1 text-[11px] font-medium text-accent transition hover:bg-accent/25"
                  >
                    喂小鱼干 +5
                  </button>
                </div>
              </div>

              <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                姿态动作
              </div>
              <div className="mb-3 grid grid-cols-4 gap-1">
                {(
                  [
                    ['walk', '散步'],
                    ['run', '小跑'],
                    ['peek', '打招呼'],
                    ['sleep', '休息'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      switchMotion(m, 6000)
                      if (m === 'run') say('冲呀！✧')
                      if (m === 'sleep') say('休息一会儿 Zzz')
                      if (m === 'peek') say('哈喽～ ♪')
                    }}
                    className={clsx(
                      'rounded-lg border py-1.5 text-[11px] transition',
                      motion === m
                        ? 'border-accent bg-accent/10 font-semibold text-accent'
                        : 'border-zinc-200/80 bg-white/70 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mb-3 space-y-2 rounded-xl bg-zinc-50/80 p-2.5 dark:bg-zinc-800/50">
                <label className="flex cursor-pointer items-center justify-between text-[11px]">
                  <span>全屏自主漫游</span>
                  <input
                    type="checkbox"
                    checked={prefs.autoRoam}
                    onChange={(e) =>
                      persist({
                        ...prefs,
                        autoRoam: e.target.checked,
                        followMouse: e.target.checked
                          ? false
                          : prefs.followMouse,
                      })
                    }
                    className="size-3.5 accent-accent"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between text-[11px]">
                  <span>跟随鼠标跑动</span>
                  <input
                    type="checkbox"
                    checked={prefs.followMouse}
                    onChange={(e) => {
                      const on = e.target.checked
                      persist({
                        ...prefs,
                        followMouse: on,
                        autoRoam: on ? false : prefs.autoRoam,
                      })
                      if (on) say('抓紧你啦，我去追鼠标咯！✨')
                    }}
                    className="size-3.5 accent-accent"
                  />
                </label>
              </div>

              <label className="mb-2.5 block text-[11px]">
                <span className="mb-1 flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">速度</span>
                  <strong className="text-accent tabular-nums">
                    {prefs.speed.toFixed(1)}×
                  </strong>
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={1.8}
                  step={0.1}
                  value={prefs.speed}
                  onChange={(e) =>
                    persist({ ...prefs, speed: Number(e.target.value) })
                  }
                  className="w-full accent-accent"
                />
              </label>

              <label className="mb-3 block text-[11px]">
                <span className="mb-1 flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400">大小</span>
                  <strong className="text-accent tabular-nums">
                    {prefs.size}px
                  </strong>
                </span>
                <input
                  type="range"
                  min={96}
                  max={190}
                  step={2}
                  value={prefs.size}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value)
                    posRef.current.y = clamp(
                      posRef.current.y + (prefs.size - nextSize),
                      4,
                      window.innerHeight - nextSize - 4,
                    )
                    applyTransform()
                    persist({ ...prefs, size: nextSize })
                  }}
                  className="w-full accent-accent"
                />
              </label>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={resetCorner}
                  className="rounded-lg border border-zinc-200/80 py-1.5 text-[11px] hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  回到角落
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanelOpen(false)
                    persist({ ...prefs, hidden: true })
                  }}
                  className="rounded-lg border border-zinc-200/80 py-1.5 text-[11px] hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  收起
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
