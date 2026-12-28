'use client'

import clsx from 'clsx'
import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

type PetMotion = 'walk' | 'peek' | 'run'
type PetMode = 'animated' | 'static'

interface PetState {
  size: number
  speed: number
  auto: boolean
  mode: PetMode
  hidden: boolean
  position: { x: number; y: number } | null
}

const STORAGE_KEY = 'ayin-hoshi-pet-v1'
const SPEECHES = [
  '摸摸头～',
  '今天也要开心呀 ♡',
  '喵呜～',
  '欢迎来到 ayin 的小窝呀 ✨',
  '要不要一起听首歌发发呆？',
]

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val))

export const HoshiPetWidget = () => {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [motion, setMotion] = useState<PetMotion>('walk')
  const [direction, setDirection] = useState<-1 | 1>(-1)
  const [panelOpen, setPanelOpen] = useState(false)
  const [speech, setSpeech] = useState('')
  const [speechVisible, setSpeechVisible] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [footprints, setFootprints] = useState<number[]>([])
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)

  const [state, setState] = useState<PetState>({
    size: 136,
    speed: 1,
    auto: true,
    mode: 'animated',
    hidden: false,
    position: null,
  })

  const stateRef = useRef(state)
  const motionRef = useRef<PetMotion>(motion)
  const dirRef = useRef<-1 | 1>(direction)
  const posRef = useRef(pos)
  const panelRef = useRef(panelOpen)
  const velRef = useRef(0)
  const nextMotionRef = useRef(0)
  const manualUntilRef = useRef(0)
  const footTimerRef = useRef(0)
  const speechTimerRef = useRef<number | null>(null)
  const dragRef = useRef<{
    id: number
    startX: number
    startY: number
    x: number
    y: number
    moved: boolean
  } | null>(null)

  stateRef.current = state
  motionRef.current = motion
  dirRef.current = direction
  posRef.current = pos
  panelRef.current = panelOpen

  const persist = (next: PetState) => {
    setState(next)
    stateRef.current = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  const say = (msg: string) => {
    if (stateRef.current.hidden) return
    setSpeech(msg)
    setSpeechVisible(true)
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current)
    speechTimerRef.current = window.setTimeout(
      () => setSpeechVisible(false),
      2100,
    )
  }

  const triggerMotion = (next: PetMotion, duration = 3000) => {
    setMotion(next)
    motionRef.current = next
    velRef.current = 0
    manualUntilRef.current = next === 'peek' ? performance.now() + duration : 0
    nextMotionRef.current = performance.now() + duration + 350
  }

  useEffect(() => {
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const defaultSize = window.innerWidth <= 640 ? 116 : 138
    let saved: Partial<PetState> = {}
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}
    } catch {}

    const initState: PetState = {
      size: Number.isFinite(saved.size)
        ? clamp(Number(saved.size), 96, 200)
        : defaultSize,
      speed: Number.isFinite(saved.speed)
        ? clamp(Number(saved.speed), 0.5, 1.7)
        : 1,
      auto: typeof saved.auto === 'boolean' ? saved.auto : !reduced,
      mode:
        saved.mode === 'static' || saved.mode === 'animated'
          ? saved.mode
          : reduced
            ? 'static'
            : 'animated',
      hidden: Boolean(saved.hidden),
      position:
        saved.position &&
        Number.isFinite(saved.position.x) &&
        Number.isFinite(saved.position.y)
          ? saved.position
          : null,
    }

    const initX = initState.position
      ? clamp(initState.position.x, 4, window.innerWidth - initState.size - 4)
      : window.innerWidth - initState.size - 18
    const initY = initState.position
      ? clamp(initState.position.y, 4, window.innerHeight - initState.size - 4)
      : window.innerHeight - initState.size - 12

    setState(initState)
    stateRef.current = initState
    setPos({ x: initX, y: initY })
    posRef.current = { x: initX, y: initY }
    nextMotionRef.current = performance.now() + 3600
    setReady(true)

    const onResize = () => {
      const s = stateRef.current
      const nx = clamp(
        posRef.current.x,
        4,
        Math.max(4, window.innerWidth - s.size - 4),
      )
      const ny = clamp(
        posRef.current.y,
        4,
        Math.max(4, window.innerHeight - s.size - 4),
      )
      posRef.current = { x: nx, y: ny }
      setPos({ x: nx, y: ny })
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    let lastTime = performance.now()
    const tick = (time: number) => {
      const dt = Math.min(0.05, Math.max(0, (time - lastTime) / 1000))
      lastTime = time
      const s = stateRef.current
      if (
        !dragRef.current &&
        !panelRef.current &&
        !s.hidden &&
        s.auto &&
        s.mode === 'animated' &&
        !document.hidden
      ) {
        if (time >= nextMotionRef.current && time >= manualUntilRef.current) {
          if (motionRef.current === 'peek') {
            const nextDir: -1 | 1 = Math.random() < 0.5 ? -1 : 1
            dirRef.current = nextDir
            setDirection(nextDir)
            triggerMotion(
              Math.random() < 0.25 ? 'run' : 'walk',
              2800 + Math.random() * 2800,
            )
          } else {
            triggerMotion('peek', 1600 + Math.random() * 1400)
          }
        }

        let target =
          motionRef.current === 'peek' || time < manualUntilRef.current
            ? 0
            : dirRef.current *
              38 *
              s.speed *
              (motionRef.current === 'run' ? 1.35 : 1)

        if (
          (posRef.current.x >= window.innerWidth - s.size - 16 && target > 0) ||
          (posRef.current.x <= 12 && target < 0)
        ) {
          const flipped: -1 | 1 = dirRef.current === 1 ? -1 : 1
          dirRef.current = flipped
          setDirection(flipped)
          target *= -1
        }

        velRef.current += (target - velRef.current) * Math.min(1, dt * 4.5)
        const prevX = posRef.current.x
        const nextX = clamp(
          prevX + velRef.current * dt,
          4,
          Math.max(4, window.innerWidth - s.size - 4),
        )
        if (Math.abs(nextX - prevX) > 0.05) {
          posRef.current = { x: nextX, y: posRef.current.y }
          if (rootRef.current) {
            rootRef.current.style.left = `${Math.round(nextX)}px`
          }
          footTimerRef.current += dt
          if (footTimerRef.current > 0.55) {
            footTimerRef.current = 0
            const fid = Date.now() + Math.random()
            setFootprints((prev) => [...prev.slice(-3), fid])
            window.setTimeout(() => {
              setFootprints((prev) => prev.filter((item) => item !== fid))
            }, 1300)
          }
        }
      }
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  if (!ready) return null

  const currentWidth = state.hidden ? 52 : state.size
  const currentHeight = state.hidden ? 52 : state.size

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: posRef.current.x,
      y: posRef.current.y,
      moved: false,
    }
    velRef.current = 0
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
    const nx = clamp(drag.x + dx, 4, window.innerWidth - state.size - 4)
    const ny = clamp(drag.y + dy, 4, window.innerHeight - state.size - 4)
    posRef.current = { x: nx, y: ny }
    setPos({ x: nx, y: ny })
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    const moved = drag.moved
    dragRef.current = null
    setIsDragging(false)
    if (moved) {
      persist({ ...state, position: { ...posRef.current } })
      triggerMotion('peek', 1500)
      say('把我放在这里啦～')
    } else {
      triggerMotion('peek', 2200)
      say(SPEECHES[Math.floor(Math.random() * SPEECHES.length)])
    }
  }

  const resetCorner = () => {
    const nx = window.innerWidth - state.size - 18
    const ny = window.innerHeight - state.size - 12
    posRef.current = { x: nx, y: ny }
    setPos({ x: nx, y: ny })
    dirRef.current = -1
    setDirection(-1)
    persist({ ...state, position: null })
    triggerMotion('walk')
    say('回到角落啦～')
  }

  return (
    <div
      ref={rootRef}
      id="hoshi-pet"
      style={{
        left: `${Math.round(pos.x)}px`,
        top: `${Math.round(pos.y)}px`,
        width: `${currentWidth}px`,
        height: `${currentHeight}px`,
      }}
      className="pointer-events-none fixed z-40 select-none"
      aria-label="猫耳桌宠"
    >
      {state.hidden ? (
        <button
          type="button"
          onClick={() => {
            persist({ ...state, hidden: false })
            say('我回来啦～')
          }}
          title="唤出桌宠"
          aria-label="唤出桌宠"
          className="pointer-events-auto size-[52px] overflow-hidden rounded-full border border-purple-200 bg-white/95 p-1 shadow-[0_6px_18px_rgba(155,127,169,0.35)] transition hover:scale-105 dark:border-zinc-700 dark:bg-zinc-900/95"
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
              'pointer-events-none absolute -top-9 left-1/2 w-max max-w-[210px] -translate-x-1/2 rounded-lg border border-pink-200/80 bg-white/95 px-3 py-1.5 text-xs text-purple-900 shadow-lg backdrop-blur-md transition-all duration-200 dark:border-purple-800/70 dark:bg-zinc-900/95 dark:text-purple-200',
              speechVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-1.5 opacity-0',
            )}
          >
            {speech}
          </div>

          {/* Interactive Pet Body */}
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
                triggerMotion('peek', 2200)
                say(SPEECHES[Math.floor(Math.random() * SPEECHES.length)])
              }
            }}
            className={clsx(
              'pointer-events-auto absolute inset-0 touch-none outline-none',
              isDragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
          >
            {/* Soft shadow */}
            <div
              className="absolute bottom-[3%] left-1/4 h-[7%] w-1/2 rounded-full bg-purple-900/25 blur-[4px] dark:bg-black/45"
              aria-hidden="true"
            />

            {/* Character sprite */}
            <div
              className="absolute inset-0 transition-transform duration-200"
              style={{ transform: `scaleX(${direction})` }}
            >
              <img
                src="/pet/hoshi-pet.png"
                alt="猫耳桌宠"
                draggable={false}
                className={clsx(
                  'pointer-events-none size-full object-contain object-bottom drop-shadow-[0_4px_10px_rgba(92,70,120,0.18)]',
                  state.mode === 'static' && 'ayin-pet-bob',
                  state.mode === 'animated' &&
                    motion === 'walk' &&
                    'ayin-pet-walk',
                  state.mode === 'animated' &&
                    motion === 'run' &&
                    'ayin-pet-run',
                  state.mode === 'animated' &&
                    motion === 'peek' &&
                    'ayin-pet-peek',
                )}
              />
            </div>

            {/* Sparkle footprints */}
            {footprints.map((fid) => (
              <span
                key={fid}
                className="ayin-pet-footprint pointer-events-none absolute bottom-2 left-1/2 text-xs text-purple-400"
              >
                ✧
              </span>
            ))}
          </div>

          {/* Settings Gear Button */}
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label="打开桌宠设置"
            title="桌宠设置"
            className="pointer-events-auto absolute -right-1 bottom-1 z-[2] flex size-7 items-center justify-center rounded-full border border-purple-200/80 bg-white/95 text-purple-700 shadow-md transition hover:scale-105 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-purple-300"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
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

          {/* Settings Panel */}
          {panelOpen && (
            <div className="pointer-events-auto absolute right-0 bottom-full mb-2 w-[228px] rounded-xl border border-purple-200/80 bg-white/95 p-3.5 text-xs text-slate-700 shadow-xl backdrop-blur-xl dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-200">
              <div className="mb-2.5 flex items-center justify-between border-b border-purple-100 pb-2 dark:border-zinc-800">
                <strong className="text-sm font-semibold">猫耳桌宠</strong>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="text-base leading-none text-slate-400 hover:text-slate-600"
                >
                  ×
                </button>
              </div>

              <div className="mb-1 text-[11px] font-semibold text-slate-400">
                动作
              </div>
              <div className="mb-2.5 grid grid-cols-3 gap-1">
                {(
                  [
                    ['walk', '散步'],
                    ['peek', '探头'],
                    ['run', '小跑'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      triggerMotion(m, m === 'peek' ? 2400 : 3200)
                      if (m === 'run') say('冲呀！✨')
                    }}
                    className={clsx(
                      'rounded-md border py-1.5 text-[11px] transition',
                      motion === m
                        ? 'border-purple-400 bg-purple-50 font-semibold text-purple-700 dark:border-purple-500 dark:bg-purple-950/60 dark:text-purple-200'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mb-1 text-[11px] font-semibold text-slate-400">
                动画方式
              </div>
              <div className="mb-2.5 grid grid-cols-2 gap-1">
                {(
                  [
                    ['animated', '动态'],
                    ['static', '静态'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => persist({ ...state, mode: m })}
                    className={clsx(
                      'rounded-md border py-1.5 text-[11px] transition',
                      state.mode === m
                        ? 'border-purple-400 bg-purple-50 font-semibold text-purple-700 dark:border-purple-500 dark:bg-purple-950/60 dark:text-purple-200'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="mb-2.5 flex items-center justify-between text-[11px]">
                <span>自主散步</span>
                <input
                  type="checkbox"
                  checked={state.auto}
                  onChange={(e) =>
                    persist({ ...state, auto: e.target.checked })
                  }
                  className="size-4 accent-purple-500"
                />
              </label>

              <label className="mb-2.5 block text-[11px]">
                <span className="mb-1 flex justify-between">
                  <span>速度</span>
                  <strong className="text-purple-600 dark:text-purple-300">
                    {state.speed.toFixed(1)}×
                  </strong>
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={1.7}
                  step={0.1}
                  value={state.speed}
                  onChange={(e) =>
                    persist({ ...state, speed: Number(e.target.value) })
                  }
                  className="w-full accent-purple-500"
                />
              </label>

              <label className="mb-3 block text-[11px]">
                <span className="mb-1 flex justify-between">
                  <span>大小</span>
                  <strong className="text-purple-600 dark:text-purple-300">
                    {state.size}px
                  </strong>
                </span>
                <input
                  type="range"
                  min={96}
                  max={200}
                  step={2}
                  value={state.size}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value)
                    const ny = clamp(
                      posRef.current.y + (state.size - nextSize),
                      4,
                      window.innerHeight - nextSize - 4,
                    )
                    posRef.current = { x: posRef.current.x, y: ny }
                    setPos({ x: posRef.current.x, y: ny })
                    persist({ ...state, size: nextSize })
                  }}
                  className="w-full accent-purple-500"
                />
              </label>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={resetCorner}
                  className="rounded-md border border-slate-200 py-1.5 text-[11px] hover:bg-slate-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  回到角落
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanelOpen(false)
                    persist({ ...state, hidden: true })
                  }}
                  className="rounded-md border border-slate-200 py-1.5 text-[11px] hover:bg-slate-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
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
