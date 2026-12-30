'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { IconClock, IconSparkles, IconTrash } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface AnniversaryItem {
  id: string
  title: string
  date: string // YYYY-MM-DD
  note: string
  custom?: boolean
}

const ANNI_KEY = 'ayin-anniversaries-v1'

const DEFAULT_ANNIVERSARIES: AnniversaryItem[] = [
  {
    id: 'an-launch',
    title: 'ayin 的数字花园启航',
    date: '2026-12-28',
    note: '零成本云端全栈上线纪念日',
  },
  {
    id: 'an-newyear',
    title: '2027 新年钟声',
    date: '2027-01-01',
    note: '迎接新一年的第一束晨光',
  },
  {
    id: 'an-summer',
    title: '夏日海岸线日落计划',
    date: '2027-07-15',
    note: '带着相机去看一次盛夏海面',
  },
]

function calcDayDiff(dateStr: string, now: Date) {
  const target = new Date(`${dateStr}T00:00:00`)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export const AnniversaryCardsSection = () => {
  const [items, setItems] = useState<AnniversaryItem[]>(DEFAULT_ANNIVERSARIES)
  const [now, setNow] = useState<Date | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    setNow(new Date())
    try {
      const saved = JSON.parse(localStorage.getItem(ANNI_KEY) || 'null')
      if (Array.isArray(saved) && saved.length > 0) setItems(saved)
    } catch {}
  }, [])

  const persist = (next: AnniversaryItem[]) => {
    setItems(next)
    try {
      localStorage.setItem(ANNI_KEY, JSON.stringify(next))
    } catch {}
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date) return
    const created: AnniversaryItem = {
      id: `an-${Date.now()}`,
      title: title.trim(),
      date,
      note: note.trim() || '值得铭记的一天',
      custom: true,
    }
    persist([created, ...items])
    setTitle('')
    setDate('')
    setNote('')
    setAddOpen(false)
  }

  return (
    <section className="mt-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-accent uppercase">
            <IconClock className="size-3.5" />
            <span>TIME MILESTONES · 纪念日与倒数墙</span>
          </div>
          <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            记住走过的刻度，也期待未到的远方
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen((v) => !v)}
          className="rounded-xl border border-zinc-200/90 bg-white/85 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-300"
        >
          {addOpen ? '收起表单' : '+ 记下重要日子'}
        </button>
      </div>

      {addOpen && (
        <form
          onSubmit={handleAdd}
          className="ayin-bento-card mb-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-accent/40 bg-white/92 p-4 shadow-md sm:grid-cols-12 dark:bg-zinc-900/92"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="纪念日名称（如：旅行出发）"
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-4 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="一句话备注（可选）"
            className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="rounded-xl bg-accent px-3 py-2 text-xs font-medium text-white hover:opacity-90 sm:col-span-2"
          >
            保存纪念日
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {items.map((item) => {
          const diff = now ? calcDayDiff(item.date, now) : 0
          const isFuture = diff > 0
          const isToday = diff === 0
          const absDays = Math.abs(diff)
          const badgeText = isToday
            ? '就是今天 ✧'
            : isFuture
              ? `还有 ${absDays} 天`
              : `已过去 ${absDays} 天`
          const codeTag = isToday
            ? 'D-DAY'
            : isFuture
              ? `D-${absDays}`
              : `D+${absDays}`

          return (
            <SpotlightCard key={item.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-accent/12 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-accent">
                  <IconSparkles className="size-3" />
                  <span>{codeTag}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    {item.date}
                  </span>
                  {item.custom && (
                    <button
                      type="button"
                      onClick={() =>
                        persist(items.filter((x) => x.id !== item.id))
                      }
                      aria-label="删除纪念日"
                      className="text-zinc-400 hover:text-rose-500"
                    >
                      <IconTrash className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {item.note}
              </p>

              <div className="mt-4 border-t border-dashed border-zinc-200/80 pt-3 dark:border-zinc-800">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-accent">{badgeText}</span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {isFuture ? 'COUNTDOWN' : 'MEMORY'}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          )
        })}
      </div>
    </section>
  )
}
