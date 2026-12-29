'use client'

import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconArrowRight, IconSparkles } from './AyinIcons'

interface TickerNote {
  text: string
  href: string
  tag: string
}

const FALLBACK_NOTES: TickerNote[] = [
  {
    tag: '手记',
    text: '数字花园已进化至 v3.1：支持星图导航、StandBy 翻页时钟与随身工具箱。',
    href: '/uses#changelog',
  },
  {
    tag: '近况',
    text: '正在把零成本云端建站与 26,268 张图床迁徙经验沉淀成文字，欢迎常来坐坐。',
    href: '/now',
  },
  {
    tag: '彩蛋',
    text: '试试按 ~ 打开交互终端、按 F 进入翻页屏保、或按 O 抽一支今日御神签。',
    href: '/graph',
  },
]

/**
 * Inspired by everfu/hexo-theme-solitude's single-line Essay Ticker Bar.
 * Fetches live recent notes from Mix Space API with graceful curated fallbacks.
 */
export const EssayTickerBar = () => {
  const [items, setItems] = useState<TickerNote[]>(FALLBACK_NOTES)
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    let active = true
    fetch('https://api.ayin123.online/api/v2/notes?size=5')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || res.data.length === 0) return
        const liveNotes: TickerNote[] = res.data
          .filter((n: { title?: string }) => n?.title)
          .slice(0, 5)
          .map((n: { title: string; nid?: number }) => ({
            tag: '最新手记',
            text: n.title,
            href: n.nid ? `/notes/${n.nid}` : '/notes',
          }))
        if (liveNotes.length > 0) {
          setItems([...liveNotes, ...FALLBACK_NOTES.slice(0, 1)])
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (paused || items.length <= 1) return
    const timer = window.setInterval(() => {
      setIdx((i) => (i + 1) % items.length)
    }, 4800)
    return () => window.clearInterval(timer)
  }, [paused, items.length])

  const current = items[idx] || items[0]

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="ayin-bento-card flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-2.5 text-xs shadow-xs backdrop-blur-md transition hover:border-accent/45 dark:border-zinc-800/80 dark:bg-zinc-900/75"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-accent/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
          <IconSparkles className="size-3" />
          <span>{current.tag}</span>
        </span>
        <Link
          href={current.href}
          className="min-w-0 flex-1 truncate text-zinc-700 transition hover:text-accent dark:text-zinc-200"
        >
          {current.text}
        </Link>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden font-mono text-[10px] text-zinc-400 tabular-nums sm:inline">
          {idx + 1}/{items.length}
        </span>
        <Link
          href="/notes"
          aria-label="前往全部手记"
          className="inline-flex items-center gap-1 text-[11px] text-zinc-400 transition hover:text-accent"
        >
          <span className="hidden sm:inline">手记</span>
          <IconArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}
