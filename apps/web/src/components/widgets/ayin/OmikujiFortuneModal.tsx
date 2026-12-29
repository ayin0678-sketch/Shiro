'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import { IconRefresh, IconShare, IconSparkles } from './AyinIcons'

interface FortuneSlip {
  number: string
  rank: string
  jp: string
  poem: string
  good: string
  avoid: string
  luckyColor: string
}

const FORTUNES: FortuneSlip[] = [
  {
    number: '第一番',
    rank: '大吉',
    jp: 'DAIKICHI',
    poem: '春风拂海岬，云开见晴空；所念皆有回响，所行皆成风景。',
    good: '重构旧代码 · 补一部治愈番 · 写一篇长文',
    avoid: '自我怀疑 · 错过落日',
    luckyColor: '初音青 #33A6B8',
  },
  {
    number: '第七番',
    rank: '大吉',
    jp: 'DAIKICHI',
    poem: '星河入清梦，灵感如泉涌；今日提交必一次构建绿灯。',
    good: '折腾新创意 · 整理图床画廊 · 听纯音乐',
    avoid: '忘记保存草稿',
    luckyColor: '晴空蓝 #38BDF8',
  },
  {
    number: '第十二番',
    rank: '中吉',
    jp: 'CHUKICHI',
    poem: '细雨润青苔，慢煮一杯茶；不急于赶路，反能看见微光。',
    good: '开白噪音读书 · 喝足八杯水 · 散步',
    avoid: '三心二意 · 焦虑内耗',
    luckyColor: '暖纸白 #FAF7F2',
  },
  {
    number: '第十九番',
    rank: '中吉',
    jp: 'CHUKICHI',
    poem: '樱花随风落，清歌伴夜行；偶遇久违的好旋律与好心情。',
    good: '切一首 ACG 歌单 · 给未来的自己写信',
    avoid: '深夜猛灌咖啡',
    luckyColor: '樱花粉 #EC4899',
  },
  {
    number: '第二十四番',
    rank: '吉',
    jp: 'KICHI',
    poem: '林深见晨光，心静自然凉；专注做好手头一件小事便足矣。',
    good: '开一个 25 分钟番茄钟 · 清理桌面',
    avoid: '盲目开新坑',
    luckyColor: '森系翡翠 #10B981',
  },
  {
    number: '第三十一番',
    rank: '小吉',
    jp: 'SHOKICHI',
    poem: '平淡即是福，微风亦温柔；把喜欢的日常认真记录下来。',
    good: '写一条简短手记 · 打卡今日微习惯',
    avoid: '熬夜改线上配置',
    luckyColor: '落日琥珀 #D97706',
  },
  {
    number: '第三十八番',
    rank: '末吉',
    jp: 'SUEKICHI',
    poem: '山重水复处，且停一停脚步；深呼吸三次，好运正在转角。',
    good: '做 4-2-4 呼吸放松 · 听 SomaFM 电台',
    avoid: '勉强自己硬撑',
    luckyColor: '暮光紫 #8B5CF6',
  },
]

const STORAGE_KEY = 'ayin-omikuji-daily-v1'

function getTodayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const OmikujiFortuneModal = () => {
  const [open, setOpen] = useState(false)
  const [slipIdx, setSlipIdx] = useState(0)
  const [shaking, setShaking] = useState(false)
  const [dateStr, setDateStr] = useState('')

  const loadOrDraw = (force = false) => {
    const today = getTodayStr()
    setDateStr(today)
    if (!force) {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
        if (saved.date === today && typeof saved.idx === 'number') {
          setSlipIdx(saved.idx % FORTUNES.length)
          return
        }
      } catch {}
    }
    const next = Math.floor(Math.random() * FORTUNES.length)
    setSlipIdx(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, idx: next }))
    } catch {}
  }

  useEffect(() => {
    const onOpen = () => {
      loadOrDraw(false)
      setOpen(true)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (
        !isInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'o'
      ) {
        e.preventDefault()
        loadOrDraw(false)
        setOpen((v) => !v)
        return
      }
      if (open && e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('ayin:omikuji-open', onOpen)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:omikuji-open', onOpen)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const redraw = () => {
    setShaking(true)
    window.setTimeout(() => {
      loadOrDraw(true)
      setShaking(false)
    }, 360)
  }

  if (!open) return null

  const slip = FORTUNES[slipIdx] || FORTUNES[0]

  const shareAsPoster = () => {
    setOpen(false)
    window.dispatchEvent(
      new CustomEvent('ayin:poster-open', {
        detail: {
          title: `今日御神签 · ${slip.rank}（${slip.number}）`,
          quote: `${slip.poem}  宜：${slip.good}`,
        },
      }),
    )
  }

  return (
    <div
      className="fixed inset-0 z-[78] flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="今日御神签"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={clsx(
          'relative w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200/90 bg-[#fffdf9] p-6 shadow-2xl transition-transform duration-300 dark:border-zinc-800 dark:bg-zinc-900',
          shaking && 'scale-[0.97] rotate-1',
        )}
      >
        {/* Top Shrine Paper Border Accent */}
        <div className="mb-4 flex items-center justify-between border-b border-dashed border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 font-mono text-[10.5px] tracking-[0.2em] text-zinc-400">
            <IconSparkles className="size-3.5 text-accent" />
            <span>OMIKUJI · {dateStr}</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="关闭御神签"
            className="text-base leading-none text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            ×
          </button>
        </div>

        {/* Center Stamp & Rank */}
        <div className="my-4 flex flex-col items-center text-center">
          <span className="font-mono text-[10px] tracking-[0.24em] text-zinc-400">
            {slip.number} · {slip.jp}
          </span>
          <div className="mt-2.5 flex size-20 items-center justify-center rounded-2xl border-2 border-accent/70 bg-accent/8 font-serif text-3xl font-bold tracking-widest text-accent shadow-inner">
            {slip.rank}
          </div>
          <p className="mt-4 font-serif text-sm leading-7 text-zinc-700 dark:text-zinc-200">
            “{slip.poem}”
          </p>
        </div>

        {/* Omens Detail Box */}
        <div className="space-y-2 rounded-xl border border-zinc-100 bg-zinc-50/80 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="flex gap-2">
            <span className="shrink-0 rounded bg-accent/12 px-1.5 py-0.5 font-semibold text-accent">
              宜
            </span>
            <span className="text-zinc-600 dark:text-zinc-300">{slip.good}</span>
          </div>
          <div className="flex gap-2">
            <span className="shrink-0 rounded bg-zinc-200/80 px-1.5 py-0.5 font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              忌
            </span>
            <span className="text-zinc-500 dark:text-zinc-400">{slip.avoid}</span>
          </div>
          <div className="flex items-center justify-between border-t border-zinc-200/60 pt-2 text-[11px] text-zinc-400 dark:border-zinc-800">
            <span>今日幸运色</span>
            <span className="font-mono text-zinc-600 dark:text-zinc-300">
              {slip.luckyColor}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={redraw}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 py-2 text-xs font-medium text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
          >
            <IconRefresh className={clsx('size-3.5', shaking && 'animate-spin')} />
            <span>再摇一次签筒</span>
          </button>
          <button
            type="button"
            onClick={shareAsPoster}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            <IconShare className="size-3.5" />
            <span>生成运势海报</span>
          </button>
        </div>
      </div>
    </div>
  )
}
