'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconCheck,
  IconExternal,
  IconImage,
  IconLayers,
  IconPalette,
  IconTrash,
} from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface GalleryArtwork {
  id: string
  builtinIndex?: number
  src: string
  title: string
  subtitle: string
  mood: string
  palette: string
  fallbackSwatches?: string[]
  custom?: boolean
}

type GalleryViewMode = 'grid' | 'polaroid' | 'album'

const CUSTOM_GALLERY_KEY = 'ayin-imgbed-gallery-v1'

const BUILTIN_ARTWORKS: GalleryArtwork[] = [
  {
    id: 'builtin-0',
    builtinIndex: 0,
    src: '/wallpapers/1.jpg',
    title: '暮色星湖',
    subtitle: '落日余晖、薰衣草云海与静谧湖畔小镇的黄昏倒影',
    mood: 'Twilight · 16:9',
    palette: '薰衣草紫 × 暖橘金',
    fallbackSwatches: ['#353257', '#7b6ba8', '#c88eb6', '#f2b880', '#2b2438'],
  },
  {
    id: 'builtin-1',
    builtinIndex: 1,
    src: '/wallpapers/2.jpg',
    title: '樱风海岬',
    subtitle: '午后晴空下的樱花坡道与微风拂过的碧蓝海岸线',
    mood: 'Daylight · 16:9',
    palette: '晴空蓝 × 樱花粉',
    fallbackSwatches: ['#4a90d9', '#8ec5f0', '#f6c2d2', '#fbe3ec', '#335d8a'],
  },
  {
    id: 'builtin-2',
    builtinIndex: 2,
    src: '/wallpapers/3.jpg',
    title: '星空天文台',
    subtitle: '银河与流星划过山丘天文台，远方山谷灯火阑珊',
    mood: 'Midnight · 16:9',
    palette: '深海靛 × 银河紫',
    fallbackSwatches: ['#101935', '#273b69', '#5669a3', '#9db3e5', '#f2cf8d'],
  },
  {
    id: 'builtin-3',
    builtinIndex: 3,
    src: '/wallpapers/4.jpg',
    title: '晨光森池',
    subtitle: '穿过薄雾森林的丁达尔晨光与水面浮光睡莲',
    mood: 'Morning · 16:9',
    palette: '森系青 × 晨曦金',
    fallbackSwatches: ['#3d6b5e', '#6f9c88', '#a8cbb7', '#e6ecd6', '#28453d'],
  },
]

function rgbToHex(r: number, g: number, b: number) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  )
}

function extractPaletteFromImage(src: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = 40
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) return resolve([])
        ctx.drawImage(img, 0, 0, size, size)
        const { data } = ctx.getImageData(0, 0, size, size)
        const buckets = new Map<string, { r: number; g: number; b: number; count: number }>()
        for (let i = 0; i < data.length; i += 16) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const key = `${Math.floor(r / 42)}-${Math.floor(g / 42)}-${Math.floor(b / 42)}`
          const cur = buckets.get(key)
          if (cur) {
            cur.r += r
            cur.g += g
            cur.b += b
            cur.count += 1
          } else {
            buckets.set(key, { r, g, b, count: 1 })
          }
        }
        const sorted = [...buckets.values()]
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
          .map((c) => rgbToHex(c.r / c.count, c.g / c.count, c.b / c.count))
        resolve(sorted)
      } catch {
        resolve([])
      }
    }
    img.onerror = () => resolve([])
    img.src = src
  })
}

