'use client'

import clsx from 'clsx'
import type { ComponentType, FormEvent, SVGProps } from 'react'
import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconBook,
  IconCheck,
  IconCode,
  IconHeadphones,
  IconSparkles,
  IconTarget,
  IconTv,
} from './AyinIcons'
import { BucketListSection } from './BucketListSection'
import { SpotlightCard } from './SpotlightCard'

interface NowSnapshot {
  updatedAt: string
  focusTitle: string
  focusDetail: string
  readingTitle: string
  readingDetail: string
  watchingTitle: string
  watchingDetail: string
  listeningTitle: string
  listeningDetail: string
  moodNote: string
  goals: { id: string; text: string; done: boolean }[]
}

const STORAGE_KEY = 'ayin-now-snapshot-v1'

const DEFAULT_SNAPSHOT: NowSnapshot = {
  updatedAt: '2026.12.29',
  focusTitle: '持续打磨 ayin123.online 数字花园',
  focusDetail:
    '把 Shiro × Mix Space 零成本云端架构与免费图床打通，专注打磨极简排版、阅读手感和有趣的小组件。',
  readingTitle: '《时间的秩序》· 卡洛·罗韦利',
  readingDetail:
    '夜晚关灯开着雨声白噪音，每天慢慢翻十页，把打动人的句子顺手记进手记。',
  watchingTitle: '治愈系轻日常番剧重温',
  watchingDetail:
    '《葬送的芙莉莲》与《摇曳露营△》交替下饭，喜欢安静、有风有光的慢节奏画面。',
  listeningTitle: 'ACG 弦乐 × 24h SomaFM 国际电台',
  listeningDetail:
    '写代码时听 Groove Salad，深夜发呆时单曲循环网易云 ACG 精选歌单。',
  moodNote:
    '把复杂的事情一点点拆解做完，很有成就感。接下来打算认真写几篇关于零成本建站与图床迁移的复盘长文。',
  goals: [
    { id: 'g1', text: '完成博客全套零成本云端迁移与国内直连', done: true },
    { id: 'g2', text: '把旧服务器 26,268 张图片零丢失迁至 Cloudflare', done: true },
    { id: 'g3', text: '换上心仪的高清个人头像并发布第一篇长文', done: false },
    { id: 'g4', text: '在岁月信箱封存一封寄往 2027 年的信', done: false },
  ],
}

export const NowPageClient = () => {
  const [data, setData] = useState<NowSnapshot>(DEFAULT_SNAPSHOT)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && typeof parsed.focusTitle === 'string') {
          setData(parsed)
        }
      }
    } catch {}
  }, [])

  const persist = (next: NowSnapshot) => {
    setData(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  const toggleGoal = (id: string) => {
    const next: NowSnapshot = {
      ...data,
      goals: data.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
    }
    persist(next)
  }

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    const today = new Date()
    const stamp = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`
    persist({ ...data, updatedAt: stamp })
    setEditing(false)
  }

  const tiles: {
    label: string
    Icon: ComponentType<SVGProps<SVGSVGElement>>
    title: string
    detail: string
  }[] = [
    {
      label: 'FOCUS · 正在折腾',
      Icon: IconCode,
      title: data.focusTitle,
      detail: data.focusDetail,
    },
    {
      label: 'READING · 正在阅读',
      Icon: IconBook,
      title: data.readingTitle,
      detail: data.readingDetail,
    },
    {
      label: 'WATCHING · 最近在看',
      Icon: IconTv,
      title: data.watchingTitle,
      detail: data.watchingDetail,
    },
    {
      label: 'LISTENING · 正在循环',
      Icon: IconHeadphones,
      title: data.listeningTitle,
      detail: data.listeningDetail,
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span>NOW · 此时此刻</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            最近在做些什么
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            受 Derek Sivers 的{' '}
            <span className="font-mono text-xs text-accent">/now</span>{' '}
            理念启发：记录这个阶段真正投入时间的事、正在读的书与心境切片。最近更新于{' '}
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
              {data.updatedAt}
            </span>
            。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="rounded-xl border border-zinc-200/85 bg-white/85 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-200"
        >
          {editing ? '取消编辑' : '更新此刻近况'}
        </button>
      </header>

      {/* Inline Editor */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="ayin-bento-card mb-8 space-y-3 rounded-2xl border border-accent/40 bg-white/92 p-5 shadow-lg dark:bg-zinc-900/92"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={data.focusTitle}
              onChange={(e) => setData({ ...data, focusTitle: e.target.value })}
              placeholder="正在折腾（标题）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={data.readingTitle}
              onChange={(e) =>
                setData({ ...data, readingTitle: e.target.value })
              }
              placeholder="正在阅读"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={data.watchingTitle}
              onChange={(e) =>
                setData({ ...data, watchingTitle: e.target.value })
              }
              placeholder="最近在看"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={data.listeningTitle}
              onChange={(e) =>
                setData({ ...data, listeningTitle: e.target.value })
              }
              placeholder="正在循环"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <textarea
            rows={2}
            value={data.moodNote}
            onChange={(e) => setData({ ...data, moodNote: e.target.value })}
            placeholder="此刻心境与碎碎念..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-1.5 text-xs font-medium text-white hover:opacity-90"
            >
              保存本地近况
            </button>
          </div>
        </form>
      )}

      {/* 4 Core Living Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tiles.map(({ label, Icon, title, detail }) => (
          <SpotlightCard key={label} className="p-5">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-400">
              <Icon className="size-3.5 text-accent" />
              <span>{label}</span>
            </div>
            <h2 className="mt-2.5 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              {detail}
            </p>
          </SpotlightCard>
        ))}
      </div>

      {/* Bottom Split: Mood Essay + Interactive Current Goals */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SpotlightCard className="p-5 lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-400">
            <IconSparkles className="size-3.5 text-accent" />
            <span>STATE OF MIND · 心境摘录</span>
          </div>
          <p className="mt-3 font-serif text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            “{data.moodNote}”
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-400">
              <IconTarget className="size-3.5 text-accent" />
              <span>CURRENT GOALS · 近期清单</span>
            </div>
            <span className="font-mono text-[11px] text-accent tabular-nums">
              {data.goals.filter((g) => g.done).length}/{data.goals.length}
            </span>
          </div>
          <div className="space-y-2">
            {data.goals.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGoal(g.id)}
                className="flex w-full items-center gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50/75 px-3 py-2 text-left text-xs transition hover:border-accent/40 dark:border-zinc-800 dark:bg-zinc-800/40"
              >
                <span
                  className={clsx(
                    'flex size-4 shrink-0 items-center justify-center rounded border transition',
                    g.done
                      ? 'border-accent bg-accent text-white'
                      : 'border-zinc-300 dark:border-zinc-600',
                  )}
                >
                  {g.done && <IconCheck className="size-3" />}
                </span>
                <span
                  className={clsx(
                    'flex-1',
                    g.done
                      ? 'text-zinc-400 line-through'
                      : 'text-zinc-700 dark:text-zinc-200',
                  )}
                >
                  {g.text}
                </span>
              </button>
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Bucket List / 100 Little Life Goals */}
      <BucketListSection />

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页
        </Link>
        <Link href="/shelf" className="transition hover:text-accent">
          看看书影音阁 →
        </Link>
      </div>
    </div>
  )
}
