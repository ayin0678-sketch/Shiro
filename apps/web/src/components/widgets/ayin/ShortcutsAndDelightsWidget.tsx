'use client'

import { useEffect, useRef, useState } from 'react'

import { IconSparkles } from './AyinIcons'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  decay: number
  color: string
}

const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
]

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['Ctrl', 'J'], label: '打开快捷命令控制台' },
  { keys: ['Ctrl', 'K'], label: '全站文章与手记搜索' },
  { keys: ['~'], label: '呼出交互式终端 CLI' },
  { keys: ['O'], label: '抽一支今日御神签' },
  { keys: ['N'], label: '滑出灵感草稿纸' },
  { keys: ['F'], label: '进入全屏翻页时钟屏保' },
  { keys: ['V'], label: '进入黑胶沉浸听歌室' },
  { keys: ['D'], label: '明暗主题涟漪切换' },
  { keys: ['G', 'T'], label: '平滑回到页面顶部' },
  { keys: ['?'], label: '查看本快捷键总览' },
  { keys: ['Shift', '右键'], label: '调用浏览器原生菜单' },
  { keys: ['ESC'], label: '关闭弹窗 / 退出禅模式' },
]

const SPARKLE_KEY = 'ayin-click-sparkle-v1'

/**
 * Unified Micro-Delights Controller:
 * 1) `?` Keyboard Shortcuts Cheatsheet Modal + `G then T` Go-Top shortcut
 * 2) Konami Code secret celebration confetti burst
 * 3) Zero-idle-CPU accent-colored Click Sparkle Canvas (toggleable via Theme Studio)
 */
export const ShortcutsAndDelightsWidget = () => {
  const [helpOpen, setHelpOpen] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number | null>(null)
  const sparkleEnabledRef = useRef(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SPARKLE_KEY)
      if (saved === 'false') sparkleEnabledRef.current = false
    } catch {}

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const resize = () => {
      if (!canvas) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const render = () => {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      const list = particlesRef.current
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.06
        p.alpha -= p.decay
        if (p.alpha <= 0) {
          list.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(render)
      } else {
        rafRef.current = null
      }
    }

    const spawnBurst = (x: number, y: number, count: number, spread = 2.6) => {
      if (reduced || !canvas || !ctx) return
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim() || '#33a6b8'
      const palette = [accent, '#f472b6', '#38bdf8', '#fbbf24']
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
        const speed = 1 + Math.random() * spread
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (count > 20 ? 2.5 : 0.4),
          size: count > 20 ? 2.5 + Math.random() * 2.5 : 1.5 + Math.random() * 1.6,
          alpha: 0.85,
          decay: count > 20 ? 0.012 + Math.random() * 0.01 : 0.028 + Math.random() * 0.015,
          color: count > 20 ? palette[i % palette.length] : accent,
        })
      }
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(render)
      }
    }

    const onClick = (e: MouseEvent) => {
      if (!sparkleEnabledRef.current) return
      spawnBurst(e.clientX, e.clientY, 8, 2.2)
    }

    const onSparkleToggle = () => {
      const next = !sparkleEnabledRef.current
      sparkleEnabledRef.current = next
      try {
        localStorage.setItem(SPARKLE_KEY, String(next))
      } catch {}
      window.dispatchEvent(
        new CustomEvent('ayin:toast', {
          detail: next ? '点击微光特效已开启' : '点击微光特效已关闭',
        }),
      )
    }

    const onShortcutsOpen = () => setHelpOpen((v) => !v)

    // Keyboard shortcuts (`?`, `G then T`, Konami Code)
    let konamiIdx = 0
    let lastGTime = 0

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === KONAMI[konamiIdx]) {
        konamiIdx += 1
        if (konamiIdx === KONAMI.length) {
          konamiIdx = 0
          spawnBurst(window.innerWidth * 0.35, window.innerHeight * 0.4, 36, 5.5)
          spawnBurst(window.innerWidth * 0.65, window.innerHeight * 0.4, 36, 5.5)
          window.dispatchEvent(
            new CustomEvent('ayin:toast', {
              detail: 'Konami 隐藏彩蛋已解锁 · 祝你欧气满满！',
            }),
          )
        }
      } else {
        konamiIdx = 0
      }

      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (isInput) return

      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        setHelpOpen((v) => !v)
        return
      }
      if (e.key === 'Escape') {
        setHelpOpen(false)
        return
      }
      if (key === 'g' && !e.ctrlKey && !e.metaKey) {
        lastGTime = Date.now()
      } else if (key === 't' && Date.now() - lastGTime < 900) {
        lastGTime = 0
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    window.addEventListener('resize', resize)
    document.addEventListener('click', onClick)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('ayin:sparkle-toggle', onSparkleToggle)
    window.addEventListener('ayin:shortcuts-open', onShortcutsOpen)
    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('click', onClick)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('ayin:sparkle-toggle', onSparkleToggle)
      window.removeEventListener('ayin:shortcuts-open', onShortcutsOpen)
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90]"
      />

      {helpOpen && (
        <div
          className="fixed inset-0 z-[82] flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-sm"
          onClick={() => setHelpOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="全站快捷键总览"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-zinc-200/90 bg-white/95 p-5 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                <IconSparkles className="size-4 text-accent" />
                <span>全站快捷键总览</span>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="关闭快捷键面板"
                className="text-lg leading-none text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                ×
              </button>
            </div>

            <div className="space-y-2.5">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-zinc-600 dark:text-zinc-300">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1">
                    {item.keys.map((k) => (
                      <kbd
                        key={k}
                        className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10.5px] text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-dashed border-zinc-200 pt-3 text-center font-mono text-[10px] text-zinc-400 dark:border-zinc-800">
              彩蛋提示：试试方向键 ↑↑↓↓←→←→BA
            </div>
          </div>
        </div>
      )}
    </>
  )
}
