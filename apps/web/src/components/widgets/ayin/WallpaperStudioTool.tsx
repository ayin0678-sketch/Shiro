'use client'

import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

import { IconDownload, IconImage, IconRefresh, IconSparkles } from './AyinIcons'

interface WallpaperPreset {
  id: string
  label: string
  base: string
  orbs: [string, string, string]
  textColor: string
}

const PRESETS: WallpaperPreset[] = [
  {
    id: 'miku-sky',
    label: '初音晴空',
    base: '#e8f7f9',
    orbs: ['#33a6b8', '#7dd3fc', '#fbcfe8'],
    textColor: '#134e5e',
  },
  {
    id: 'twilight-sakura',
    label: '暮色樱云',
    base: '#fdf2f8',
    orbs: ['#f472b6', '#a78bfa', '#fde68a'],
    textColor: '#4c1d4b',
  },
  {
    id: 'starlight-aurora',
    label: '星夜极光',
    base: '#090d1a',
    orbs: ['#39c5bb', '#6366f1', '#ec4899'],
    textColor: '#f4f4f5',
  },
  {
    id: 'warm-paper',
    label: '暖纸晨雾',
    base: '#faf6ee',
    orbs: ['#e6ccb2', '#ddb892', '#93c5fd'],
    textColor: '#3f342b',
  },
  {
    id: 'forest-mist',
    label: '森系薄光',
    base: '#edf7f2',
    orbs: ['#34d399', '#38bdf8', '#fde68a'],
    textColor: '#14453a',
  },
  {
    id: 'amber-dusk',
    label: '落日琥珀',
    base: '#1a1215',
    orbs: ['#f59e0b', '#fb7185', '#7c3aed'],
    textColor: '#fef3c7',
  },
]

function renderWallpaperToCanvas(
  canvas: HTMLCanvasElement,
  preset: WallpaperPreset,
  seed: number,
  grain: number,
  motto: string,
  showDate: boolean,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height

  // Base fill
  ctx.fillStyle = preset.base
  ctx.fillRect(0, 0, w, h)

  // Deterministic pseudo-random helper from seed
  const rand = (n: number) => {
    const x = Math.sin(seed * 97.3 + n * 43.17) * 10000
    return x - Math.floor(x)
  }

  // Soft overlapping aurora radial orbs
  preset.orbs.forEach((col, i) => {
    const cx = w * (0.15 + rand(i * 3 + 1) * 0.7)
    const cy = h * (0.15 + rand(i * 3 + 2) * 0.7)
    const radius = Math.max(w, h) * (0.48 + rand(i * 3 + 3) * 0.3)
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0, col)
    grad.addColorStop(1, 'transparent')
    ctx.save()
    ctx.globalAlpha = 0.62
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  })

  // Delicate film grain overlay
  if (grain > 0) {
    const step = w > 1000 ? 4 : 2
    const dots = Math.floor((w * h) / (step * step * 18))
    ctx.save()
    for (let i = 0; i < dots; i += 1) {
      const gx = rand(i + 100) * w
      const gy = rand(i + 4000) * h
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.22)'
      ctx.globalAlpha = (grain / 100) * 0.28
      ctx.fillRect(gx, gy, step * 0.7, step * 0.7)
    }
    ctx.restore()
  }

  // Optional editorial motto & date watermark
  if (motto.trim() || showDate) {
    const scale = Math.min(w, h) / 600
    ctx.save()
    ctx.fillStyle = preset.textColor
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    if (motto.trim()) {
      ctx.globalAlpha = 0.88
      ctx.font = `600 ${Math.round(28 * scale)}px "Noto Serif SC", Georgia, serif`
      ctx.fillText(motto.trim(), w / 2, h * 0.5)
    }
    if (showDate) {
      ctx.globalAlpha = 0.52
      ctx.font = `500 ${Math.round(13 * scale)}px ui-monospace, monospace`
      const stamp = `AYIN123.ONLINE · ${new Date().toISOString().slice(0, 10)}`
      ctx.fillText(stamp, w / 2, h * 0.92)
    }
    ctx.restore()
  }
}

