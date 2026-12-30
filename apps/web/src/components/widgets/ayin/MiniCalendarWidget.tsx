'use client'

import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { Link } from '~/i18n/navigation'
import { apiClient } from '~/lib/request'
import { useAggregationSelector } from '~/providers/root/aggregation-data-provider'

import { AcgFocusStrip } from './AcgFocusStrip'
import {
  IconAward,
  IconBook,
  IconCheck,
  IconCode,
  IconDroplet,
  IconMail,
  IconMoon,
  IconSparkles,
} from './AyinIcons'
import { EssayTickerBar } from './EssayTickerBar'
import { GitHubActivityCard } from './GitHubActivityCard'
import { GlobeWeatherCard } from './GlobeWeatherCard'
import { NowAndStackCard } from './NowAndStackCard'
import { ScrambleText } from './ScrambleText'
import { SpotlightCard } from './SpotlightCard'

interface CalendarTodo {
  id: string
  date: string
  title: string
  done?: boolean
}

const TODO_KEY = 'ayin-blog-calendar-todos'
const DAILY_HABITS = [
  { id: 'code', Icon: IconCode, label: '写点代码' },
  { id: 'read', Icon: IconBook, label: '读 10 页书' },
  { id: 'water', Icon: IconDroplet, label: '喝水打卡' },
  { id: 'sleep', Icon: IconMoon, label: '不熬夜' },
] as const
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const WEEKDAY_NAMES = [
  '星期日',
  '星期一',
  '星期二',
  '星期三',
  '星期四',
  '星期五',
  '星期六',
]
const QUOTES = [
  '把喜欢的事情，一点一点做成生活。',
  '保持好奇，保持热爱，奔赴下一场山海。',
  '代码写给机器看，文字写给未来的自己。',
  '慢一点没关系，只要方向是对的。',
  '人间烟火气，最抚凡人心。',
  '愿每一行代码都有回响，每一个瞬间都值得珍藏。',
]

const LUNAR_DAYS = [
  '',
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
]
const LUNAR_MONTHS = [
  '', '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '冬月', '腊月',
]
const SOLAR_FESTIVALS: Record<string, string> = {
  '1-1': '元旦',
  '2-14': '情人节',
  '3-8': '妇女节',
  '4-5': '清明',
  '5-1': '劳动节',
  '5-4': '青年节',
  '6-1': '儿童节',
  '9-10': '教师节',
  '10-1': '国庆节',
  '12-25': '圣诞',
}
const LUNAR_FESTIVALS: Record<string, string> = {
  '1-1': '春节',
  '1-15': '元宵',
  '2-2': '龙抬头',
  '5-5': '端午',
  '7-7': '七夕',
  '7-15': '中元',
  '8-15': '中秋',
  '9-9': '重阳',
  '12-8': '腊八',
  '12-23': '小年',
}