export const GalleryClient = () => {
  const [artworks, setArtworks] = useState<GalleryArtwork[]>(BUILTIN_ARTWORKS)
  const [viewMode, setViewMode] = useState<GalleryViewMode>('grid')
  const [albumIndex, setAlbumIndex] = useState(0)
  const [pageTurn, setPageTurn] = useState<{
    dir: 'next' | 'prev'
    fromIdx: number
    toIdx: number
  } | null>(null)
  const turnTimerRef = useRef<number | null>(null)
  const [lightbox, setLightbox] = useState<GalleryArtwork | null>(null)
  const [swatches, setSwatches] = useState<string[]>([])
  const [copiedHex, setCopiedHex] = useState('')
  const [appliedId, setAppliedId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [imgUrl, setImgUrl] = useState('')
  const [imgTitle, setImgTitle] = useState('')
  const [imgDesc, setImgDesc] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_GALLERY_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setArtworks([...parsed, ...BUILTIN_ARTWORKS])
        }
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!lightbox) {
      setSwatches([])
      return
    }
    let active = true
    void extractPaletteFromImage(lightbox.src).then((colors) => {
      if (!active) return
      if (colors.length > 0) setSwatches(colors)
      else setSwatches(lightbox.fallbackSwatches || ['#33a6b8', '#64748b', '#94a3b8', '#e2e8f0', '#18181b'])
    })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      active = false
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightbox])

  const turnAlbumPage = useCallback(
    (dir: 'next' | 'prev') => {
      if (artworks.length <= 1) return
      if (pageTurn) return
      const toIdx =
        dir === 'next'
          ? (albumIndex + 1) % artworks.length
          : (albumIndex - 1 + artworks.length) % artworks.length
      setPageTurn({ dir, fromIdx: albumIndex, toIdx })
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current)
      turnTimerRef.current = window.setTimeout(() => {
        setAlbumIndex(toIdx)
        setPageTurn(null)
      }, 610)
    },
    [albumIndex, artworks.length, pageTurn],
  )

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) window.clearTimeout(turnTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (viewMode !== 'album' || lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        turnAlbumPage('prev')
      } else if (e.key === 'ArrowRight') {
        turnAlbumPage('next')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewMode, lightbox, turnAlbumPage])

  const applyAsHeroWallpaper = (art: GalleryArtwork) => {
    try {
      if (typeof art.builtinIndex === 'number') {
        localStorage.setItem(
          'ayin-shiro-wallpaper-index',
          String(art.builtinIndex),
        )
        localStorage.removeItem('ayin-shiro-custom-wallpaper')
        localStorage.setItem('ayin-shiro-wallpaper-enabled', 'true')
        window.dispatchEvent(
          new CustomEvent('ayin:wallpaper-set', { detail: art.builtinIndex }),
        )
      } else {
        localStorage.setItem('ayin-shiro-custom-wallpaper', art.src)
        localStorage.setItem('ayin-shiro-wallpaper-enabled', 'true')
        window.dispatchEvent(
          new CustomEvent('ayin:wallpaper-custom', { detail: art.src }),
        )
      }
    } catch {}
    setAppliedId(art.id)
    window.setTimeout(() => setAppliedId(null), 2200)
  }

  const handleAddImgBed = (e: FormEvent) => {
    e.preventDefault()
    const cleanUrl = imgUrl.trim()
    if (!/^https?:\/\//i.test(cleanUrl)) return
    const created: GalleryArtwork = {
      id: `imgbed-${Date.now()}`,
      src: cleanUrl,
      title: imgTitle.trim() || '图床光影收藏',
      subtitle: imgDesc.trim() || '来自 Cloudflare R2 / ImgBed 私人图床',
      mood: 'ImgBed · Custom',
      palette: '私人图床外链',
      custom: true,
    }
    const nextCustom = [created, ...artworks.filter((a) => a.custom)]
    setArtworks([...nextCustom, ...BUILTIN_ARTWORKS])
    try {
      localStorage.setItem(CUSTOM_GALLERY_KEY, JSON.stringify(nextCustom))
    } catch {}
    setImgUrl('')
    setImgTitle('')
    setImgDesc('')
    setAddOpen(false)
  }

  const removeCustom = (id: string) => {
    const nextCustom = artworks.filter((a) => a.custom && a.id !== id)
    setArtworks([...nextCustom, ...BUILTIN_ARTWORKS])
    setAlbumIndex(0)
    try {
      localStorage.setItem(CUSTOM_GALLERY_KEY, JSON.stringify(nextCustom))
    } catch {}
  }

  const copySwatch = (hex: string) => {
    void navigator.clipboard
      ?.writeText(hex)
      .then(() => {
        setCopiedHex(hex)
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: `已复制色值 ${hex}` }),
        )
        window.setTimeout(() => setCopiedHex(''), 1600)
      })
      .catch(() => {})
  }

  const activeAlbumArt = artworks[albumIndex] || artworks[0]

  const renderLeftBookPage = (art: GalleryArtwork, idx: number, interactive = true) => (
    <div className="flex h-full flex-col justify-between bg-[#fdfbf7] p-6 sm:p-8 dark:bg-zinc-900">
      <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
        <span>AYIN VISUAL ARCHIVE</span>
        <span>PLATE {String(idx + 1).padStart(2, '0')}</span>
      </div>
      {interactive ? (
        <button
          type="button"
          onClick={() => setLightbox(art)}
          className="group relative my-6 aspect-[16/10] w-full overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-100 shadow-inner dark:border-zinc-700 dark:bg-zinc-800"
        >
          <img
            src={art.src}
            alt={art.title}
            className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute right-2 bottom-2 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] text-white backdrop-blur-sm">
            放大与取色
          </span>
        </button>
      ) : (
        <div className="relative my-6 aspect-[16/10] w-full overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-100 shadow-inner dark:border-zinc-700 dark:bg-zinc-800">
          <img src={art.src} alt={art.title} className="size-full object-cover" />
        </div>
      )}
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
        <span>{art.mood}</span>
        <span>← 方向键可翻页</span>
      </div>
    </div>
  )

  const renderRightBookPage = (art: GalleryArtwork, idx: number, interactive = true) => (
    <div className="flex h-full flex-col justify-between border-t border-zinc-200/75 bg-[#faf7f0] p-6 sm:p-8 md:border-t-0 md:border-l dark:border-zinc-800 dark:bg-zinc-900/95">
      <div>
        <span className="font-mono text-[10px] tracking-[0.22em] text-accent uppercase">
          CURATORIAL COLOPHON
        </span>
        <h2 className="mt-3 font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {art.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {art.subtitle}
        </p>

        <div className="mt-6 border-t border-dashed border-zinc-200 pt-4 dark:border-zinc-800">
          <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
            <IconPalette className="size-3.5 text-accent" />
            <span>画册色彩索引 · {art.palette}</span>
          </div>
          <div className="flex items-center gap-2">
            {(
              art.fallbackSwatches || [
                '#33a6b8',
                '#64748b',
                '#94a3b8',
                '#cbd5e1',
                '#18181b',
              ]
            ).map((hex) => (
              <button
                key={hex}
                type="button"
                disabled={!interactive}
                onClick={() => interactive && copySwatch(hex)}
                title={`复制色值 ${hex}`}
                className="group/sw flex flex-col items-center gap-1"
              >
                <span
                  className="size-7 rounded-lg border border-black/10 shadow-xs transition group-hover/sw:-translate-y-0.5"
                  style={{ backgroundColor: hex }}
                />
                <span className="font-mono text-[9px] text-zinc-400">
                  {copiedHex === hex ? 'OK' : hex.slice(1, 7)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/75 pt-4 dark:border-zinc-800">
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && applyAsHeroWallpaper(art)}
          className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
        >
          {appliedId === art.id ? '已设为首页壁纸' : '设为首页壁纸'}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!interactive || Boolean(pageTurn)}
            onClick={() => turnAlbumPage('prev')}
            aria-label="上一页"
            className="flex size-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-accent hover:text-accent disabled:opacity-45 dark:border-zinc-700 dark:text-zinc-300"
          >
            <IconArrowLeft className="size-4" />
          </button>
          <span className="font-mono text-xs text-zinc-500 tabular-nums">
            {String(idx + 1).padStart(2, '0')} /{' '}
            {String(artworks.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            disabled={!interactive || Boolean(pageTurn)}
            onClick={() => turnAlbumPage('next')}
            aria-label="下一页"
            className="flex size-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-accent hover:text-accent disabled:opacity-45 dark:border-zinc-700 dark:text-zinc-300"
          >
            <IconArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>GALLERY · 光影画廊与实体画册</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            壁纸、拍立得与实体翻页画册
          </h1>
          <p className="mt-2.5 max-w-xl text-sm text-zinc-500 dark:text-zinc-400">
            支持画廊网格、拍立得相纸与实体双页画册三视角切换；点击大图即可自动提取作品五色板，并可直连{' '}
            <span className="font-mono text-xs text-accent">
              img.ayin123.online
            </span>{' '}
            一键设为首页壁纸。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://img.ayin123.online/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300"
          >
            <IconExternal className="size-3.5" />
            <span>打开图床</span>
          </a>
          <button
            type="button"
            onClick={() => setAddOpen((v) => !v)}
            className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            {addOpen ? '收起表单' : '+ 贴入图床图片'}
          </button>
        </div>
      </header>

      {/* 3-Mode Gallery View Switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200/85 bg-white/80 p-1 text-xs backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
          {(
            [
              { id: 'grid', label: '画廊网格', Icon: IconLayers },
              { id: 'polaroid', label: '拍立得相纸', Icon: IconImage },
              { id: 'album', label: '实体翻页画册', Icon: IconBook },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewMode(id)}
              className={clsx(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition',
                viewMode === id
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100',
              )}
            >
              <Icon className="size-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-zinc-400">
          共收录 {artworks.length} 幅光影作品 · 点击图片提取五色板
        </span>
      </div>

      {/* Add ImgBed Photo Form */}
      {addOpen && (
        <form
          onSubmit={handleAddImgBed}
          className="ayin-bento-card mb-8 rounded-2xl border border-accent/40 bg-white/90 p-5 shadow-lg dark:bg-zinc-900/90"
        >
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconImage className="size-4 text-accent" />
            <span>从 img.ayin123.online 贴入图片到画廊</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="url"
              required
              value={imgUrl}
              onChange={(e) => setImgUrl(e.target.value)}
              placeholder="图片直链（如 https://img.ayin123.online/file/...）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={imgTitle}
              onChange={(e) => setImgTitle(e.target.value)}
              placeholder="作品标题（可选）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={imgDesc}
              onChange={(e) => setImgDesc(e.target.value)}
              placeholder="一句话备注或拍摄/来源说明（可选）"
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90"
            >
              收进画廊
            </button>
          </div>
        </form>
      )}

      {/* VIEW 1: Editorial 2-Column Magazine Grid */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {artworks.map((art) => (
            <SpotlightCard key={art.id} className="overflow-hidden p-3">
              <button
                type="button"
                onClick={() => setLightbox(art)}
                className="group relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800"
              >
                <img
                  src={art.src}
                  alt={art.title}
                  loading="lazy"
                  className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-zinc-950/55 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                  {art.mood}
                </span>
                <span className="absolute right-2.5 bottom-2.5 rounded-full bg-zinc-950/55 px-2.5 py-0.5 text-[10px] text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  全屏赏析 & 提取五色板
                </span>
              </button>

              <div className="mt-3.5 flex items-start justify-between gap-3 px-1 pb-1">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {art.title}
                    </h2>
                    <span className="shrink-0 text-[11px] text-zinc-400">
                      {art.palette}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {art.subtitle}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {art.custom && (
                    <button
                      type="button"
                      onClick={() => removeCustom(art.id)}
                      title="移出本地画廊"
                      aria-label="移出本地画廊"
                      className="rounded-lg border border-zinc-200/80 p-1.5 text-zinc-400 transition hover:border-rose-300 hover:text-rose-500 dark:border-zinc-700"
                    >
                      <IconTrash className="size-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => applyAsHeroWallpaper(art)}
                    className="rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:border-accent hover:bg-accent/10 hover:text-accent dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {appliedId === art.id ? '已设为首页' : '设为首页壁纸'}
                  </button>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* VIEW 2: Spring_Blogs-inspired Polaroid Instant-Film Wall */}
      {viewMode === 'polaroid' && (
        <div className="grid grid-cols-1 gap-8 py-3 sm:grid-cols-2 lg:grid-cols-2">
          {artworks.map((art, idx) => (
            <div
              key={art.id}
              className={clsx(
                'group rounded-sm border border-zinc-200/90 bg-white p-3.5 pb-6 shadow-[0_14px_34px_rgba(15,23,42,0.1)] transition-all duration-300 hover:z-10 hover:rotate-0 hover:scale-[1.02] hover:shadow-2xl dark:border-zinc-700/85 dark:bg-zinc-900',
                idx % 2 === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.2deg]',
              )}
            >
              <button
                type="button"
                onClick={() => setLightbox(art)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800"
              >
                <img
                  src={art.src}
                  alt={art.title}
                  loading="lazy"
                  className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
                />
              </button>
              <div className="mt-4 flex items-end justify-between gap-3 px-1">
                <div className="min-w-0">
                  <div className="font-serif text-base font-medium tracking-wide text-zinc-800 dark:text-zinc-100">
                    {art.title}
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                    {art.subtitle}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                    NO.{String(idx + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => applyAsHeroWallpaper(art)}
                    className="text-[11px] font-medium text-accent hover:underline"
                  >
                    {appliedId === art.id ? '已应用 ✓' : '设为壁纸'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 3: Makicat-inspired Physical Two-Page Open Artbook with 3D Page-Turn */}
      {viewMode === 'album' && activeAlbumArt && (() => {
        const leftIdx =
          pageTurn?.dir === 'prev' ? pageTurn.toIdx : albumIndex
        const rightIdx =
          pageTurn?.dir === 'next' ? pageTurn.toIdx : albumIndex
        const leftArt = artworks[leftIdx] || activeAlbumArt
        const rightArt = artworks[rightIdx] || activeAlbumArt
        const fromArt = pageTurn ? artworks[pageTurn.fromIdx] || activeAlbumArt : null
        const toArt = pageTurn ? artworks[pageTurn.toIdx] || activeAlbumArt : null

        return (
          <div className="mx-auto max-w-5xl py-2">
            <div
              style={{ perspective: '2000px' }}
              className="relative rounded-2xl border border-zinc-200/90 bg-[#fdfbf7] shadow-[0_24px_60px_rgba(15,23,42,0.14),0_2px_0_4px_rgba(255,255,255,0.6),0_4px_0_5px_rgba(15,23,42,0.06)] dark:border-zinc-800 dark:bg-zinc-900/95 dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            >
              {/* Static Base Spread (Left + Right Pages) */}
              <div className="grid grid-cols-1 overflow-hidden rounded-2xl md:grid-cols-2">
                {renderLeftBookPage(leftArt, leftIdx, !pageTurn)}
                {renderRightBookPage(rightArt, rightIdx, !pageTurn)}
              </div>

              {/* Center Book Spine Crease Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-10 -translate-x-1/2 bg-gradient-to-r from-black/[0.06] via-black/[0.14] to-black/[0.04] md:block dark:from-black/35 dark:via-black/60 dark:to-black/25"
              />

              {/* 3D Turning Page Sheet (Desktop Dual-Page Spread) */}
              {pageTurn && fromArt && toArt && pageTurn.dir === 'next' && (
                <div
                  key={`turn-next-${pageTurn.fromIdx}-${pageTurn.toIdx}`}
                  aria-hidden="true"
                  className="ayin-book-sheet-next pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-1/2 rounded-r-2xl md:block"
                >
                  {/* Sheet Front: Old Right Page Lifting Off */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 overflow-hidden rounded-r-2xl"
                  >
                    {renderRightBookPage(fromArt, pageTurn.fromIdx, false)}
                  </div>
                  {/* Sheet Back: New Left Page Landing Smoothly */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 overflow-hidden rounded-l-2xl"
                  >
                    {renderLeftBookPage(toArt, pageTurn.toIdx, false)}
                  </div>
                </div>
              )}

              {pageTurn && fromArt && toArt && pageTurn.dir === 'prev' && (
                <div
                  key={`turn-prev-${pageTurn.fromIdx}-${pageTurn.toIdx}`}
                  aria-hidden="true"
                  className="ayin-book-sheet-prev pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-1/2 rounded-l-2xl md:block"
                >
                  {/* Sheet Front: Old Left Page Lifting Off */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 overflow-hidden rounded-l-2xl"
                  >
                    {renderLeftBookPage(fromArt, pageTurn.fromIdx, false)}
                  </div>
                  {/* Sheet Back: New Right Page Landing Smoothly */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 overflow-hidden rounded-r-2xl"
                  >
                    {renderRightBookPage(toArt, pageTurn.toIdx, false)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页看壁纸效果
        </Link>
        <Link href="/shelf" className="transition hover:text-accent">
          前往书影音与游戏阁 →
        </Link>
      </div>

      {/* Fullscreen Lightbox with Live 5-Color Dominant Palette Extractor */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/88 p-4 backdrop-blur-md"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl"
          >
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="max-h-[72vh] w-auto object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-3.5 text-white">
              <div className="min-w-0">
                <strong className="text-sm">{lightbox.title}</strong>
                <p className="text-xs text-zinc-400">{lightbox.subtitle}</p>
              </div>

              {/* Extracted 5-Color Click-to-Copy Palette */}
              {swatches.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 font-mono text-[10px] text-zinc-400 uppercase">
                    Palette
                  </span>
                  {swatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => copySwatch(hex)}
                      title={`点击复制 ${hex}`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 py-0.5 pr-2 pl-1 font-mono text-[10px] text-zinc-200 transition hover:border-accent hover:bg-white/15"
                    >
                      <span
                        className="size-3.5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                      <span>
                        {copiedHex === hex ? (
                          <IconCheck className="inline size-3 text-emerald-400" />
                        ) : (
                          hex
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyAsHeroWallpaper(lightbox)}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                >
                  {appliedId === lightbox.id ? '已设为首页壁纸' : '设为首页壁纸'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="rounded-lg border border-white/20 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
                >
                  关闭 (ESC)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
