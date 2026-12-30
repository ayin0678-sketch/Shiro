'use client'

import clsx from 'clsx'
import { useState } from 'react'

import { IconDownload, IconSparkles, IconTrash } from './AyinIcons'

const GRID_SIZE = 16
const PALETTE = [
  '#18181b',
  '#33a6b8',
  '#38bdf8',
  '#8b5cf6',
  '#ec4899',
  '#fb7185',
  '#f59e0b',
  '#10b981',
  '#fde68a',
  '#fbcfe8',
  '#e4e4e7',
  '#ffffff',
]

function makeEmptyGrid(): string[] {
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, () => '')
}

function makePreset(kind: 'cat' | 'star' | 'heart'): string[] {
  const g = makeEmptyGrid()
  const paint = (x: number, y: number, c: string) => {
    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      g[y * GRID_SIZE + x] = c
    }
  }
  if (kind === 'heart') {
    const rows = [
      '....xxx..xxx....',
      '...xxxxx.xxxx...',
      '..xxxxxxxxxxxx..',
      '..xxxxxxxxxxxx..',
      '..xxxxxxxxxxxx..',
      '...xxxxxxxxxx...',
      '....xxxxxxxx....',
      '.....xxxxxx.....',
      '......xxxx......',
      '.......xx.......',
    ]
    rows.forEach((row, ry) => {
      ;[...row].forEach((ch, rx) => {
        if (ch === 'x') paint(rx, ry + 3, '#fb7185')
      })
    })
    paint(4, 4, '#ffffff')
    paint(5, 4, '#ffffff')
    paint(4, 5, '#ffffff')
  } else if (kind === 'star') {
    const coords = [
      [7, 1], [8, 1], [7, 2], [8, 2], [6, 3], [7, 3], [8, 3], [9, 3],
      [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5],
      [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6], [11, 6], [12, 6],
      [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [11, 7],
      [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8],
      [4, 9], [5, 9], [6, 9], [9, 9], [10, 9], [11, 9],
      [3, 10], [4, 10], [5, 10], [10, 10], [11, 10], [12, 10],
      [3, 11], [4, 11], [11, 11], [12, 11],
    ]
    coords.forEach(([x, y]) => paint(x, y, '#f59e0b'))
    paint(7, 4, '#fde68a')
    paint(8, 4, '#fde68a')
  } else {
    // Minimalist chibi cat face
    for (let x = 4; x <= 11; x += 1) {
      for (let y = 5; y <= 12; y += 1) paint(x, y, '#ffffff')
    }
    const outline = [
      [3, 3], [4, 3], [11, 3], [12, 3],
      [3, 4], [5, 4], [10, 4], [12, 4],
      [3, 5], [6, 5], [7, 5], [8, 5], [9, 5], [12, 5],
      [3, 6], [12, 6], [3, 7], [12, 7], [3, 8], [12, 8], [3, 9], [12, 9], [3, 10], [12, 10],
      [4, 11], [11, 11], [5, 12], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12],
    ]
    outline.forEach(([x, y]) => paint(x, y, '#18181b'))
    paint(4, 4, '#fbcfe8')
    paint(11, 4, '#fbcfe8')
    paint(5, 8, '#33a6b8')
    paint(10, 8, '#33a6b8')
    paint(7, 9, '#ec4899')
    paint(8, 9, '#ec4899')
    paint(4, 9, '#fbcfe8')
    paint(11, 9, '#fbcfe8')
  }
  return g
}