function getLunar(date: Date) {
  try {
    const formatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      month: 'numeric',
      day: 'numeric',
    })
    const parts = formatter.formatToParts(date)
    const monthRaw = parts.find((p) => p.type === 'month')?.value || '0'
    const month = Number(monthRaw.replace(/[^\d]/g, '')) || 0
    const day = Number(parts.find((p) => p.type === 'day')?.value || 0)
    return {
      month,
      day,
      monthLabel: LUNAR_MONTHS[month] || '',
      label: LUNAR_DAYS[day] || `${day}日`,
    }
  } catch {
    return { month: 0, day: 0, monthLabel: '', label: '' }
  }
}

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getGreeting(hour: number) {
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早安'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export const MiniCalendarWidget = () => {
  // Use null on SSR to completely eliminate React #418 timezone hydration mismatch
  const [now, setNow] = useState<Date | null>(null)
  const [viewYear, setViewYear] = useState(2026)
  const [viewMonth, setViewMonth] = useState(11)
  const [todos, setTodos] = useState<CalendarTodo[]>([])
  const [editingDate, setEditingDate] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string>('')
  const [todoInput, setTodoInput] = useState('')
  const [doneHabits, setDoneHabits] = useState<string[]>([])
  const [hitokoto, setHitokoto] = useState<{ text: string; from?: string } | null>(
    null,
  )

  const fetchHitokoto = () => {
    fetch('https://v1.hitokoto.cn/?c=a&c=b&c=c&encode=json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.hitokoto) {
          setHitokoto({
            text: String(data.hitokoto),
            from: data.from ? String(data.from) : undefined,
          })
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    fetchHitokoto()
  }, [])

  useEffect(() => {
    try {
      const key = `ayin-habits-${toDateKey(new Date())}`
      const raw = localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) setDoneHabits(parsed)
      }
    } catch {}
  }, [])

  const toggleHabit = (id: string) => {
    setDoneHabits((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
      try {
        localStorage.setItem(
          `ayin-habits-${toDateKey(new Date())}`,
          JSON.stringify(next),
        )
      } catch {}
      return next
    })
  }
  const [expanded, setExpanded] = useState(false)
  const [quoteIdx, setQuoteIdx] = useState(0)

  const siteOwnerName = useAggregationSelector((s) => s.user?.name) || 'ayin'
  const categoryCount = useAggregationSelector((s) => s.categories?.length) ?? 0

  const { data: yearData } = useQuery({
    queryKey: ['home-timeline'],
    queryFn: async () => apiClient.activity.getLastYearPublication(),
  })

  useEffect(() => {
    const current = new Date()
    setNow(current)
    setViewYear(current.getFullYear())
    setViewMonth(current.getMonth())
    setQuoteIdx(current.getDate() % QUOTES.length)

    try {
      const parsed = JSON.parse(localStorage.getItem(TODO_KEY) || '[]')
      if (Array.isArray(parsed)) {
        setTodos(
          parsed.filter(
            (item) =>
              item &&
              typeof item.date === 'string' &&
              typeof item.title === 'string',
          ),
        )
      }
    } catch {}

    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const persistTodos = (next: CalendarTodo[]) => {
    const clipped = next.slice(0, 100)
    setTodos(clipped)
    try {
      localStorage.setItem(TODO_KEY, JSON.stringify(clipped))
    } catch {}
  }

  const activeTodos = useMemo(
    () =>
      todos
        .filter((t) => !t.done)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [todos],
  )

  const totalPosts = yearData?.posts?.length ?? 0
  const totalNotes = yearData?.notes?.length ?? 0

  const postsThisMonth = useMemo(() => {
    const items = [...(yearData?.posts || []), ...(yearData?.notes || [])]
    return items.filter((item) => {
      const d = new Date(item.created)
      return d.getFullYear() === viewYear && d.getMonth() === viewMonth
    }).length
  }, [yearData, viewYear, viewMonth])

  const postDateSet = useMemo(() => {
    const set = new Set<string>()
    for (const item of [
      ...(yearData?.posts || []),
      ...(yearData?.notes || []),
    ]) {
      set.add(toDateKey(new Date(item.created)))
    }
    return set
  }, [yearData])

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate()
    const list: { day: number; date: Date; outside: boolean }[] = []

    for (let i = firstDay - 1; i >= 0; i -= 1) {
      const d = prevMonthDays - i
      list.push({
        day: d,
        date: new Date(viewYear, viewMonth - 1, d),
        outside: true,
      })
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({
        day: d,
        date: new Date(viewYear, viewMonth, d),
        outside: false,
      })
    }
    while (list.length < 42) {
      const d = list.length - firstDay - daysInMonth + 1
      list.push({
        day: d,
        date: new Date(viewYear, viewMonth + 1, d),
        outside: true,
      })
    }
    return list
  }, [viewYear, viewMonth])

  const todayKey = now ? toDateKey(now) : ''
  const tomorrowKey = useMemo(() => {
    if (!now) return ''
    const t = new Date(now)
    t.setDate(t.getDate() + 1)
    return toDateKey(t)
  }, [now])

  const todayLunar = useMemo(() => (now ? getLunar(now) : null), [now])

  const yearProgress = useMemo(() => {
    if (!now) return 0
    const start = new Date(now.getFullYear(), 0, 1).getTime()
    const end = new Date(now.getFullYear() + 1, 0, 1).getTime()
    const pct = ((now.getTime() - start) / (end - start)) * 100
    return Math.min(100, Math.max(0, pct))
  }, [now])

  const daysToNewYear = useMemo(() => {
    if (!now) return 0
    const nextNY = new Date(now.getFullYear() + 1, 0, 1)
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )
    return Math.max(
      0,
      Math.ceil((nextNY.getTime() - todayStart.getTime()) / 86400000),
    )
  }, [now])

  const changeMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(d.getFullYear())
    setViewMonth(d.getMonth())
  }

  const jumpToday = () => {
    const current = new Date()
    setNow(current)
    setViewYear(current.getFullYear())
    setViewMonth(current.getMonth())
  }

  const openEditor = (dateStr: string, existing?: CalendarTodo) => {
    setEditingDate(dateStr)
    setEditingId(existing?.id || '')
    setTodoInput(existing?.title || '')
  }

  const handleSaveTodo = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = todoInput.trim()
    if (!editingDate || !trimmed) return
    if (editingId) {
      persistTodos(
        todos.map((t) =>
          t.id === editingId
            ? { ...t, date: editingDate, title: trimmed, done: false }
            : t,
        ),
      )
    } else {
      persistTodos([
        ...todos,
        { id: String(Date.now()), date: editingDate, title: trimmed },
      ])
    }
    setEditingDate(null)
    setEditingId('')
    setTodoInput('')
  }

  const handleDeleteTodo = () => {
    if (!editingId) return
    persistTodos(todos.filter((t) => t.id !== editingId))
    setEditingDate(null)
    setEditingId('')
    setTodoInput('')
  }

  const toggleTodoDone = (id: string) => {
    persistTodos(todos.map((t) => (t.id === id ? { ...t, done: true } : t)))
  }

  const visibleTodos = expanded ? activeTodos : activeTodos.slice(0, 4)

  const formatTodoDate = (val: string) => {
    if (val === todayKey) return '今天'
    if (val === tomorrowKey) return '明天'
    const [y, m, d] = val.split('-')
    return now && Number(y) === now.getFullYear() ? `${m}/${d}` : `${y}/${m}/${d}`
  }

  const hh = now ? String(now.getHours()).padStart(2, '0') : '--'
  const mm = now ? String(now.getMinutes()).padStart(2, '0') : '--'
  const ss = now ? String(now.getSeconds()).padStart(2, '0') : '--'

  return (
    <section
      className="ayin-fade-up mx-auto mt-14 w-full max-w-6xl space-y-6 px-4 lg:px-8"
      aria-label="空间仪表盘与日历"
    >
      {/* Solitude-inspired Live Note Ticker Bar */}
      <EssayTickerBar />

      {/* Magazine Editorial Header 01 (spring_blogs SectionIntro + ScrambleText) */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-zinc-200/70 pb-3 dark:border-zinc-800/80">
        <div>
          <ScrambleText
            text="01 / LIVING DASHBOARD"
            className="font-mono text-[10px] font-medium tracking-[0.2em] text-accent uppercase"
          />
          <h2 className="mt-0.5 text-base font-semibold tracking-tight text-zinc-800 dark:text-zinc-100">
            此时此刻 · 数字花园中枢
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('ayin:omikuji-open'))
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/8 px-2.5 py-1 font-medium text-accent transition hover:bg-accent/15"
          >
            <IconSparkles className="size-3.5" />
            <span>今日御神签</span>
          </button>
          <Link
            href="/letter"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/70 px-2.5 py-1 text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
          >
            <IconMail className="size-3.5" />
            <span>岁月信箱</span>
          </Link>
          <Link
            href="/achievements"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/70 px-2.5 py-1 text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300"
          >
            <IconAward className="size-3.5" />
            <span>成就馆</span>
          </Link>
        </div>
      </div>

      {/* ROW 1 — 7:5 Asymmetric Modern Bento */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN (7 cols) */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Top-Left Bento: Live Clock + Year Progress + Daily Quote (with 1px Border Beam) */}
          <SpotlightCard className="ayin-border-beam bg-gradient-to-br from-white/95 via-white/85 to-teal-50/40 p-6 dark:from-zinc-900/90 dark:via-zinc-900/80 dark:to-teal-950/20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200">
                <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
                <span>
                  {now ? getGreeting(now.getHours()) : '你好'}，{siteOwnerName}
                </span>
              </div>
              <span className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                {now
                  ? `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${WEEKDAY_NAMES[now.getDay()]}${todayLunar?.label ? ` · 农历${todayLunar.monthLabel}${todayLunar.label}` : ''}`
                  : '同步本地时间...'}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <div className="font-mono text-4xl font-semibold tracking-tight text-zinc-900 tabular-nums sm:text-5xl dark:text-zinc-50">
                  <span>{hh}</span>
                  <span className="mx-0.5 opacity-45">:</span>
                  <span>{mm}</span>
                  <span className="ml-1.5 text-xl font-normal text-zinc-400 dark:text-zinc-500">
                    {ss}
                  </span>
                </div>
                {now && (now.getHours() >= 23 || now.getHours() < 5) && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-400/35 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                    <IconMoon className="size-3" />
                    <span>夜深啦 · 早点休息</span>
                  </span>
                )}
              </div>

              <div className="text-right">
                <div className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  {now ? `${now.getFullYear()} 年已走过` : '年度进度'}
                </div>
                <div className="text-lg font-semibold text-accent tabular-nums">
                  {now ? `${yearProgress.toFixed(1)}%` : '--%'}
                </div>
              </div>
            </div>

            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-accent transition-all duration-700"
                style={{ width: `${yearProgress}%` }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/90">
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                “{hitokoto ? hitokoto.text : QUOTES[quoteIdx]}”
                {hitokoto?.from && (
                  <span className="ml-1.5 text-[10.5px] text-zinc-400">
                    ——《{hitokoto.from}》
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuoteIdx((i) => (i + 1) % QUOTES.length)
                  fetchHitokoto()
                }}
                title="换一句二次元一言"
                aria-label="换一句语录"
                className="flex size-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </button>
            </div>
          </SpotlightCard>

          {/* Bottom-Left Split Bento: Upcoming DDL + Space Pulse */}
          <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
            {/* DDL Todo Bento Card */}
            <SpotlightCard className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                    近期截止
                  </h3>
                  <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 tabular-nums dark:bg-zinc-800 dark:text-zinc-400">
                    {activeTodos.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {activeTodos.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="rounded-md px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      {expanded ? '收起' : '全部'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditor(todayKey || toDateKey(new Date()))}
                    className="rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent transition hover:bg-accent/20"
                  >
                    + 新建
                  </button>
                </div>
              </div>

              {editingDate && (
                <form
                  onSubmit={handleSaveTodo}
                  className="mb-3 rounded-xl border border-zinc-200 bg-zinc-50/90 p-2.5 dark:border-zinc-700 dark:bg-zinc-800/70"
                >
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>
                      {editingId ? `编辑 ${editingDate}` : `添加 ${editingDate}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingDate(null)}
                      className="text-sm leading-none hover:text-zinc-800 dark:hover:text-zinc-100"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    type="text"
                    value={todoInput}
                    onChange={(e) => setTodoInput(e.target.value)}
                    maxLength={80}
                    placeholder="记一条待办或 DDL..."
                    autoFocus
                    required
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-800 outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                  <div className="mt-2 flex items-center justify-end gap-2">
                    {editingId && (
                      <button
                        type="button"
                        onClick={handleDeleteTodo}
                        className="mr-auto text-[11px] text-rose-500 hover:underline"
                      >
                        删除
                      </button>
                    )}
                    <button
                      type="submit"
                      className="rounded-md bg-accent px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
                    >
                      保存
                    </button>
                  </div>
                </form>
              )}

              {visibleTodos.length === 0 ? (
                <div className="flex flex-1 flex-col justify-between py-1">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
                      <span>今日微习惯打卡</span>
                      <span className="font-mono text-[10px] text-accent tabular-nums">
                        {doneHabits.length}/{DAILY_HABITS.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {DAILY_HABITS.map(({ id, Icon, label }) => {
                        const checked = doneHabits.includes(id)
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleHabit(id)}
                            className={clsx(
                              'flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[11px] transition',
                              checked
                                ? 'border-accent/50 bg-accent/12 font-medium text-accent'
                                : 'border-zinc-200/75 bg-zinc-50/70 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-300',
                            )}
                          >
                            {checked ? (
                              <IconCheck className="size-3.5 shrink-0 text-accent" />
                            ) : (
                              <Icon className="size-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                            )}
                            <span className="truncate">{label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <p className="mt-3 text-[10px] text-zinc-400/85 dark:text-zinc-500">
                    暂无 DDL · 点击右侧日历任意日期可添加待办
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {visibleTodos.map((todo) => {
                    const tone =
                      todayKey && todo.date < todayKey
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
                        : todo.date === todayKey
                          ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300'
                          : todo.date === tomorrowKey
                            ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-300'
                            : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                    return (
                      <div
                        key={todo.id}
                        className="flex items-center gap-2 py-2 text-xs"
                      >
                        <input
                          type="checkbox"
                          onChange={() => toggleTodoDone(todo.id)}
                          aria-label={`完成 ${todo.title}`}
                          className="size-3.5 cursor-pointer accent-accent"
                        />
                        <button
                          type="button"
                          onClick={() => openEditor(todo.date, todo)}
                          className="min-w-0 flex-1 truncate text-left text-zinc-700 hover:text-accent dark:text-zinc-200"
                        >
                          {todo.title}
                        </button>
                        <time
                          className={clsx(
                            'shrink-0 rounded px-1.5 py-0.5 text-[10px] tabular-nums',
                            tone,
                          )}
                        >
                          {formatTodoDate(todo.date)}
                        </time>
                      </div>
                    )
                  })}
                </div>
              )}
            </SpotlightCard>

            {/* Space Pulse & Quick Links Bento Card */}
            <SpotlightCard className="p-5">
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      空间概览
                    </h3>
                    <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent tabular-nums">
                      {now ? `元旦倒计时 ${daysToNewYear} 天` : '元旦倒计时'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/40">
                      <div className="text-lg font-semibold text-zinc-800 tabular-nums dark:text-zinc-100">
                        {totalPosts}
                      </div>
                      <div className="text-[10px] text-zinc-400">近一年文稿</div>
                    </div>
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/40">
                      <div className="text-lg font-semibold text-zinc-800 tabular-nums dark:text-zinc-100">
                        {totalNotes}
                      </div>
                      <div className="text-[10px] text-zinc-400">近一年手记</div>
                    </div>
                    <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/40">
                      <div className="text-lg font-semibold text-zinc-800 tabular-nums dark:text-zinc-100">
                        {categoryCount}
                      </div>
                      <div className="text-[10px] text-zinc-400">专栏分类</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/90">
                  <Link
                    href="/posts"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    文稿
                  </Link>
                  <Link
                    href="/notes"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    手记
                  </Link>
                  <Link
                    href="/timeline"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    时间线
                  </Link>
                  <Link
                    href="/gallery"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    光影画廊
                  </Link>
                  <Link
                    href="/uses"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    装备清单
                  </Link>
                  <Link
                    href="/letter"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    岁月信箱
                  </Link>
                  <Link
                    href="/achievements"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    成就馆
                  </Link>
                  <Link
                    href="/graph"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    星图
                  </Link>
                  <Link
                    href="/tools"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    工具箱
                  </Link>
                  <a
                    href="https://api.ayin123.online/proxy/qaqdmin"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-zinc-200/80 px-2.5 py-1 text-[11px] text-zinc-600 transition hover:border-accent/50 hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
                  >
                    后台管理 ↗
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Anchored Full-Height Sleek Lunar Calendar */}
        <div className="flex lg:col-span-5">
          <SpotlightCard className="w-full p-5">
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800/90">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm font-semibold tracking-wide text-zinc-800 tabular-nums dark:text-zinc-100">
                      {viewYear} 年 {viewMonth + 1} 月
                    </strong>
                    <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 tabular-nums dark:bg-zinc-800 dark:text-zinc-400">
                      本月 {postsThisMonth} 篇
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      aria-label="上个月"
                      className="flex size-7 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="m15 18-6-6 6-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={jumpToday}
                      className="rounded-lg bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-700 transition hover:bg-accent/15 hover:text-accent dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      今天
                    </button>
                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      aria-label="下个月"
                      className="flex size-7 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  {WEEKDAYS.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {cells.map((cell) => {
                    const key = toDateKey(cell.date)
                    const lunar = now ? getLunar(cell.date) : null
                    const solarKey = `${cell.date.getMonth() + 1}-${cell.day}`
                    const lunarKey = lunar ? `${lunar.month}-${lunar.day}` : ''
                    const festival =
                      SOLAR_FESTIVALS[solarKey] ||
                      (lunarKey ? LUNAR_FESTIVALS[lunarKey] : '') ||
                      ''
                    const isToday = Boolean(todayKey) && !cell.outside && key === todayKey
                    const hasTodo = activeTodos.some((t) => t.date === key)
                    const hasPost = postDateSet.has(key)

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => openEditor(key)}
                        title={`${key}${festival ? ` · ${festival}` : lunar ? ` · ${lunar.label}` : ''}（点击添加待办）`}
                        className={clsx(
                          'relative flex h-11 flex-col items-center justify-center rounded-xl border text-xs tabular-nums transition',
                          isToday
                            ? 'border-accent bg-accent text-white shadow-sm'
                            : cell.outside
                              ? 'border-transparent text-zinc-300 dark:text-zinc-700'
                              : 'border-transparent text-zinc-700 hover:border-zinc-200 hover:bg-zinc-100/80 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80',
                          hasTodo && !isToday && 'border-accent/50 bg-accent/5',
                        )}
                      >
                        <span
                          className={clsx(
                            'text-[13px] leading-4 font-medium',
                            festival &&
                              !isToday &&
                              !cell.outside &&
                              'text-accent',
                          )}
                        >
                          {cell.day}
                        </span>
                        <span
                          className={clsx(
                            'max-w-full truncate text-[9px] leading-3',
                            isToday
                              ? 'text-white/85'
                              : festival
                                ? 'text-accent'
                                : 'text-zinc-400 dark:text-zinc-500',
                          )}
                        >
                          {festival || lunar?.label || ''}
                        </span>
                        {(hasTodo || hasPost) && (
                          <span
                            className={clsx(
                              'absolute bottom-0.5 size-1 rounded-full',
                              isToday
                                ? 'bg-white'
                                : hasPost
                                  ? 'bg-emerald-500'
                                  : 'bg-accent',
                            )}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 text-[10px] text-zinc-400 dark:border-zinc-800/90 dark:text-zinc-500">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <i className="size-1.5 rounded-full bg-accent" />
                    今天 / 待办
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <i className="size-1.5 rounded-full bg-emerald-500" />
                    文章更新
                  </span>
                </div>
                <span>点击日期添加待办</span>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Magazine Editorial Divider 02 (Breaks visual monotony between Bento rows) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2.5">
          <ScrambleText
            text="02 / PULSE & OPEN SOURCE"
            className="font-mono text-[10px] font-medium tracking-[0.2em] text-accent uppercase"
          />
          <span className="hidden h-px w-10 bg-zinc-200 sm:inline-block dark:bg-zinc-800" />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            坐标、昼夜节律与开源轨迹
          </span>
        </div>
        <span className="font-serif text-xs text-zinc-400 italic dark:text-zinc-500">
          “慢下来，把微光和代码一起收进档案。”
        </span>
      </div>

      {/* ROW 2 — Mirrored 5:7 Asymmetric Bento (3D Globe + Weather + Daylight | Now + Marquee) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5">
          <GlobeWeatherCard />
        </div>
        <div className="lg:col-span-7">
          <NowAndStackCard />
        </div>
      </div>

      {/* ROW 3 — Full-Width GitHub Activity Heatmap & Live Repo Showcase */}
      <GitHubActivityCard />

      {/* ROW 4 — Sakurairo / ShokaX Inspired ACG Exhibition Showcase Strip */}
      <AcgFocusStrip />
    </section>
  )
}
