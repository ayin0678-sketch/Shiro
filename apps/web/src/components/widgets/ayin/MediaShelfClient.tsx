'use client'

import clsx from 'clsx'
import type { ComponentType, FormEvent, SVGProps } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconBook,
  IconFilm,
  IconLayers,
  IconShuffle,
  IconSparkles,
  IconTv,
} from './AyinIcons'
import { GameZoneCard } from './GameZoneCard'
import { SpotlightCard } from './SpotlightCard'

type MediaKind = 'anime' | 'movie' | 'book'
type MediaStatus = 'watching' | 'done' | 'wishlist'

interface MediaItem {
  id: string
  title: string
  creator: string
  year: string
  kind: MediaKind
  status: MediaStatus
  rating: number
  tag: string
  accent: string
  note: string
  quote?: string
  custom?: boolean
}

const STORAGE_KEY = 'ayin-media-shelf-v1'

const KIND_META: Record<
  MediaKind,
  { label: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }
> = {
  anime: { label: '番剧 / 动画', Icon: IconTv },
  movie: { label: '电影 / 剧集', Icon: IconFilm },
  book: { label: '书籍 / 漫画', Icon: IconBook },
}

const STATUS_META: Record<
  MediaStatus,
  { label: string; badgeClass: string }
> = {
  watching: {
    label: '在看',
    badgeClass: 'bg-accent/15 text-accent border-accent/35',
  },
  done: {
    label: '已阅',
    badgeClass:
      'bg-emerald-500/12 text-emerald-600 border-emerald-500/30 dark:text-emerald-400',
  },
  wishlist: {
    label: '想看',
    badgeClass:
      'bg-amber-500/12 text-amber-600 border-amber-500/30 dark:text-amber-400',
  },
}

const DEFAULT_ITEMS: MediaItem[] = [
  {
    id: 'anime-frieren',
    title: '葬送的芙莉莲',
    creator: 'Madhouse / 斋藤圭一郎',
    year: '2024',
    kind: 'anime',
    status: 'done',
    rating: 5,
    tag: '治愈 · 旅途',
    accent: 'from-teal-400/80 to-sky-400/80',
    note: '用最温柔克制的笔触讲时间、离别与重逢。音乐和光影美到每一帧都可以截成壁纸。',
    quote: '「了解人类本身，就是一段漫长而温柔的旅程。」',
  },
  {
    id: 'anime-bocchi',
    title: '孤独摇滚！',
    creator: 'CloverWorks',
    year: '2022',
    kind: 'anime',
    status: 'done',
    rating: 5,
    tag: '音乐 · 青春',
    accent: 'from-pink-400/80 to-rose-400/80',
    note: '社恐吉他手与下北泽 Livehouse 的绚丽碰撞，演出的创意与热诚让人反复刷不腻。',
    quote: '「就算笨拙，也要把心里的声音弹出去。」',
  },
  {
    id: 'anime-violet',
    title: '紫罗兰永恒花园',
    creator: '京都动画',
    year: '2018',
    kind: 'anime',
    status: 'watching',
    rating: 5,
    tag: '书信 · 唯美',
    accent: 'from-indigo-400/80 to-cyan-400/80',
    note: '自动手记人偶替人们写下难以言说的心意，也是本站「岁月信箱」的灵感共鸣之一。',
    quote: '「我想知道『我爱你』的含义。」',
  },
  {
    id: 'movie-suzume',
    title: '铃芽之旅',
    creator: '新海诚',
    year: '2023',
    kind: 'movie',
    status: 'done',
    rating: 4,
    tag: '公路 · 动画电影',
    accent: 'from-sky-400/80 to-blue-500/80',
    note: '废墟之门、星空公路与 RADWIMPS 的配乐，非常适合雨天关灯戴耳机重温。',
  },
  {
    id: 'movie-walter-mitty',
    title: '白日梦想家',
    creator: 'Ben Stiller',
    year: '2013',
    kind: 'movie',
    status: 'done',
    rating: 5,
    tag: '冒险 · 自我发现',
    accent: 'from-amber-400/80 to-orange-400/80',
    note: '冰岛滑板下坡的那一段配乐永远能把人从焦虑里拉出来，去看看真实的世界。',
    quote: '「开拓视野，冲破艰险，看见世界，身临其境。」',
  },
  {
    id: 'book-order-of-time',
    title: '时间的秩序',
    creator: '卡洛·罗韦利',
    year: '2019',
    kind: 'book',
    status: 'watching',
    rating: 5,
    tag: '物理 · 诗意科普',
    accent: 'from-violet-400/80 to-fuchsia-400/80',
    note: '把硬核理论物理写成散文诗，适合夜深人静配着白噪音一章一章慢慢读。',
    quote: '「世界由事件而非物体构成。」',
  },
  {
    id: 'book-ddia',
    title: '数据密集型应用系统设计',
    creator: 'Martin Kleppmann',
    year: '2017',
    kind: 'book',
    status: 'wishlist',
    rating: 5,
    tag: '架构 · 工程',
    accent: 'from-emerald-400/80 to-teal-500/80',
    note: '后端与分布式架构常读常新的案头经典，从存储引擎一路讲到流式系统。',
  },
  {
    id: 'anime-yuru-camp',
    title: '摇曳露营△',
    creator: 'C-Station',
    year: '2018',
    kind: 'anime',
    status: 'wishlist',
    rating: 5,
    tag: '露营 · 放松',
    accent: 'from-orange-300/80 to-amber-500/80',
    note: '冬日篝火、富士山脚和热气腾腾的泡面，打工与写代码后的终极电子布洛芬。',
  },
]

