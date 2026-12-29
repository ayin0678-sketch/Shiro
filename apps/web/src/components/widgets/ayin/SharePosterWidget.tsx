'use client'

import clsx from 'clsx'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'

import { usePathname } from '~/i18n/navigation'

import { IconDownload, IconHeart, IconShare } from './AyinIcons'

type PosterTheme = 'light' | 'paper' | 'dark'

const POSTER_THEMES: Record<
  PosterTheme,
  {
    label: string
    bg: string
    card: string
    border: string
    title: string
    body: string
    muted: string
  }
> = {
  light: {
    label: 'Shiro 极简白',
    bg: '#f8fafc',
    card: '#ffffff',
    border: '#e4e4e7',
    title: '#18181b',
    body: '#52525b',
    muted: '#a1a1aa',
  },
  paper: {
    label: '暖纸书笺',
    bg: '#f5efe6',
    card: '#fffdf8',
    border: '#e5d9c8',
    title: '#27231e',
    body: '#5c5348',
    muted: '#9b8f80',
  },
  dark: {
    label: '暗夜墨韵',
    bg: '#09090b',
    card: '#18181b',
    border: '#27272a',
    title: '#fafafa',
    body: '#a1a1aa',
    muted: '#71717a',
  },
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
) {
  const chars = Array.from(text.trim())
  const lines: string[] = []
  let line = ''
  for (const ch of chars) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = ch
      if (lines.length >= maxLines) break
    } else {
      line = test
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  if (lines.length === maxLines && chars.length > lines.join('').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`
  }
  return lines
}

export const SharePosterWidget = () => {
  const pathname = usePathname()
  const [posterOpen, setPosterOpen] = useState(false)
  const [modalTab, setModalTab] = useState<'poster' | 'qr'>('poster')
  const [theme, setTheme] = useState<PosterTheme>('light')
  const [currentUrl, setCurrentUrl] = useState('https://www.ayin123.online/')
  const [pageTitle, setPageTitle] = useState('ayin 的数字花园')
  const [pageExcerpt, setPageExcerpt] = useState(
    '把喜欢的事情，一点一点做成生活。',
  )
  const [claps, setClaps] = useState(0)
  const [bouncing, setBouncing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const isReadingPage =
    pathname.startsWith('/posts/') || pathname.startsWith('/notes/')

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(`ayin-claps:${pathname}`) || 0)
      setClaps(Number.isFinite(saved) ? saved : 0)
    } catch {
      setClaps(0)
    }
  }, [pathname])

  const captureCurrentPage = () => {
    setCurrentUrl(window.location.href)
    const cleanTitle = (document.title || 'ayin 的数字花园').replace(
      /\s*[-|·]\s*ayin.*$/i,
      '',
    )
    setPageTitle(cleanTitle || 'ayin 的数字花园')
    const pEl =
      document.querySelector('article p') ||
      document.querySelector('.prose p') ||
      document.querySelector('main p')
    const text = pEl?.textContent?.trim()
    setPageExcerpt(
      text && text.length > 10
        ? text.slice(0, 140)
        : '记录生活切片、技术折腾与光影瞬间的零成本个人数字花园。',
    )
  }

  useEffect(() => {
    const onOpen = (e: Event) => {
      captureCurrentPage()
      const detail = (e as CustomEvent)?.detail as
        | { quote?: string; title?: string }
        | undefined
      if (detail?.quote) {
        setPageExcerpt(detail.quote.slice(0, 160))
      }
      if (detail?.title) {
        setPageTitle(detail.title)
      }
      setPosterOpen(true)
    }
    window.addEventListener('ayin:poster-open', onOpen)
    return () => window.removeEventListener('ayin:poster-open', onOpen)
  }, [])

  useEffect(() => {
    if (!posterOpen) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 720
    const H = 920
    canvas.width = W
    canvas.height = H
    const pal = POSTER_THEMES[theme]

    // Background
    ctx.fillStyle = pal.bg
    ctx.fillRect(0, 0, W, H)

    // Subtle paper card container
    const pad = 44
    ctx.fillStyle = pal.card
    ctx.strokeStyle = pal.border
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 28)
    ctx.fill()
    ctx.stroke()

    // Miku-teal top accent strip
    ctx.fillStyle = '#39C5BB'
    ctx.beginPath()
    ctx.roundRect(pad + 44, pad + 52, 56, 5, 3)
    ctx.fill()

    // Eyebrow
    ctx.fillStyle = '#39C5BB'
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText('AYIN · DIGITAL GARDEN', pad + 44, pad + 92)

    // Title
    ctx.fillStyle = pal.title
    ctx.font =
      '700 40px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif'
    const titleLines = wrapText(ctx, pageTitle, W - pad * 2 - 88, 3)
    let y = pad + 162
    for (const line of titleLines) {
      ctx.fillText(line, pad + 44, y)
      y += 58
    }

    // Hairline divider
    y += 14
    ctx.strokeStyle = pal.border
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(pad + 44, y)
    ctx.lineTo(W - pad - 44, y)
    ctx.stroke()

    // Excerpt body
    y += 52
    ctx.fillStyle = pal.body
    ctx.font = '400 24px "PingFang SC", "Microsoft YaHei", sans-serif'
    const bodyLines = wrapText(ctx, pageExcerpt, W - pad * 2 - 88, 6)
    for (const line of bodyLines) {
      ctx.fillText(line, pad + 44, y)
      y += 42
    }

    // Footer colophon
    const footY = H - pad - 56
    ctx.strokeStyle = pal.border
    ctx.setLineDash([5, 6])
    ctx.beginPath()
    ctx.moveTo(pad + 44, footY - 46)
    ctx.lineTo(W - pad - 44, footY - 46)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = pal.title
    ctx.font = '600 20px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText('ayin123.online', pad + 44, footY)

    const today = new Date().toISOString().slice(0, 10)
    ctx.fillStyle = pal.muted
    ctx.font = '400 16px ui-monospace, SFMono-Regular, monospace'
    ctx.fillText(today, W - pad - 154, footY)

    ctx.fillStyle = pal.muted
    ctx.font = '400 15px ui-monospace, SFMono-Regular, monospace'
    const cleanPath =
      typeof window !== 'undefined'
        ? `${window.location.host}${window.location.pathname}`
        : 'www.ayin123.online'
    ctx.fillText(cleanPath.slice(0, 44), pad + 44, footY + 26)
  }, [posterOpen, theme, pageTitle, pageExcerpt])

  const handleClap = () => {
    setClaps((prev) => {
      const next = Math.min(50, prev + 1)
      try {
        localStorage.setItem(`ayin-claps:${pathname}`, String(next))
      } catch {}
      return next
    })
    setBouncing(true)
    window.setTimeout(() => setBouncing(false), 260)
  }

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `ayin-poster-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <>
      {/* Whisper-quiet vertical reading rail on article / note pages only */}
      {isReadingPage && (
        <div
          className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-md md:flex dark:border-zinc-800 dark:bg-zinc-900/85"
          aria-label="文章阅读互动栏"
        >
          <button
            type="button"
            onClick={handleClap}
            title="给这篇文章点个赞（可连击）"
            className="group flex flex-col items-center gap-0.5 rounded-xl px-2 py-2 text-zinc-500 transition hover:bg-accent/10 hover:text-accent dark:text-zinc-400"
          >
            <IconHeart
              className={clsx(
                'size-4 transition-transform duration-200',
                bouncing && 'scale-125 text-accent',
                claps > 0 && 'text-accent',
              )}
            />
            <span className="font-mono text-[10px] tabular-nums">
              {claps > 0 ? claps : '赞'}
            </span>
          </button>
          <div className="h-px w-5 bg-zinc-200/80 dark:bg-zinc-800" />
          <button
            type="button"
            onClick={() => {
              captureCurrentPage()
              setPosterOpen(true)
            }}
            title="生成极简分享海报"
            className="flex flex-col items-center gap-0.5 rounded-xl px-2 py-2 text-zinc-500 transition hover:bg-accent/10 hover:text-accent dark:text-zinc-400"
          >
            <IconShare className="size-4" />
            <span className="text-[10px]">海报</span>
          </button>
        </div>
      )}

      {/* Share Poster Studio Modal */}
      {posterOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm"
          onClick={() => setPosterOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="生成杂志风分享海报"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 p-5 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                <IconShare className="size-4 text-accent" />
                <span>生成页面分享海报</span>
              </div>
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                aria-label="关闭海报预览"
                className="text-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                ×
              </button>
            </div>

            {/* Mode Switcher: Poster vs Mobile QR Handoff */}
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-zinc-200/80 p-0.5 text-[11px] dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setModalTab('poster')}
                className={clsx(
                  'rounded-lg py-1.5 font-medium transition',
                  modalTab === 'poster'
                    ? 'bg-accent/15 text-accent'
                    : 'text-zinc-500',
                )}
              >
                杂志风分享海报
              </button>
              <button
                type="button"
                onClick={() => setModalTab('qr')}
                className={clsx(
                  'rounded-lg py-1.5 font-medium transition',
                  modalTab === 'qr'
                    ? 'bg-accent/15 text-accent'
                    : 'text-zinc-500',
                )}
              >
                手机扫码续读 QR
              </button>
            </div>

            {modalTab === 'qr' ? (
              <div className="flex flex-col items-center rounded-xl border border-zinc-200/70 bg-white py-7 dark:border-zinc-800">
                <QRCodeSVG
                  value={currentUrl}
                  size={190}
                  fgColor="#18181b"
                  bgColor="#ffffff"
                  level="M"
                />
                <p className="mt-4 max-w-[260px] truncate font-mono text-[10.5px] text-zinc-400">
                  {currentUrl}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  手机扫码即可无缝接力阅读本页
                </p>
              </div>
            ) : (
              <>
                {/* Theme Pills */}
                <div className="mb-3 grid grid-cols-3 gap-1.5">
                  {(['light', 'paper', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={clsx(
                        'rounded-lg border py-1.5 text-[11px] font-medium transition',
                        theme === t
                          ? 'border-accent bg-accent/12 text-accent'
                          : 'border-zinc-200/80 text-zinc-500 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400',
                      )}
                    >
                      {POSTER_THEMES[t].label}
                    </button>
                  ))}
                </div>

                {/* Canvas Preview */}
                <div className="overflow-hidden rounded-xl border border-zinc-200/70 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-950">
                  <canvas
                    ref={canvasRef}
                    className="mx-auto max-h-[50vh] w-auto object-contain"
                  />
                </div>
              </>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                关闭
              </button>
              {modalTab === 'poster' && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
                >
                  <IconDownload className="size-3.5" />
                  <span>下载高清 PNG 海报</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
