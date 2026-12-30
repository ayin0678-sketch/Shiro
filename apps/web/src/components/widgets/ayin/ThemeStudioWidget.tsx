'use client'

import clsx from 'clsx'
import { useTheme } from 'next-themes'
import type { ChangeEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import {
  IconCheck,
  IconDownload,
  IconEyeOff,
  IconMoon,
  IconPalette,
  IconSparkles,
  IconSun,
} from './AyinIcons'
import { ATMOSPHERE_KEY, type AtmosphereMode } from './WeatherAtmosphereCanvas'

type SiteStyle = 'shiro' | 'paper' | 'ink' | 'sakura' | 'starlight' | 'swiss'
type AccentId = 'miku' | 'sakura' | 'violet' | 'amber' | 'emerald' | 'custom'

const ACCENTS: { id: Exclude<AccentId, 'custom'>; label: string; hex: string; hue: number }[] = [
  { id: 'miku', label: '初音青', hex: '#33a6b8', hue: 205 },
  { id: 'sakura', label: '樱花粉', hex: '#ec4899', hue: 350 },
  { id: 'violet', label: '暮光紫', hex: '#8b5cf6', hue: 285 },
  { id: 'amber', label: '落日琥珀', hex: '#d97706', hue: 55 },
  { id: 'emerald', label: '森系翡翠', hex: '#10b981', hue: 162 },
]

const STYLES: { id: SiteStyle; label: string; hint: string }[] = [
  { id: 'shiro', label: 'Shiro 清透', hint: '默认雪白通透' },
  { id: 'paper', label: '暖纸手账', hint: '温润米白纸纹' },
  { id: 'ink', label: '水墨枝桠', hint: 'Antfu 动态枝影' },
  { id: 'sakura', label: '樱花浮梦', hint: 'Sakurairo 柔粉氛围' },
  { id: 'starlight', label: '星夜幻境', hint: 'Mizuki 暮光靛蓝' },
  { id: 'swiss', label: '瑞士极简', hint: '锐利几何杂志' },
]

const ACCENT_KEY = 'ayin-accent-palette-v1'
const HUE_KEY = 'ayin-accent-hue-v1'
const AUTO_DUSK_KEY = 'ayin-auto-dusk-v1'

export const ThemeStudioWidget = () => {
  const { resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [accent, setAccent] = useState<AccentId>('miku')
  const [hue, setHue] = useState<number>(205)
  const [siteStyle, setSiteStyle] = useState<SiteStyle>('shiro')
  const [font, setFont] = useState<'sans' | 'serif'>('sans')
  const [fontSize, setFontSize] = useState<'md' | 'lg' | 'xl'>('md')
  const [zen, setZen] = useState(false)
  const [autoDusk, setAutoDusk] = useState(false)
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('off')
  const [syncingWeather, setSyncingWeather] = useState(false)
  const importInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem(ACCENT_KEY) as AccentId | null
      const savedHue = Number(localStorage.getItem(HUE_KEY))
      if (savedAccent === 'custom' && Number.isFinite(savedHue)) {
        setAccent('custom')
        setHue(savedHue)
        document.documentElement.style.setProperty(
          '--color-accent',
          `oklch(0.65 0.15 ${savedHue})`,
        )
      } else {
        const found = ACCENTS.find((a) => a.id === savedAccent)
        if (found) {
          setAccent(found.id)
          setHue(found.hue)
          document.documentElement.style.setProperty('--color-accent', found.hex)
        }
      }
      const st = localStorage.getItem('ayin-site-style') as SiteStyle | null
      if (st && STYLES.some((s) => s.id === st)) {
        setSiteStyle(st)
      }
      const f = localStorage.getItem('ayin-reader-font')
      if (f === 'serif' || f === 'sans') setFont(f)
      const sz = localStorage.getItem('ayin-reader-fontsize')
      if (sz === 'md' || sz === 'lg' || sz === 'xl') setFontSize(sz)
      const atm = localStorage.getItem(ATMOSPHERE_KEY) as AtmosphereMode | null
      if (atm && ['off', 'sakura', 'rain', 'snow', 'meteor'].includes(atm)) {
        setAtmosphere(atm)
      }
      if (localStorage.getItem(AUTO_DUSK_KEY) === 'true') {
        setAutoDusk(true)
        const h = new Date().getHours()
        setTheme(h >= 6 && h < 19 ? 'light' : 'dark')
      }
    } catch {}
  }, [setTheme])

  const triggerThemeRipple = (originX?: number, originY?: number) => {
    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
    const x =
      typeof originX === 'number' && Number.isFinite(originX)
        ? originX
        : window.innerWidth / 2
    const y =
      typeof originY === 'number' && Number.isFinite(originY)
        ? originY
        : window.innerHeight / 2
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }

    if (reduced || !doc.startViewTransition) {
      setTheme(nextTheme)
      return
    }

    try {
      const transition = doc.startViewTransition(() => {
        setTheme(nextTheme)
      })
      void transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 460,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
    } catch {
      setTheme(nextTheme)
    }
  }

  useEffect(() => {
    const onOpenStudio = () => setOpen((v) => !v)
    const onThemeRipple = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail
      triggerThemeRipple(detail?.x, detail?.y)
    }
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
        return
      }
      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (
        !isInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'd'
      ) {
        e.preventDefault()
        triggerThemeRipple()
      }
    }
    window.addEventListener('ayin:studio-toggle', onOpenStudio)
    window.addEventListener('ayin:theme-ripple', onThemeRipple)
    window.addEventListener('ayin:zen-toggle', onZenToggle)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:studio-toggle', onOpenStudio)
      window.removeEventListener('ayin:theme-ripple', onThemeRipple)
      window.removeEventListener('ayin:zen-toggle', onZenToggle)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [zen, resolvedTheme])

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
    setHue(item.hue)
    document.documentElement.style.setProperty('--color-accent', item.hex)
    try {
      localStorage.setItem(ACCENT_KEY, item.id)
      localStorage.setItem(HUE_KEY, String(item.hue))
    } catch {}
    window.dispatchEvent(
      new CustomEvent('ayin:toast', { detail: `主题色已切换 · ${item.label}` }),
    )
  }

  const applyCustomHue = (nextHue: number) => {
    setHue(nextHue)
    setAccent('custom')
    document.documentElement.style.setProperty(
      '--color-accent',
      `oklch(0.65 0.15 ${nextHue})`,
    )
    try {
      localStorage.setItem(ACCENT_KEY, 'custom')
      localStorage.setItem(HUE_KEY, String(nextHue))
    } catch {}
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

  const applyAtmosphere = (next: AtmosphereMode, toastLabel?: string) => {
    setAtmosphere(next)
    try {
      localStorage.setItem(ATMOSPHERE_KEY, next)
    } catch {}
    window.dispatchEvent(
      new CustomEvent('ayin:atmosphere-set', { detail: next }),
    )
    const names: Record<AtmosphereMode, string> = {
      off: '已关闭天象粒子',
      sakura: '樱瓣微雨',
      rain: '静谧细雨',
      snow: '冬日飘雪',
      meteor: '极夜流星',
    }
    window.dispatchEvent(
      new CustomEvent('ayin:toast', {
        detail: toastLabel || `氛围天象 · ${names[next]}`,
      }),
    )
  }

  const syncLocalWeatherAtmosphere = async () => {
    setSyncingWeather(true)
    try {
      const res = await fetch('https://wttr.in/?format=j1')
      const data = await res.json()
      const desc = String(
        data?.current_condition?.[0]?.weatherDesc?.[0]?.value || '',
      ).toLowerCase()
      const hour = new Date().getHours()
      if (desc.includes('snow') || desc.includes('ice')) {
        applyAtmosphere('snow', '已同步当地雪景 · 飘雪模式')
      } else if (
        desc.includes('rain') ||
        desc.includes('drizzle') ||
        desc.includes('shower')
      ) {
        applyAtmosphere('rain', '已同步当地雨景 · 细雨模式')
      } else if (hour >= 19 || hour < 6) {
        applyAtmosphere('meteor', '夜空晴朗 · 已切换极夜流星')
      } else {
        applyAtmosphere('sakura', '晴空微风 · 已切换樱瓣飘落')
      }
    } catch {
      const hour = new Date().getHours()
      applyAtmosphere(hour >= 19 || hour < 6 ? 'meteor' : 'sakura')
    } finally {
      setSyncingWeather(false)
    }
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

  const toggleAutoDusk = () => {
    const next = !autoDusk
    setAutoDusk(next)
    try {
      localStorage.setItem(AUTO_DUSK_KEY, String(next))
    } catch {}
    if (next) {
      const h = new Date().getHours()
      setTheme(h >= 6 && h < 19 ? 'light' : 'dark')
    }
    window.dispatchEvent(
      new CustomEvent('ayin:toast', {
        detail: next ? '昼夜自动明暗已开启' : '昼夜自动明暗已关闭',
      }),
    )
  }

  const exportAllLocalData = () => {
    try {
      const snapshot: Record<string, string> = {}
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i)
        if (key && key.startsWith('ayin-')) {
          const val = localStorage.getItem(key)
          if (val !== null) snapshot[key] = val
        }
      }
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ayin-garden-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      window.dispatchEvent(
        new CustomEvent('ayin:toast', {
          detail: `已备份 ${Object.keys(snapshot).length} 项全站个人数据`,
        }),
      )
    } catch {}
  }

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'))
        if (parsed && typeof parsed === 'object') {
          let count = 0
          for (const [k, v] of Object.entries(parsed)) {
            if (k.startsWith('ayin-') && typeof v === 'string') {
              localStorage.setItem(k, v)
              count += 1
            }
          }
          window.dispatchEvent(
            new CustomEvent('ayin:toast', {
              detail: `已恢复 ${count} 项数据，刷新后生效`,
            }),
          )
        }
      } catch {
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: '备份文件格式无效' }),
        )
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <>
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

      {open && (
        <div
          className="fixed top-20 right-4 z-[65] max-h-[82vh] w-[304px] overflow-y-auto rounded-2xl border border-zinc-200/85 bg-white/94 p-4 shadow-2xl backdrop-blur-xl select-none dark:border-zinc-700/85 dark:bg-zinc-900/94"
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

          {/* 1. Accent Swatches + Fuwari 360° OKLCH Hue Slider */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
              <span>全站主题色 · 色相环</span>
              <span className="font-mono text-[10px] text-accent tabular-nums">
                {accent === 'custom'
                  ? `HUE ${hue}°`
                  : ACCENTS.find((a) => a.id === accent)?.label}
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
                      'flex size-8 items-center justify-center rounded-full text-white transition-transform hover:scale-105',
                      active &&
                        'ring-2 ring-zinc-400/70 ring-offset-2 dark:ring-offset-zinc-900',
                    )}
                    style={{ backgroundColor: item.hex }}
                  >
                    {active && <IconCheck className="size-3.5" />}
                  </button>
                )
              })}
            </div>

            <div className="mt-3">
              <input
                type="range"
                min={0}
                max={360}
                value={hue}
                onChange={(e) => applyCustomHue(Number(e.target.value))}
                aria-label="Fuwari 360度主题色相环"
                className="ayin-hue-slider w-full cursor-pointer"
              />
            </div>
          </div>

          {/* 2. 6 Site Atmosphere Styles */}
          <div className="mb-4">
            <div className="mb-2 text-[11px] text-zinc-400">
              全站气质风格（含二次元氛围）
            </div>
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

          {/* 3.5 Weather & Sky Atmosphere Particle Engine */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
              <span>全站氛围天象粒子</span>
              <button
                type="button"
                disabled={syncingWeather}
                onClick={() => void syncLocalWeatherAtmosphere()}
                className="text-[10px] font-medium text-accent hover:underline disabled:opacity-50"
              >
                {syncingWeather ? '同步中...' : '跟随本地天气'}
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: 'off', label: '关闭' },
                  { id: 'sakura', label: '樱瓣' },
                  { id: 'rain', label: '细雨' },
                  { id: 'snow', label: '飘雪' },
                  { id: 'meteor', label: '流星' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyAtmosphere(item.id)}
                  className={clsx(
                    'rounded-lg border py-1 text-[10.5px] font-medium transition',
                    atmosphere === item.id
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-zinc-200/80 text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-400',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Circular Ripple Theme Toggle + Auto Dusk + Zen Reading Mode */}
          <button
            type="button"
            onClick={(e) => triggerThemeRipple(e.clientX, e.clientY)}
            className="mb-2.5 flex w-full items-center justify-between rounded-xl border border-zinc-200/80 px-3 py-2 text-[11px] text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
          >
            <span className="inline-flex items-center gap-1.5">
              {resolvedTheme === 'dark' ? (
                <IconSun className="size-3.5 text-accent" />
              ) : (
                <IconMoon className="size-3.5 text-accent" />
              )}
              <span>
                {resolvedTheme === 'dark'
                  ? '切换浅色纸张模式（涟漪）'
                  : '切换深色暗夜模式（涟漪）'}
              </span>
            </span>
            <kbd className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-400 dark:bg-zinc-800">
              D
            </kbd>
          </button>

          <div className="mb-3 flex items-center justify-between rounded-xl border border-zinc-200/80 px-3 py-2 text-[11px] dark:border-zinc-800">
            <span className="text-zinc-600 dark:text-zinc-300">
              昼夜自动明暗 (06:00 / 19:00)
            </span>
            <input
              type="checkbox"
              checked={autoDusk}
              onChange={toggleAutoDusk}
              className="size-3.5 cursor-pointer accent-accent"
            />
          </div>

          <button
            type="button"
            onClick={toggleZen}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            <IconSparkles className="size-3.5" />
            <span>{zen ? '退出专注禅模式' : '开启无干扰禅阅读模式'}</span>
          </button>

          {/* 5. Cross-Device Personal Data Backup & Restore (.json) */}
          <div className="mt-3.5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
            <div className="mb-2 text-[10.5px] text-zinc-400">
              全站本地数据备份与跨设备恢复
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={exportAllLocalData}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-200/80 py-1.5 text-[11px] text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
              >
                <IconDownload className="size-3" />
                <span>导出备份</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-200/80 py-1.5 text-[11px] text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
              >
                <span>导入恢复</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