const ACCENT_OPTIONS = [
  'from-teal-400/80 to-sky-400/80',
  'from-amber-400/80 to-orange-400/80',
  'from-pink-400/80 to-rose-400/80',
  'from-violet-400/80 to-indigo-400/80',
  'from-emerald-400/80 to-teal-500/80',
]

export const MediaShelfClient = () => {
  const [items, setItems] = useState<MediaItem[]>(DEFAULT_ITEMS)
  const [viewMode, setViewMode] = useState<'cards' | 'bookshelf'>('cards')
  const [kindFilter, setKindFilter] = useState<'all' | MediaKind>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | MediaStatus>('all')
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newCreator, setNewCreator] = useState('')
  const [newKind, setNewKind] = useState<MediaKind>('anime')
  const [newStatus, setNewStatus] = useState<MediaStatus>('watching')
  const [newRating, setNewRating] = useState(5)
  const [newNote, setNewNote] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems([...parsed, ...DEFAULT_ITEMS])
        }
      }
    } catch {}
  }, [])

  const filtered = useMemo(
    () =>
      items.filter(
        (item) =>
          (kindFilter === 'all' || item.kind === kindFilter) &&
          (statusFilter === 'all' || item.status === statusFilter),
      ),
    [items, kindFilter, statusFilter],
  )

  const pickRandom = () => {
    const pool = filtered.length > 0 ? filtered : items
    if (pool.length === 0) return
    const picked = pool[Math.floor(Math.random() * pool.length)]
    setSelected(picked)
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const created: MediaItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      creator: newCreator.trim() || '私人收藏',
      year: String(new Date().getFullYear()),
      kind: newKind,
      status: newStatus,
      rating: newRating,
      tag: KIND_META[newKind].label,
      accent: ACCENT_OPTIONS[Math.floor(Math.random() * ACCENT_OPTIONS.length)],
      note: newNote.trim() || '先收进精神食粮柜，看完再来补短评。',
      custom: true,
    }
    const nextCustom = [created, ...items.filter((i) => i.custom)]
    setItems([...nextCustom, ...DEFAULT_ITEMS])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewTitle('')
    setNewCreator('')
    setNewNote('')
    setAddOpen(false)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>MEDIA SHELF · 书影音阁</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            番剧、光影与书架档案
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            收藏看过的好番、心头好电影和案头好书。点击票根卡片查看短评，也可以摇一摇盲盒随机挑一部。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pickRandom}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white/85 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-accent/60 hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-200"
          >
            <IconShuffle className="size-3.5" />
            <span>随机抽一部</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen((v) => !v)}
            className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            {addOpen ? '收起表单' : '+ 收藏新作品'}
          </button>
        </div>
      </header>

      {/* Game Reset Countdown & Editable UID Cards */}
      <GameZoneCard />

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'anime', 'movie', 'book'] as const).map((k) => {
            const KindIcon = k === 'all' ? null : KIND_META[k].Icon
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition',
                  kindFilter === k
                    ? 'border-accent bg-accent text-white'
                    : 'border-zinc-200/80 bg-white/75 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
                )}
              >
                {KindIcon && <KindIcon className="size-3.5" />}
                <span>
                  {k === 'all' ? `全部 (${items.length})` : KIND_META[k].label}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-zinc-200/80 bg-white/80 p-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-900/80">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={clsx(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition',
                viewMode === 'cards'
                  ? 'bg-accent text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400',
              )}
            >
              <IconLayers className="size-3" />
              <span>票根卡片</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('bookshelf')}
              className={clsx(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition',
                viewMode === 'bookshelf'
                  ? 'bg-accent text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400',
              )}
            >
              <IconBook className="size-3" />
              <span>立体书脊书架</span>
            </button>
          </div>
          {(['all', 'watching', 'done', 'wishlist'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={clsx(
                'rounded-lg px-2.5 py-1 text-[11px] transition',
                statusFilter === st
                  ? 'bg-accent/15 font-medium text-accent'
                  : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200',
              )}
            >
              {st === 'all' ? '全部状态' : STATUS_META[st].label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Form */}
      {addOpen && (
        <form
          onSubmit={handleAdd}
          className="ayin-bento-card mb-8 rounded-2xl border border-accent/40 bg-white/90 p-5 shadow-lg dark:bg-zinc-900/90"
        >
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconSparkles className="size-4 text-accent" />
            <span>添加一部作品到书影音阁（保存在本地浏览器，0 数据库占用）</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="作品名称"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={newCreator}
              onChange={(e) => setNewCreator(e.target.value)}
              placeholder="作者 / 导演 / 制作组"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as MediaKind)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="anime">番剧 / 动画</option>
              <option value="movie">电影 / 剧集</option>
              <option value="book">书籍 / 漫画</option>
            </select>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as MediaStatus)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="watching">在看</option>
              <option value="done">已阅</option>
              <option value="wishlist">想看</option>
            </select>
            <select
              value={newRating}
              onChange={(e) => setNewRating(Number(e.target.value))}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {'★'.repeat(n)} ({n} 星)
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="一句话短评或推荐理由..."
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-500 dark:border-zinc-700"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-1.5 text-xs font-medium text-white hover:opacity-90"
            >
              放上书架
            </button>
          </div>
        </form>
      )}

      {/* VIEW A: Ticket-Stub & Book-Spine Grid OR VIEW B: Interactive 3D Virtual Bookshelf */}
      {viewMode === 'bookshelf' ? (
        <SpotlightCard className="p-6 sm:p-8">
          <div className="mb-4 flex items-center justify-between text-xs text-zinc-400">
            <span>悬停可轻抽书脊，点击直接翻开短评档案</span>
            <span className="font-mono text-[10.5px]">
              VIRTUAL BOOKSHELF · {filtered.length} VOLS
            </span>
          </div>

          <div className="relative rounded-2xl border border-zinc-200/80 bg-[#faf7f2]/80 px-4 pt-10 pb-0 dark:border-zinc-800 dark:bg-zinc-950/55">
            <div className="flex flex-wrap items-end justify-center gap-2.5 sm:justify-start sm:gap-3">
              {filtered.map((item, idx) => {
                const heights = [
                  'h-[224px]',
                  'h-[248px]',
                  'h-[212px]',
                  'h-[238px]',
                  'h-[220px]',
                ]
                const widths = ['w-[54px]', 'w-[60px]', 'w-[50px]', 'w-[58px]']
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    title={`${item.title} · ${item.creator}`}
                    className={clsx(
                      'group relative flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-t-md border border-b-0 border-zinc-300/85 bg-white px-1.5 py-3 shadow-[2px_0_10px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out hover:z-10 hover:-translate-y-4 hover:-rotate-2 hover:border-accent hover:shadow-2xl dark:border-zinc-700/85 dark:bg-zinc-900',
                      heights[idx % heights.length],
                      widths[idx % widths.length],
                    )}
                  >
                    {/* Top Colored Ribbon Band */}
                    <span
                      className={clsx(
                        'absolute inset-x-0 top-0 h-2 bg-gradient-to-r',
                        item.accent,
                      )}
                    />
                    {/* Spine Ridges */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1 w-px bg-zinc-200/70 dark:bg-zinc-800"
                    />
                    <span className="mt-1 font-mono text-[9px] text-zinc-400">
                      {item.year}
                    </span>
                    <span
                      style={{ writingMode: 'vertical-rl' }}
                      className="max-h-[140px] truncate text-xs font-semibold tracking-wider text-zinc-800 transition group-hover:text-accent dark:text-zinc-100"
                    >
                      {item.title}
                    </span>
                    <span className="font-mono text-[9px] text-amber-400">
                      {'★'.repeat(Math.min(3, item.rating))}
                    </span>
                  </button>
                )
              })}
            </div>
            {/* Architectural Shelf Ledge */}
            <div className="h-3.5 w-full rounded-b-xl border-t border-zinc-300/80 bg-gradient-to-b from-zinc-200/90 to-zinc-300/70 shadow-inner dark:border-zinc-700 dark:from-zinc-800 dark:to-zinc-900" />
          </div>
        </SpotlightCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="text-left"
            >
              <SpotlightCard className="h-full overflow-hidden p-0 transition hover:-translate-y-1">
                {/* Top Spine / Ticket Accent Strip */}
                <div
                  className={clsx(
                    'flex h-2 w-full bg-gradient-to-r',
                    item.accent,
                  )}
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        {(() => {
                          const ItemIcon = KIND_META[item.kind].Icon
                          return <ItemIcon className="size-3.5" />
                        })()}
                        <span>{item.year}</span>
                      </span>
                      <span
                        className={clsx(
                          'rounded-md border px-1.5 py-0.5 text-[10px] font-medium',
                          STATUS_META[item.status].badgeClass,
                        )}
                      >
                        {STATUS_META[item.status].label}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                      {item.creator}
                    </p>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {item.note}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-dashed border-zinc-200/80 pt-3 text-[11px] dark:border-zinc-800">
                    <span className="tracking-tight text-amber-400">
                      {'★'.repeat(item.rating)}
                      <span className="text-zinc-300 dark:text-zinc-700">
                        {'★'.repeat(5 - item.rating)}
                      </span>
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      {item.tag}
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </button>
          ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            <div className={clsx('h-2.5 w-full bg-gradient-to-r', selected.accent)} />
            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                    {(() => {
                      const SelIcon = KIND_META[selected.kind].Icon
                      return <SelIcon className="size-3.5 text-accent" />
                    })()}
                    <span>
                      {KIND_META[selected.kind].label} · {selected.year}
                    </span>
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                    {selected.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {selected.creator}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="关闭卡片"
                  className="text-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  ×
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <span
                  className={clsx(
                    'rounded-md border px-2 py-0.5 text-[11px] font-medium',
                    STATUS_META[selected.status].badgeClass,
                  )}
                >
                  {STATUS_META[selected.status].label}
                </span>
                <span className="text-xs text-amber-400">
                  {'★'.repeat(selected.rating)}
                </span>
                <span className="text-[11px] text-zinc-400">{selected.tag}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {selected.note}
              </p>

              {selected.quote && (
                <blockquote className="mt-4 rounded-xl border-l-2 border-accent bg-accent/8 px-3.5 py-2.5 font-serif text-xs leading-relaxed text-zinc-600 italic dark:text-zinc-300">
                  {selected.quote}
                </blockquote>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/gallery" className="transition hover:text-accent">
          ← 光影画廊
        </Link>
        <Link href="/letter" className="transition hover:text-accent">
          前往岁月信箱 →
        </Link>
      </div>
    </div>
  )
}