export const PixelStudioPanel = () => {
  const [pixels, setPixels] = useState<string[]>(() => makePreset('cat'))
  const [color, setColor] = useState<string>('#33a6b8')
  const [eraser, setEraser] = useState(false)
  const [mirror, setMirror] = useState(true)
  const [drawing, setDrawing] = useState(false)

  const paintAt = (idx: number) => {
    const val = eraser ? '' : color
    const x = idx % GRID_SIZE
    const y = Math.floor(idx / GRID_SIZE)
    const mx = GRID_SIZE - 1 - x
    setPixels((prev) => {
      const next = [...prev]
      next[idx] = val
      if (mirror) next[y * GRID_SIZE + mx] = val
      return next
    })
  }

  const exportPng = () => {
    const canvas = document.createElement('canvas')
    const scale = 32
    canvas.width = GRID_SIZE * scale
    canvas.height = GRID_SIZE * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    pixels.forEach((hex, i) => {
      if (!hex) return
      const x = (i % GRID_SIZE) * scale
      const y = Math.floor(i / GRID_SIZE) * scale
      ctx.fillStyle = hex
      ctx.fillRect(x, y, scale, scale)
    })
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `ayin-pixel-art-${Date.now()}.png`
    link.click()
    window.dispatchEvent(
      new CustomEvent('ayin:toast', { detail: '已导出 512×512 高清像素贴纸 PNG' }),
    )
  }

  return (
    <div
      className="grid grid-cols-1 items-start gap-6 md:grid-cols-12"
      onPointerUp={() => setDrawing(false)}
      onPointerLeave={() => setDrawing(false)}
    >
      {/* Left: 16x16 Pixel Grid */}
      <div className="flex flex-col items-center md:col-span-7">
        <div
          className="grid w-full max-w-[336px] grid-cols-16 overflow-hidden rounded-xl border border-zinc-200/90 bg-[#fffdf9] shadow-inner select-none dark:border-zinc-700 dark:bg-zinc-950"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {pixels.map((hex, i) => (
            <button
              key={i}
              type="button"
              onPointerDown={() => {
                setDrawing(true)
                paintAt(i)
              }}
              onPointerEnter={() => {
                if (drawing) paintAt(i)
              }}
              aria-label={`像素格 ${i + 1}`}
              style={{ backgroundColor: hex || 'transparent' }}
              className="aspect-square border-[0.5px] border-zinc-200/55 transition-colors dark:border-zinc-800/60"
            />
          ))}
        </div>
        <span className="mt-2 font-mono text-[10.5px] text-zinc-400">
          16×16 像素画板 · 支持按住拖动连续绘制
        </span>
      </div>

      {/* Right: Palette, Mirror & Export Controls */}
      <div className="space-y-4 md:col-span-5">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <IconSparkles className="size-3.5 text-accent" />
              <span>调色盘</span>
            </span>
            <button
              type="button"
              onClick={() => setEraser((v) => !v)}
              className={clsx(
                'rounded-lg border px-2 py-0.5 text-[11px] transition',
                eraser
                  ? 'border-accent bg-accent text-white'
                  : 'border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400',
              )}
            >
              {eraser ? '橡皮擦已开启' : '橡皮擦'}
            </button>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  setEraser(false)
                  setColor(hex)
                }}
                aria-label={`选择颜色 ${hex}`}
                style={{ backgroundColor: hex }}
                className={clsx(
                  'aspect-square rounded-lg border border-black/15 transition hover:scale-105',
                  !eraser &&
                    color === hex &&
                    'ring-2 ring-accent ring-offset-2 dark:ring-offset-zinc-900',
                )}
              />
            ))}
          </div>
        </div>

        {/* Mirror & Presets */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 px-3 py-2 text-xs dark:border-zinc-800">
          <span className="text-zinc-600 dark:text-zinc-300">
            左右对称镜像画笔
          </span>
          <input
            type="checkbox"
            checked={mirror}
            onChange={(e) => setMirror(e.target.checked)}
            className="size-3.5 cursor-pointer accent-accent"
          />
        </div>

        <div>
          <div className="mb-1.5 text-[11px] text-zinc-400">一键可爱模板</div>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setPixels(makePreset('cat'))}
              className="rounded-lg border border-zinc-200/85 py-1.5 text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
            >
              猫耳小猫
            </button>
            <button
              type="button"
              onClick={() => setPixels(makePreset('star'))}
              className="rounded-lg border border-zinc-200/85 py-1.5 text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
            >
              像素星光
            </button>
            <button
              type="button"
              onClick={() => setPixels(makePreset('heart'))}
              className="rounded-lg border border-zinc-200/85 py-1.5 text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
            >
              像素红心
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setPixels(makeEmptyGrid())}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200/85 py-2 text-xs text-zinc-600 transition hover:border-rose-300 hover:text-rose-500 dark:border-zinc-700 dark:text-zinc-300"
          >
            <IconTrash className="size-3.5" />
            <span>清空画板</span>
          </button>
          <button
            type="button"
            onClick={exportPng}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2 text-xs font-medium text-white shadow-sm hover:opacity-90"
          >
            <IconDownload className="size-3.5" />
            <span>导出 PNG</span>
          </button>
        </div>
      </div>
    </div>
  )
}
