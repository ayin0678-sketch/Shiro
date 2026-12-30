'use client'

import { useEffect, useState } from 'react'

import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUp,
  IconClock,
  IconCopy,
  IconDisc,
  IconMoon,
  IconMusic,
  IconPalette,
  IconQuote,
  IconRefresh,
  IconShuffle,
  IconSkipNext,
  IconSparkles,
  IconTerminal,
} from './AyinIcons'

interface MenuState {
  x: number
  y: number
  selectedText: string
}

/**
 * Inspired by AnZhiYu / Heo / Sakurairo's beloved custom frosted-glass right-click menu,
 * crafted in Shiro's unified monochrome SVG aesthetic.
 * Hold Shift + Right-Click anytime for the native browser context menu.
 */
export const CustomContextMenuWidget = () => {
  const [menu, setMenu] = useState<MenuState | null>(null)

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      // Allow native browser context menu with Shift key or inside text inputs/links/media
      if (e.shiftKey) return
      const target = e.target as HTMLElement | null
      if (
        target?.closest(
          'input, textarea, [contenteditable="true"], [role="dialog"]',
        )
      ) {
        return
      }
      e.preventDefault()

      const selectedText = (window.getSelection()?.toString() || '').trim()
      const menuW = 212
      const menuH = selectedText ? 412 : 344
      const x = Math.min(e.clientX, window.innerWidth - menuW - 12)
      const y = Math.min(e.clientY, window.innerHeight - menuH - 12)
      setMenu({
        x: Math.max(12, x),
        y: Math.max(12, y),
        selectedText,
      })
    }

    const close = () => setMenu(null)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }

    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('click', close)
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('click', close)
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  if (!menu) return null

  const fire = (eventName: string, detail?: unknown) => {
    setMenu(null)
    window.dispatchEvent(new CustomEvent(eventName, { detail }))
  }

  return (
    <div
      style={{ left: `${menu.x}px`, top: `${menu.y}px` }}
      onClick={(e) => e.stopPropagation()}
      className="fixed z-[88] w-[212px] overflow-hidden rounded-2xl border border-zinc-200/85 bg-white/88 p-1.5 text-xs text-zinc-700 shadow-2xl backdrop-blur-xl select-none dark:border-zinc-700/85 dark:bg-zinc-900/90 dark:text-zinc-200"
      role="menu"
      aria-label="快捷右键菜单"
    >
      {/* Top 4-Icon Quick Nav Bar */}
      <div className="mb-1 grid grid-cols-4 gap-1 border-b border-zinc-100 pb-1.5 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            setMenu(null)
            window.history.back()
          }}
          title="后退"
          className="flex h-8 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-accent/10 hover:text-accent"
        >
          <IconArrowLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setMenu(null)
            window.history.forward()
          }}
          title="前进"
          className="flex h-8 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-accent/10 hover:text-accent"
        >
          <IconArrowRight className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setMenu(null)
            window.location.reload()
          }}
          title="刷新页面"
          className="flex h-8 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-accent/10 hover:text-accent"
        >
          <IconRefresh className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setMenu(null)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          title="回到顶部"
          className="flex h-8 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-accent/10 hover:text-accent"
        >
          <IconArrowUp className="size-4" />
        </button>
      </div>

      {/* Contextual Selection Actions */}
      {menu.selectedText && (
        <div className="mb-1 border-b border-zinc-100 pb-1 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard
                ?.writeText(menu.selectedText)
                .then(() => fire('ayin:toast', '已复制选中文本'))
                .catch(() => setMenu(null))
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
          >
            <IconCopy className="size-3.5 text-zinc-400" />
            <span>复制选中文字</span>
          </button>
          <button
            type="button"
            onClick={() =>
              fire('ayin:poster-open', { quote: `“${menu.selectedText}”` })
            }
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
          >
            <IconQuote className="size-3.5 text-zinc-400" />
            <span>制成金句海报</span>
          </button>
        </div>
      )}

      {/* Core Blog Controls */}
      <button
        type="button"
        onClick={() => fire('ayin:music-toggle')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconMusic className="size-3.5 text-zinc-400" />
        <span>播放 / 暂停音乐</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:music-next')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconSkipNext className="size-3.5 text-zinc-400" />
        <span>切换下一首歌曲</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:vinyl-open')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconDisc className="size-3.5 text-zinc-400" />
        <span>黑胶沉浸听歌室 (V)</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:wallpaper-next')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconRefresh className="size-3.5 text-zinc-400" />
        <span>切换下一张壁纸</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:theme-ripple', { x: menu.x, y: menu.y })}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconMoon className="size-3.5 text-zinc-400" />
        <span>明暗涟漪切换 (D)</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:studio-toggle')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconPalette className="size-3.5 text-zinc-400" />
        <span>打开外观工坊</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:random-wander')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconShuffle className="size-3.5 text-zinc-400" />
        <span>手气不错 · 随机漫游</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:omikuji-open')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconSparkles className="size-3.5 text-zinc-400" />
        <span>抽一支今日御神签</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:standby-toggle')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconClock className="size-3.5 text-zinc-400" />
        <span>全屏翻页时钟屏保 (F)</span>
      </button>
      <button
        type="button"
        onClick={() => fire('ayin:terminal-toggle')}
        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-accent/10 hover:text-accent"
      >
        <IconTerminal className="size-3.5 text-zinc-400" />
        <span>打开交互终端 (~)</span>
      </button>

      <div className="mt-1 border-t border-zinc-100 px-2.5 pt-1.5 pb-0.5 text-center font-mono text-[9.5px] text-zinc-400 dark:border-zinc-800">
        Shift + 右键 使用系统菜单
      </div>
    </div>
  )
}
