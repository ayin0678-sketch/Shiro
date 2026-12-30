'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import {
  IconCheck,
  IconClock,
  IconCopy,
  IconGamepad,
  IconTrash,
} from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

export interface GameUidItem {
  id: string
  game: string
  server: string
  uid: string
  note: string
}

export const GAME_UIDS_STORAGE_KEY = 'ayin-game-uids-v1'

export const DEFAULT_GAME_UIDS: GameUidItem[] = [
  {
    id: 'g-genshin',
    game: '原神',
    server: '天空岛服',
    uid: '100860001',
    note: '日常探索与风景摄影',
  },
  {
    id: 'g-hsr',
    game: '崩坏：星穹铁道',
    server: '星穹列车服',
    uid: '100123456',
    note: '开拓旅途慢节奏体验',
  },
  {
    id: 'g-wuwa',
    game: '鸣潮',
    server: '国服',
    uid: '102030405',
    note: '大世界跑图与声骸收集',
  },
  {
    id: 'g-steam',
    game: 'Steam',
    server: 'Global',
    uid: 'ayin_garden',
    note: '独立游戏与剧情佳作',
  },
]

function formatCountdown(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  const hms = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  return days > 0 ? `${days}天 ${hms}` : hms
}

function getNextDailyReset(now: Date) {
  const next = new Date(now)
  next.setHours(4, 0, 0, 0)
  if (now.getTime() >= next.getTime()) next.setDate(next.getDate() + 1)
  return next
}

function getNextWeeklyReset(now: Date) {
  const next = new Date(now)
  const day = next.getDay()
  const daysUntilMon = day === 1 && now.getHours() < 4 ? 0 : (8 - day) % 7 || 7
  next.setDate(next.getDate() + daysUntilMon)
  next.setHours(4, 0, 0, 0)
  return next
}

/**
 * Inspired by makicat-blog's GameResetBanner + GameUidCards.
 * Live 04:00 daily/weekly ACG game reset countdown + customizable one-click copy UID passcards.
 */
export const GameZoneCard = () => {
  const [uids, setUids] = useState<GameUidItem[]>(DEFAULT_GAME_UIDS)
  const [now, setNow] = useState<Date | null>(null)
  const [copiedId, setCopiedId] = useState('')
  const [editing, setEditing] = useState(false)
  const [newGame, setNewGame] = useState('')
  const [newServer, setNewServer] = useState('')
  const [newUid, setNewUid] = useState('')

  useEffect(() => {
    setNow(new Date())
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    try {
      const saved = localStorage.getItem(GAME_UIDS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) setUids(parsed)
      }
    } catch {}
    return () => window.clearInterval(timer)
  }, [])

  const persist = (next: GameUidItem[]) => {
    setUids(next)
    try {
      localStorage.setItem(GAME_UIDS_STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  const copyUid = (item: GameUidItem) => {
    void navigator.clipboard
      ?.writeText(item.uid)
      .then(() => {
        setCopiedId(item.id)
        window.dispatchEvent(
          new CustomEvent('ayin:toast', {
            detail: `已复制 ${item.game} UID：${item.uid}`,
          }),
        )
        window.setTimeout(() => setCopiedId(''), 1800)
      })
      .catch(() => {})
  }

  const handleAddUid = (e: FormEvent) => {
    e.preventDefault()
    if (!newGame.trim() || !newUid.trim()) return
    const created: GameUidItem = {
      id: `g-${Date.now()}`,
      game: newGame.trim(),
      server: newServer.trim() || '国服',
      uid: newUid.trim(),
      note: '欢迎加好友一起联机',
    }
    persist([...uids, created])
    setNewGame('')
    setNewServer('')
    setNewUid('')
  }

  const dailyLeft = now
    ? formatCountdown(getNextDailyReset(now).getTime() - now.getTime())
    : '--:--:--'
  const weeklyLeft = now
    ? formatCountdown(getNextWeeklyReset(now).getTime() - now.getTime())
    : '--:--:--'

  return (
    <section className="mb-8 space-y-4">
      <SpotlightCard className="p-5">
        {/* Top Row: Live Daily & Weekly Reset Countdown */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <IconGamepad className="size-4 text-accent" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              二次元游戏档案 · 日常刷新与 UID 名片
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50/90 px-2.5 py-1 font-mono text-[11px] text-zinc-600 tabular-nums dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300">
              <IconClock className="size-3 text-accent" />
              <span>每日 04:00 · {dailyLeft}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50/90 px-2.5 py-1 font-mono text-[11px] text-zinc-600 tabular-nums dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300">
              <span>周本刷新 · {weeklyLeft}</span>
            </span>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-400"
            >
              {editing ? '完成编辑' : '自定义 UID'}
            </button>
          </div>
        </div>

        {/* Add UID Form when editing */}
        {editing && (
          <form
            onSubmit={handleAddUid}
            className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-accent/35 bg-accent/5 p-3 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              value={newGame}
              onChange={(e) => setNewGame(e.target.value)}
              placeholder="游戏名（如 绝区零）"
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={newServer}
              onChange={(e) => setNewServer(e.target.value)}
              placeholder="区服（如 国服 / 亚服）"
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              required
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="你的 UID / ID"
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
            >
              + 添加 UID 卡片
            </button>
          </form>
        )}

        {/* Copyable Game UID Passcards */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {uids.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/75 p-3.5 transition hover:border-accent/60 dark:border-zinc-800 dark:bg-zinc-800/45"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.game}
                  </div>
                  <div className="mt-0.5 text-[10px] text-zinc-400">
                    {item.server}
                  </div>
                </div>
                {editing && (
                  <button
                    type="button"
                    onClick={() => persist(uids.filter((u) => u.id !== item.id))}
                    aria-label={`删除 ${item.game}`}
                    className="text-zinc-400 hover:text-rose-500"
                  >
                    <IconTrash className="size-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-zinc-200/80 pt-2.5 dark:border-zinc-700/80">
                <span className="truncate font-mono text-xs font-medium text-accent">
                  {item.uid}
                </span>
                <button
                  type="button"
                  onClick={() => copyUid(item)}
                  aria-label={`复制 ${item.game} UID`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200/85 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600 transition active:scale-95 hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  {copiedId === item.id ? (
                    <>
                      <IconCheck className="size-3 text-emerald-500" />
                      <span>已复制</span>
                    </>
                  ) : (
                    <>
                      <IconCopy className="size-3" />
                      <span>复制</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </section>
  )
}