export const WallpaperStudioTool = () => {
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const [presetId, setPresetId] = useState<string>(PRESETS[0].id)
  const [seed, setSeed] = useState(1)
  const [grain, setGrain] = useState(35)
  const [motto, setMotto] = useState('把喜欢的事情，一点一点做成生活。')
  const [showDate, setShowDate] = useState(true)
  const [applied, setApplied] = useState(false)

  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0]

  useEffect(() => {
    const canvas = previewRef.current
    if (!canvas) return
    canvas.width = 960
    canvas.height = 540
    renderWallpaperToCanvas(canvas, preset, seed, grain, motto, showDate)
  }, [preset, seed, grain, motto, showDate])

  const exportWallpaper = (w: number, h: number, tag: string) => {
    const off = document.createElement('canvas')
    off.width = w
    off.height = h
    renderWallpaperToCanvas(off, preset, seed, grain, motto, showDate)
    const link = document.createElement('a')
    link.href = off.toDataURL('image/png')
    link.download = `ayin-wallpaper-${preset.id}-${tag}.png`
    link.click()
    window.dispatchEvent(
      new CustomEvent('ayin:toast', { detail: `已导出 ${w}×${h} 高清壁纸 PNG` }),
    )
  }

  const applyAsHeroWallpaper = () => {
    const off = document.createElement('canvas')
    off.width = 1280
    off.height = 720
    renderWallpaperToCanvas(off, preset, seed, grain, '', false)
    const dataUrl = off.toDataURL('image/jpeg', 0.84)
    try {
      localStorage.setItem('ayin-shiro-custom-wallpaper', dataUrl)
      localStorage.setItem('ayin-shiro-wallpaper-enabled', 'true')
      window.dispatchEvent(
        new CustomEvent('ayin:wallpaper-custom', { detail: dataUrl }),
      )
      setApplied(true)
      window.dispatchEvent(
        new CustomEvent('ayin:toast', {
          detail: '已设为首页极光壁纸，回首页即可预览 ✧',
        }),
      )
      window.setTimeout(() => setApplied(false), 2400)
    } catch {
      window.dispatchEvent(
        new CustomEvent('ayin:toast', { detail: '本地存储空间不足，请先导出 PNG' }),
      )
    }
  }

  return (
    <div className="space-y-5">
      {/* Live 16:9 Canvas Preview */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/85 shadow-lg dark:border-zinc-800">
        <canvas
          ref={previewRef}
          aria-label="极光胶片壁纸实时预览"
          className="block aspect-video w-full"
        />
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {/* Presets */}
        <div className="space-y-2 md:col-span-6">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <IconSparkles className="size-3.5 text-accent" />
              <span>日系极光色系</span>
            </span>
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
            >
              <IconRefresh className="size-3" />
              <span>随机光影构图</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className={clsx(
                  'flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs transition',
                  presetId === p.id
                    ? 'border-accent bg-accent/12 font-medium text-accent'
                    : 'border-zinc-200/85 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:text-zinc-300',
                )}
              >
                <span
                  className="size-3 shrink-0 rounded-full border border-black/15"
                  style={{ background: p.orbs[0] }}
                />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Motto & Grain */}
        <div className="space-y-3 md:col-span-6">
          <div>
            <label className="mb-1 block text-xs text-zinc-500">
              自定义居中座右铭（留空为纯净壁纸）
            </label>
            <input
              type="text"
              value={motto}
              onChange={(e) => setMotto(e.target.value)}
              maxLength={36}
              placeholder="输入一句喜欢的短句..."
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <label className="flex flex-1 items-center gap-2 text-zinc-500">
              <span className="shrink-0">胶片颗粒</span>
              <input
                type="range"
                min={0}
                max={100}
                value={grain}
                onChange={(e) => setGrain(Number(e.target.value))}
                className="flex-1 cursor-pointer accent-accent"
              />
              <span className="w-8 text-right font-mono text-[11px] tabular-nums">
                {grain}%
              </span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-zinc-500">
              <input
                type="checkbox"
                checked={showDate}
                onChange={(e) => setShowDate(e.target.checked)}
                className="size-3.5 accent-accent"
              />
              <span>底部日期水印</span>
            </label>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <button
          type="button"
          onClick={applyAsHeroWallpaper}
          className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
        >
          <IconImage className="size-3.5" />
          <span>{applied ? '已设为首页壁纸 ✓' : '一键设为博客首页壁纸'}</span>
        </button>
        <button
          type="button"
          onClick={() => exportWallpaper(1920, 1080, 'desktop')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-200"
        >
          <IconDownload className="size-3.5" />
          <span>导出电脑 1080P</span>
        </button>
        <button
          type="button"
          onClick={() => exportWallpaper(1170, 2532, 'mobile')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-200"
        >
          <IconDownload className="size-3.5" />
          <span>导出手机竖屏壁纸</span>
        </button>
      </div>
    </div>
  )
}
