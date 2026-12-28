'use client'

import { useEffect, useState } from 'react'

import { SpotlightCard } from '~/components/widgets/ayin/SpotlightCard'
import { Link } from '~/i18n/navigation'

interface GalleryArtwork {
  index: number
  src: string
  title: string
  subtitle: string
  mood: string
  palette: string
}

const ARTWORKS: GalleryArtwork[] = [
  {
    index: 0,
    src: '/wallpapers/1.jpg',
    title: '暮色星湖',
    subtitle: '落日余晖、薰衣草云海与静谧湖畔小镇的黄昏倒影',
    mood: 'Twilight · 16:9',
    palette: '薰衣草紫 × 暖橘金',
  },
  {
    index: 1,
    src: '/wallpapers/2.jpg',
    title: '樱风海岬',
    subtitle: '午后晴空下的樱花坡道与微风拂过的碧蓝海岸线',
    mood: 'Daylight · 16:9',
    palette: '晴空蓝 × 樱花粉',
  },
  {
    index: 2,
    src: '/wallpapers/3.jpg',
    title: '星空天文台',
    subtitle: '银河与流星划过山丘天文台，远方山谷灯火阑珊',
    mood: 'Midnight · 16:9',
    palette: '深海靛 × 银河紫',
  },
  {
    index: 3,
    src: '/wallpapers/4.jpg',
    title: '晨光森池',
    subtitle: '穿过薄雾森林的丁达尔晨光与水面浮光睡莲',
    mood: 'Morning · 16:9',
    palette: '森系青 × 晨曦金',
  },
]

export default function GalleryPage() {
  const [lightbox, setLightbox] = useState<GalleryArtwork | null>(null)
  const [appliedIdx, setAppliedIdx] = useState<number | null>(null)

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  const applyAsHeroWallpaper = (idx: number) => {
    try {
      localStorage.setItem('ayin-shiro-wallpaper-index', String(idx))
      localStorage.setItem('ayin-shiro-wallpaper-enabled', 'true')
    } catch {}
    window.dispatchEvent(new CustomEvent('ayin:wallpaper-set', { detail: idx }))
    setAppliedIdx(idx)
    window.setTimeout(() => setAppliedIdx(null), 2200)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>Gallery · 光影画廊</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            壁纸与光影收藏
          </h1>
          <p className="mt-2.5 max-w-xl text-sm text-zinc-500 dark:text-zinc-400">
            收录本站专属绘制的高清氛围壁纸。点击任意画面可全屏灯箱欣赏，也可以一键设为你的首页背景。
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl border border-zinc-200/80 bg-white/80 px-3.5 py-2 text-xs font-medium text-zinc-700 backdrop-blur-md transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200"
        >
          ← 回到首页看效果
        </Link>
      </header>

      {/* Editorial 2-Column Magazine Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {ARTWORKS.map((art) => (
          <SpotlightCard key={art.src} className="overflow-hidden p-3">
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
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {art.title}
                  </h2>
                  <span className="text-[11px] text-zinc-400">
                    {art.palette}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {art.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => applyAsHeroWallpaper(art.index)}
                className="shrink-0 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:border-accent hover:bg-accent/10 hover:text-accent dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                {appliedIdx === art.index ? '已设为首页 ✓' : '设为首页壁纸'}
              </button>
            </div>
          </SpotlightCard>
        ))}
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
                  onClick={() => applyAsHeroWallpaper(lightbox.index)}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
                >
                  {appliedIdx === lightbox.index
                    ? '已设为首页壁纸 ✓'
                    : '设为首页壁纸'}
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
