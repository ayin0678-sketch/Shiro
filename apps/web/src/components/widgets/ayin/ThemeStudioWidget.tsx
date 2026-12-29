'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import { IconCheck, IconEyeOff, IconPalette, IconSparkles } from './AyinIcons'

type SiteStyle = 'shiro' | 'paper' | 'ink' | 'swiss'
type AccentId = 'miku' | 'sakura' | 'violet' | 'amber' | 'emerald'

const ACCENTS: { id: AccentId; label: string; hex: string }[] = [
  { id: 'miku', label: '初音青', hex: '#33a6b8' },
  { id: 'sakura', label: '樱花粉', hex: '#ec4899' },
  { id: 'violet', label: '暮光紫', hex: '#8b5cf6' },
  { id: 'amber', label: '落日琥珀', hex: '#d97706' },
  { id: 'emerald', label: '森系翡翠', hex: '#10b981' },
]

const STYLES: { id: SiteStyle; label: string; hint: string }[] = [
  { id: 'shiro', label: 'Shiro 清透', hint: '默认雪白通透' },
  { id: 'paper', label: '暖纸手账', hint: '温润米白纸纹' },
  { id: 'ink', label: '水墨枝桠', hint: '动态单色枝影' },
  { id: 'swiss', label: '瑞士极简', hint: '锐利几何杂志' },
]

const ACCENT_KEY = 'ayin-accent-palette-v1'

