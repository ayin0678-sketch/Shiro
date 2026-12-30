'use client'

import clsx from 'clsx'

import { Link, usePathname } from '~/i18n/navigation'

import {
  IconHome,
  IconImage,
  IconPalette,
  IconPen,
  IconSparkles,
} from './AyinIcons'

/**
 * Inspired by makicat-blog's MobileBottomDock.
 * Visible ONLY on mobile viewports (< md / 768px) for effortless one-handed thumb navigation.
 * Completely hidden on desktop (md:hidden) so desktop layouts stay 100% uncluttered.
 */
export const MobileBottomDock = () => {
  const pathname = usePathname()

  return (
    <nav
      aria-label="移动端底部快捷导航"
      className="fixed inset-x-3 bottom-3 z-[45] mx-auto flex max-w-sm items-center justify-around rounded-2xl border border-zinc-200/85 bg-white/88 px-2 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.14)] backdrop-blur-xl md:hidden dark:border-zinc-700/85 dark:bg-zinc-900/90"
    >
      <Link
        href="/"
        className={clsx(
          'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] transition',
          pathname === '/'
            ? 'font-semibold text-accent'
            : 'text-zinc-500 dark:text-zinc-400',
        )}
      >
        <IconHome className="size-4" />
        <span>首页</span>
      </Link>
      <Link
        href="/posts"
        className={clsx(
          'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] transition',
          pathname?.startsWith('/posts')
            ? 'font-semibold text-accent'
            : 'text-zinc-500 dark:text-zinc-400',
        )}
      >
        <IconPen className="size-4" />
        <span>文稿</span>
      </Link>
      <button
        type="button"
        onClick={() => {
          window.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'j', ctrlKey: true }),
          )
        }}
        className="flex flex-col items-center gap-0.5 rounded-xl bg-accent/12 px-3.5 py-1 text-[10px] font-medium text-accent"
      >
        <IconSparkles className="size-4" />
        <span>控制台</span>
      </button>
      <Link
        href="/gallery"
        className={clsx(
          'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] transition',
          pathname?.startsWith('/gallery')
            ? 'font-semibold text-accent'
            : 'text-zinc-500 dark:text-zinc-400',
        )}
      >
        <IconImage className="size-4" />
        <span>画廊</span>
      </Link>
      <button
        type="button"
        onClick={() =>
          window.dispatchEvent(new CustomEvent('ayin:studio-toggle'))
        }
        className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] text-zinc-500 transition hover:text-accent dark:text-zinc-400"
      >
        <IconPalette className="size-4" />
        <span>外观</span>
      </button>
    </nav>
  )
}
