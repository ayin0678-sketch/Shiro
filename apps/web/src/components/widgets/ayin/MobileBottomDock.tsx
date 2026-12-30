'use client'

import clsx from 'clsx'
import type { ComponentType, SVGProps } from 'react'
import { useState } from 'react'

import { Link, usePathname } from '~/i18n/navigation'

import {
  IconAward,
  IconBookmark,
  IconClock,
  IconCloudRain,
  IconDisc,
  IconFeather,
  IconFilm,
  IconGamepad,
  IconHome,
  IconImage,
  IconLayers,
  IconMail,
  IconMapPin,
  IconMoon,
  IconNotepad,
  IconPalette,
  IconPaw,
  IconPen,
  IconRefresh,
  IconRss,
  IconShare,
  IconShuffle,
  IconSparkles,
  IconTerminal,
  IconTimer,
} from './AyinIcons'

type IconComp = ComponentType<SVGProps<SVGSVGElement>>

const MOBILE_WIDGETS: {
  label: string
  event: string
  Icon: IconComp
}[] = [
  { label: '黑胶听歌室', event: 'ayin:vinyl-open', Icon: IconDisc },
  { label: '白噪音混音', event: 'ayin:ambient-toggle', Icon: IconCloudRain },
  { label: '今日御神签', event: 'ayin:omikuji-open', Icon: IconSparkles },
  { label: '翻页时钟', event: 'ayin:standby-toggle', Icon: IconClock },
  { label: '草稿与剪报', event: 'ayin:scratchpad-toggle', Icon: IconNotepad },
  { label: '番茄专注钟', event: 'ayin:pomodoro-toggle', Icon: IconTimer },
  { label: '明暗涟漪', event: 'ayin:theme-ripple', Icon: IconMoon },
  { label: '分享海报', event: 'ayin:poster-open', Icon: IconShare },
  { label: '交互终端', event: 'ayin:terminal-toggle', Icon: IconTerminal },
  { label: '猫耳桌宠', event: 'ayin:pet-toggle-hide', Icon: IconPaw },
  { label: '切换壁纸', event: 'ayin:wallpaper-next', Icon: IconRefresh },
  { label: '随机漫游', event: 'ayin:random-wander', Icon: IconShuffle },
]

const MOBILE_PAGES: {
  label: string
  href: string
  Icon: IconComp
}[] = [
  { label: '文稿', href: '/posts', Icon: IconPen },
  { label: '手记', href: '/notes', Icon: IconSparkles },
  { label: '此时此刻', href: '/now', Icon: IconClock },
  { label: '云端自习室', href: '/focus', Icon: IconTimer },
  { label: '光影画廊', href: '/gallery', Icon: IconImage },
  { label: '书影音阁', href: '/shelf', Icon: IconFilm },
  { label: '岁月信箱', href: '/letter', Icon: IconMail },
  { label: '留言许愿池', href: '/guestbook', Icon: IconFeather },
  { label: '山海足迹', href: '/footprints', Icon: IconMapPin },
  { label: '摸鱼游戏厅', href: '/arcade', Icon: IconGamepad },
  { label: '花园星图', href: '/graph', Icon: IconSparkles },
  { label: '随身工具箱', href: '/tools', Icon: IconTerminal },
  { label: '独立电波', href: '/radar', Icon: IconRss },
  { label: '灵感书签', href: '/bookmarks', Icon: IconBookmark },
  { label: '成就徽章', href: '/achievements', Icon: IconAward },
  { label: '装备与数据', href: '/uses', Icon: IconLayers },
]

/**
 * Native iOS-style Mobile Bottom Dock + Full Control Center / App Hub Bottom Sheet.
 * Visible ONLY on mobile (< 768px) so desktop stays 100% clean while mobile exposes
 * every single widget, shortcut superpower, and all 16 digital garden spaces in 1 tap!
 */