export const ThemeStudioWidget = () => {
  const [open, setOpen] = useState(false)
  const [accent, setAccent] = useState<AccentId>('miku')
  const [siteStyle, setSiteStyle] = useState<SiteStyle>('shiro')
  const [font, setFont] = useState<'sans' | 'serif'>('sans')
  const [fontSize, setFontSize] = useState<'md' | 'lg' | 'xl'>('md')
  const [zen, setZen] = useState(false)

  // Hydrate saved preferences cleanly on client
  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem(ACCENT_KEY) as AccentId | null
      const found = ACCENTS.find((a) => a.id === savedAccent)
      if (found) {
        setAccent(found.id)
        document.documentElement.style.setProperty('--color-accent', found.hex)
      }
      const st = localStorage.getItem('ayin-site-style') as SiteStyle | null
      if (st && STYLES.some((s) => s.id === st)) {
        setSiteStyle(st)
      }
      const f = localStorage.getItem('ayin-reader-font')
      if (f === 'serif' || f === 'sans') setFont(f)
      const sz = localStorage.getItem('ayin-reader-fontsize')
      if (sz === 'md' || sz === 'lg' || sz === 'xl') setFontSize(sz)
    } catch {}
  }, [])

  // Listen to open studio & Zen toggle events
  useEffect(() => {
    const onOpenStudio = () => setOpen((v) => !v)
    const onZenToggle = () => {
      setZen((prev) => {
        const next = !prev
        if (next) document.documentElement.setAttribute('data-ayin-zen', 'true')
        else document.documentElement.removeAttribute('data-ayin-zen')
        return next
      })
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && zen) {
        setZen(false)
        document.documentElement.removeAttribute('data-ayin-zen')
      }
    }
    window.addEventListener('ayin:studio-toggle', onOpenStudio)
    window.addEventListener('ayin:zen-toggle', onZenToggle)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:studio-toggle', onOpenStudio)
      window.removeEventListener('ayin:zen-toggle', onZenToggle)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [zen])

  // Subtle Browser Tab-Title Visibility Easter Egg
  useEffect(() => {
    let savedTitle = document.title
    let restoreTimer: number | null = null

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        savedTitle = document.title
        document.title = '等你回来 · ayin 的数字花园'
      } else {
        document.title = '欢迎回来 · ayin'
        if (restoreTimer) window.clearTimeout(restoreTimer)
        restoreTimer = window.setTimeout(() => {
          document.title = savedTitle
        }, 1400)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      if (restoreTimer) window.clearTimeout(restoreTimer)
    }
  }, [])

  const applyAccent = (item: (typeof ACCENTS)[number]) => {
    setAccent(item.id)
    document.documentElement.style.setProperty('--color-accent', item.hex)
    try {
      localStorage.setItem(ACCENT_KEY, item.id)
    } catch {}
    window.dispatchEvent(
      new CustomEvent('ayin:toast', { detail: `主题色已切换 · ${item.label}` }),
    )
  }

  const applyStyle = (id: SiteStyle) => {
    setSiteStyle(id)
    document.documentElement.setAttribute('data-ayin-style', id)
    try {
      localStorage.setItem('ayin-site-style', id)
    } catch {}
    const meta = STYLES.find((s) => s.id === id)
    window.dispatchEvent(
      new CustomEvent('ayin:toast', {
        detail: `全站风格已切换 · ${meta?.label || id}`,
      }),
    )
  }

  const applyFont = (next: 'sans' | 'serif') => {
    setFont(next)
    document.documentElement.setAttribute('data-ayin-font', next)
    try {
      localStorage.setItem('ayin-reader-font', next)
    } catch {}
  }

  const applyFontSize = (next: 'md' | 'lg' | 'xl') => {
    setFontSize(next)
    document.documentElement.setAttribute('data-ayin-fontsize', next)
    try {
      localStorage.setItem('ayin-reader-fontsize', next)
    } catch {}
  }

  const toggleZen = () => {
    const next = !zen
    setZen(next)
    if (next) {
      document.documentElement.setAttribute('data-ayin-zen', 'true')
      setOpen(false)
    } else {
      document.documentElement.removeAttribute('data-ayin-zen')
    }
  }

  return (
    <>
      {/* Minimal Exit Pill when Zen Reading Mode is active */}
      {zen && (
        <button
          type="button"
          onClick={toggleZen}
          className="fixed top-5 right-5 z-[85] inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-zinc-700 shadow-lg backdrop-blur-md transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
        >
          <IconEyeOff className="size-3.5 text-accent" />
          <span>退出禅模式 (ESC)</span>
        </button>
      )}

      {/* Floating Appearance & Reading Studio Panel */}
      {open && (
        <div
          className="fixed top-20 right-4 z-[65] w-[296px] rounded-2xl border border-zinc-200/85 bg-white/94 p-4 shadow-2xl backdrop-blur-xl select-none dark:border-zinc-700/85 dark:bg-zinc-900/94"
          role="region"
          aria-label="外观与阅读工坊"
        >
          <div className="mb-3.5 flex items-center justify-between border-b border-zinc-100 pb-2.5 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
              <IconPalette className="size-4 text-accent" />
              <span>外观与阅读工坊</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="关闭外观工坊"
              className="text-base leading-none text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              ×
            </button>
          </div>

          {/* 1. Accent Swatches */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
              <span>全站主题强调色</span>
              <span className="font-mono text-[10px] text-accent">
                {ACCENTS.find((a) => a.id === accent)?.label}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              {ACCENTS.map((item) => {
                const active = accent === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyAccent(item)}
                    title={item.label}
                    aria-label={item.label}
                    className={clsx(
                      'flex size-9 items-center justify-center rounded-full text-white transition-transform hover:scale-105',
                      active &&
                        'ring-2 ring-zinc-400/70 ring-offset-2 dark:ring-offset-zinc-900',
                    )}
                    style={{ backgroundColor: item.hex }}
                  >
                    {active && <IconCheck className="size-4" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Site Atmosphere Style */}
          <div className="mb-4">
            <div className="mb-2 text-[11px] text-zinc-400">全站气质风格</div>
            <div className="grid grid-cols-2 gap-1.5">
              {STYLES.map((st) => {
                const active = siteStyle === st.id
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => applyStyle(st.id)}
                    className={clsx(
                      'rounded-xl border px-2.5 py-2 text-left transition',
                      active
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-zinc-200/80 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-300',
                    )}
                  >
                    <div className="text-[11.5px] font-medium">{st.label}</div>
                    <div className="mt-0.5 text-[9.5px] opacity-65">
                      {st.hint}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Reader Font & Size */}
          <div className="mb-4 grid grid-cols-2 gap-2">
            <div>
              <div className="mb-1.5 text-[11px] text-zinc-400">正文字体</div>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-200/80 p-0.5 text-[11px] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => applyFont('sans')}
                  className={clsx(
                    'rounded-lg py-1 transition',
                    font === 'sans'
                      ? 'bg-accent/15 font-medium text-accent'
                      : 'text-zinc-500',
                  )}
                >
                  黑体
                </button>
                <button
                  type="button"
                  onClick={() => applyFont('serif')}
                  className={clsx(
                    'rounded-lg py-1 font-serif transition',
                    font === 'serif'
                      ? 'bg-accent/15 font-medium text-accent'
                      : 'text-zinc-500',
                  )}
                >
                  衬线
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11px] text-zinc-400">阅读字号</div>
              <div className="grid grid-cols-3 gap-0.5 rounded-xl border border-zinc-200/80 p-0.5 text-[11px] dark:border-zinc-800">
                {(['md', 'lg', 'xl'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => applyFontSize(sz)}
                    className={clsx(
                      'rounded-lg py-1 transition',
                      fontSize === sz
                        ? 'bg-accent/15 font-medium text-accent'
                        : 'text-zinc-500',
                    )}
                  >
                    {sz === 'md' ? '标准' : sz === 'lg' ? '大' : '超大'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Zen Reading Mode */}
          <button
            type="button"
            onClick={toggleZen}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            <IconSparkles className="size-3.5" />
            <span>{zen ? '退出专注禅模式' : '开启无干扰禅阅读模式'}</span>
          </button>
        </div>
      )}
    </>
  )
}
