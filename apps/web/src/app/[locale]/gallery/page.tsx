'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import {
  IconExternal,
  IconImage,
  IconTrash,
} from '~/components/widgets/ayin/AyinIcons'
import { SpotlightCard } from '~/components/widgets/ayin/SpotlightCard'
import { Link } from '~/i18n/navigation'

interface GalleryArtwork {
  id: string
  builtinIndex?: number
  src: string
  title: string
  subtitle: string
  mood: string
  palette: string
  custom?: boolean
}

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
  },
  {
    id: 'builtin-1',
    builtinIndex: 1,
    src: '/wallpapers/2.jpg',
    title: '樱风海岬',
    subtitle: '午后晴空下的樱花坡道与微风拂过的碧蓝海岸线',
    mood: 'Daylight · 16:9',
    palette: '晴空蓝 × 樱花粉',
  },
  {
    id: 'builtin-2',
    builtinIndex: 2,
    src: '/wallpapers/3.jpg',
    title: '星空天文台',
    subtitle: '银河与流星划过山丘天文台，远方山谷灯火阑珊',
    mood: 'Midnight · 16:9',
    palette: '深海靛 × 银河紫',
  },
  {
    id: 'builtin-3',
    builtinIndex: 3,
    src: '/wallpapers/4.jpg',
    title: '晨光森池',
    subtitle: '穿过薄雾森林的丁达尔晨光与水面浮光睡莲',
    mood: 'Morning · 16:9',
    palette: '森系青 × 晨曦金',
  },
]

export default function GalleryPage() {
  const [artworks, setArtworks] = useState<GalleryArtwork[]>(BUILTIN_ARTWORKS)
  const [lightbox, setLightbox] = useState<GalleryArtwork | null>(null)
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
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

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
    try {
      localStorage.setItem(CUSTOM_GALLERY_KEY, JSON.stringify(nextCustom))
    } catch {}
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>GALLERY · 光影画廊</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            壁纸与图床光影收藏
          </h1>
          <p className="mt-2.5 max-w-xl text-sm text-zinc-500 dark:text-zinc-400">
            收录本站绘制的氛围壁纸，并直连你的免费图床。贴入任意{' '}
            <span className="font-mono text-xs text-accent">
              img.ayin123.online
            </span>{' '}
            链接即可入库灯箱，或一键设为首页壁纸。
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

      {/* Editorial 2-Column Magazine Grid */}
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
                点击全屏放大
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

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页看壁纸效果
        </Link>
        <Link href="/shelf" className="transition hover:text-accent">
          前往书影音阁 →
        </Link>
      </div>

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-md"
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
              className="max-h-[78vh] w-auto object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3 text-white">
              <div>
                <strong className="text-sm">{lightbox.title}</strong>
                <p className="text-xs text-zinc-400">{lightbox.subtitle}</p>
              </div>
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
