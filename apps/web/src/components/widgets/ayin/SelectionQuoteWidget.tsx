'use client'

import { useEffect, useState } from 'react'

import { IconBookmark, IconCopy, IconLink, IconQuote } from './AyinIcons'

export const CLIPBOOK_STORAGE_KEY = 'ayin-reading-clipbook-v1'

interface SelectionBox {
  text: string
  x: number
  y: number
}

/**
 * Contextual Text-Selection Popover (Medium / Yohaku editorial craft).
 * Highlights any 8-220 char text selection and offers 1-click Quote Copy,
 * Chrome Text-Fragment Deep Link, or instant Quote Poster generation.
 */
export const SelectionQuoteWidget = () => {
  const [box, setBox] = useState<SelectionBox | null>(null)

  useEffect(() => {
    const updateSelection = () => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed) {
        setBox(null)
        return
      }
      const anchorEl = sel.anchorNode?.parentElement
      if (
        anchorEl?.closest(
          'input, textarea, [contenteditable="true"], [role="dialog"]',
        )
      ) {
        setBox(null)
        return
      }
      const text = sel.toString().replace(/\s+/g, ' ').trim()
      if (text.length < 8 || text.length > 220) {
        setBox(null)
        return
      }
      const range = sel.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setBox(null)
        return
      }
      const clampedX = Math.max(
        130,
        Math.min(window.innerWidth - 130, rect.left + rect.width / 2),
      )
      const topY = rect.top > 64 ? rect.top - 46 : rect.bottom + 10
      setBox({ text, x: clampedX, y: topY })
    }

    const onMouseUp = () => window.setTimeout(updateSelection, 16)
    const onScroll = () => setBox(null)

    document.addEventListener('mouseup', onMouseUp)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  if (!box) return null

  const copyQuote = () => {
    const formatted = `“${box.text}”\n—— 摘自 ${document.title} (${window.location.href})`
    void navigator.clipboard
      ?.writeText(formatted)
      .then(() =>
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: '已复制带出处引用文本' }),
        ),
      )
      .catch(() => {})
    setBox(null)
  }

  const copyDeepLink = () => {
    const fragment = encodeURIComponent(box.text.slice(0, 60))
    const base = window.location.href.split('#')[0]
    const url = `${base}#:~:text=${fragment}`
    void navigator.clipboard
      ?.writeText(url)
      .then(() =>
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: '已复制高亮定位直链' }),
        ),
      )
      .catch(() => {})
    setBox(null)
  }

  const openQuotePoster = () => {
    const quote = box.text
    setBox(null)
    window.getSelection()?.removeAllRanges()
    window.dispatchEvent(
      new CustomEvent('ayin:poster-open', {
        detail: { quote: `“${quote}”` },
      }),
    )
  }

  const saveToClipbook = () => {
    const clip = {
      id: `clip-${Date.now()}`,
      text: box.text,
      title: document.title.replace(/\s*[-|].*$/, '') || '站内摘录',
      url: window.location.pathname,
      date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    }
    try {
      const prev = JSON.parse(localStorage.getItem(CLIPBOOK_STORAGE_KEY) || '[]')
      const next = [clip, ...(Array.isArray(prev) ? prev : [])].slice(0, 60)
      localStorage.setItem(CLIPBOOK_STORAGE_KEY, JSON.stringify(next))
    } catch {}
    window.dispatchEvent(new CustomEvent('ayin:clipbook-updated'))
    window.dispatchEvent(
      new CustomEvent('ayin:toast', {
        detail: '已收入个人金句剪报本（按 N 随时翻阅）',
      }),
    )
    setBox(null)
    window.getSelection()?.removeAllRanges()
  }

  return (
    <div
      style={{ left: `${box.x}px`, top: `${box.y}px` }}
      onMouseDown={(e) => e.preventDefault()}
      className="fixed z-[72] flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-zinc-200/90 bg-white/95 p-1 text-[11px] font-medium text-zinc-700 shadow-xl backdrop-blur-xl dark:border-zinc-700/90 dark:bg-zinc-900/95 dark:text-zinc-200"
      role="toolbar"
      aria-label="划词快捷操作"
    >
      <button
        type="button"
        onClick={copyQuote}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition hover:bg-accent/12 hover:text-accent"
      >
        <IconCopy className="size-3.5" />
        <span>引用</span>
      </button>
      <span className="h-3.5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <button
        type="button"
        onClick={copyDeepLink}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition hover:bg-accent/12 hover:text-accent"
      >
        <IconLink className="size-3.5" />
        <span>锚点</span>
      </button>
      <span className="h-3.5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <button
        type="button"
        onClick={saveToClipbook}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition hover:bg-accent/12 hover:text-accent"
      >
        <IconBookmark className="size-3.5" />
        <span>剪报</span>
      </button>
      <span className="h-3.5 w-px bg-zinc-200 dark:bg-zinc-700" />
      <button
        type="button"
        onClick={openQuotePoster}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition hover:bg-accent/12 hover:text-accent"
      >
        <IconQuote className="size-3.5" />
        <span>金句海报</span>
      </button>
    </div>
  )
}
