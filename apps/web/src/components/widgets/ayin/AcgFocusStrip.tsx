'use client'

import { Link } from '~/i18n/navigation'

import { IconFilm, IconImage, IconMail } from './AyinIcons'
import { ScrambleText } from './ScrambleText'
import { SpotlightCard } from './SpotlightCard'

const SHOWCASE_CARDS = [
  {
    href: '/gallery',
    img: '/wallpapers/1.jpg',
    tag: 'GALLERY',
    title: '光影画廊 · 暮色星湖',
    subtitle: '二次元风景收藏与图床直连壁纸库',
    Icon: IconImage,
  },
  {
    href: '/shelf',
    img: '/wallpapers/2.jpg',
    tag: 'BANGUMI & SHELF',
    title: '书影音阁 · 樱风番剧',
    subtitle: '治愈番剧、电影票根与随机盲盒书架',
    Icon: IconFilm,
  },
  {
    href: '/letter',
    img: '/wallpapers/3.jpg',
    tag: 'TIME CAPSULE',
    title: '岁月信箱 · 星夜胶囊',
    subtitle: '3D 火漆信封与寄往未来自己的约定',
    Icon: IconMail,
  },
] as const

/**
 * Inspired by Sakurairo & ShokaX's iconic 3-card ACG exhibition strip,
 * re-engineered in Shiro's crisp hairline glass aesthetic.
 */
export const AcgFocusStrip = () => (
  <div className="space-y-4 pt-2">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <ScrambleText
          text="03 / ACG EXHIBITION"
          className="font-mono text-[10px] font-medium tracking-[0.2em] text-accent uppercase"
        />
        <span className="hidden h-px w-10 bg-zinc-200 sm:inline-block dark:bg-zinc-800" />
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          聚焦橱窗 · 光影、番剧与时光胶囊
        </span>
      </div>
      <div className="flex items-center gap-3 text-[11px] text-zinc-400">
        <Link href="/graph" className="transition hover:text-accent">
          星图全景 ↗
        </Link>
        <Link href="/tools" className="transition hover:text-accent">
          随身工具 ↗
        </Link>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {SHOWCASE_CARDS.map(({ href, img, tag, title, subtitle, Icon }) => (
        <Link key={href} href={href} className="group block">
          <SpotlightCard className="overflow-hidden p-2.5">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <img
                src={img}
                alt={title}
                loading="lazy"
                className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/15 to-transparent" />

              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-white/25 bg-zinc-950/45 px-2.5 py-0.5 font-mono text-[9.5px] tracking-wider text-white backdrop-blur-md">
                <Icon className="size-3 text-accent" />
                <span>{tag}</span>
              </span>

              <div className="absolute inset-x-3 bottom-2.5 text-white">
                <div className="text-sm font-semibold tracking-tight transition group-hover:text-accent">
                  {title}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-white/80">
                  {subtitle}
                </p>
              </div>
            </div>
          </SpotlightCard>
        </Link>
      ))}
    </div>
  </div>
)