export const MobileBottomDock = () => {
  const pathname = usePathname()
  const [hubOpen, setHubOpen] = useState(false)

  const fireWidget = (eventName: string) => {
    setHubOpen(false)
    window.dispatchEvent(new CustomEvent(eventName))
  }

  return (
    <>
      {/* Native iOS-Style Full-Feature Bottom Sheet Hub */}
      {hubOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-end bg-zinc-950/45 backdrop-blur-xs md:hidden"
          onClick={() => setHubOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="移动端全部功能与空间抽屉"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-zinc-200/90 bg-white/96 px-4 pt-3 pb-8 shadow-2xl backdrop-blur-2xl dark:border-zinc-800 dark:bg-zinc-900/96"
          >
            {/* Drag Handle Bar */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />

            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <IconSparkles className="size-4 text-accent" />
                <span>数字花园 · 全部小组件与空间</span>
              </div>
              <button
                type="button"
                onClick={() => setHubOpen(false)}
                aria-label="关闭功能抽屉"
                className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"
              >
                收起
              </button>
            </div>

            {/* Section 1: All 12 Interactive Micro-Apps & Shortcuts */}
            <div className="mb-5">
              <div className="mb-2 font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                快捷微应用 · 12 项全直达
              </div>
              <div className="grid grid-cols-4 gap-2">
                {MOBILE_WIDGETS.map(({ label, event, Icon }) => (
                  <button
                    key={event}
                    type="button"
                    onClick={() => fireWidget(event)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/85 px-1.5 py-2.5 text-[10.5px] font-medium text-zinc-700 transition active:scale-95 hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-200"
                  >
                    <Icon className="size-4 text-accent" />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Section 2: All 16 Digital Garden Rooms */}
            <div>
              <div className="mb-2 font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                数字花园空间 · 16 间房
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MOBILE_PAGES.map(({ label, href, Icon }) => {
                  const active = pathname === href
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setHubOpen(false)}
                      className={clsx(
                        'flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-medium transition',
                        active
                          ? 'border-accent bg-accent/12 text-accent'
                          : 'border-zinc-200/75 bg-white/80 text-zinc-700 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-200',
                      )}
                    >
                      <Icon className="size-3.5 shrink-0 text-accent" />
                      <span className="truncate">{label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compact Mobile Thumb Dock */}
      <nav
        aria-label="移动端底部快捷导航"
        className="fixed inset-x-3 bottom-3 z-[45] mx-auto flex max-w-md items-center justify-around rounded-2xl border border-zinc-200/85 bg-white/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.14)] backdrop-blur-xl md:hidden dark:border-zinc-700/85 dark:bg-zinc-900/92"
      >
        <Link
          href="/"
          className={clsx(
            'flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] transition',
            pathname === '/'
              ? 'font-semibold text-accent'
              : 'text-zinc-500 dark:text-zinc-400',
          )}
        >
          <IconHome className="size-4" />
          <span>首页</span>
        </Link>
        <button
          type="button"
          onClick={() => setHubOpen((v) => !v)}
          className={clsx(
            'flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-medium transition',
            hubOpen
              ? 'bg-accent text-white'
              : 'bg-accent/12 text-accent',
          )}
        >
          <IconLayers className="size-4" />
          <span>全部功能</span>
        </button>
        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(new CustomEvent('ayin:vinyl-open'))
          }
          className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] text-zinc-500 transition hover:text-accent dark:text-zinc-400"
        >
          <IconDisc className="size-4" />
          <span>黑胶</span>
        </button>
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(
              new KeyboardEvent('keydown', { key: 'j', ctrlKey: true }),
            )
          }}
          className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] text-zinc-500 transition hover:text-accent dark:text-zinc-400"
        >
          <IconSparkles className="size-4" />
          <span>搜索</span>
        </button>
        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(new CustomEvent('ayin:studio-toggle'))
          }
          className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] text-zinc-500 transition hover:text-accent dark:text-zinc-400"
        >
          <IconPalette className="size-4" />
          <span>外观</span>
        </button>
      </nav>
    </>
  )
}
