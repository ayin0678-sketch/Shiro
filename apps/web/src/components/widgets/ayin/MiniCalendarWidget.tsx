'use client'

import { useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { apiClient } from '~/lib/request'

interface CalendarTodo {
  id: string
  date: string
  title: string
  done?: boolean
}

const TODO_KEY = 'ayin-blog-calendar-todos'
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']
const LUNAR_DAYS = [
  '',
  '初一',
  '初二',
  '初三',
  '初四',
  '初五',
  '初六',
  '初七',
  '初八',
  '初九',
  '初十',
  '十一',
  '十二',
  '十三',
  '十四',
  '十五',
  '十六',
  '十七',
  '十八',
  '十九',
  '二十',
  '廿一',
  '廿二',
  '廿三',
  '廿四',
  '廿五',
  '廿六',
  '廿七',
  '廿八',
  '廿九',
  '三十',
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
    const month = Number(parts.find((p) => p.type === 'month')?.value || 0)
    const day = Number(parts.find((p) => p.type === 'day')?.value || 0)
    return { month, day, label: LUNAR_DAYS[day] || `${day}日` }
  } catch {
    return { month: 0, day: 0, label: '' }
  }
}

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const MiniCalendarWidget = () => {
  const [now, setNow] = useState<Date>(() => new Date())
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear())
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth())
  const [todos, setTodos] = useState<CalendarTodo[]>([])
  const [editingDate, setEditingDate] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string>('')
  const [todoInput, setTodoInput] = useState('')
  const [expanded, setExpanded] = useState(false)

  const { data: yearData } = useQuery({
    queryKey: ['home-timeline'],
    queryFn: async () => apiClient.activity.getLastYearPublication(),
  })

  useEffect(() => {
    const current = new Date()
    setNow(current)
    setViewYear(current.getFullYear())
    setViewMonth(current.getMonth())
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

  const todayKey = toDateKey(now)
  const tomorrowKey = useMemo(() => {
    const t = new Date(now)
    t.setDate(t.getDate() + 1)
    return toDateKey(t)
  }, [now])

  const daysToNewYear = useMemo(() => {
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
    return Number(y) === now.getFullYear() ? `${m}/${d}` : `${y}/${m}/${d}`
  }

  return (
    <section
      className="mx-auto mt-14 w-full max-w-5xl px-4 lg:px-8"
      aria-label="博客日历与待办"
    >
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-[0_12px_32px_rgba(72,108,168,0.08)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/85">
        {/* Header */}
        <header className="flex items-center gap-2.5 border-b border-dashed border-slate-200 pb-3 dark:border-zinc-700/80">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </span>
          <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100">
            日历
          </h2>
          <button
            type="button"
            onClick={jumpToday}
            className="ml-auto rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
          >
            今天
          </button>
        </header>

        {/* Month Navigation */}
        <div className="my-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="上个月"
            className="flex size-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <strong className="text-sm font-semibold tracking-wider text-slate-800 dark:text-zinc-100">
            {viewYear} 年 {viewMonth + 1} 月
          </strong>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="下个月"
            className="flex size-7 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        {/* Weekdays */}
        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] text-slate-400 dark:text-zinc-500">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {cells.map((cell) => {
            const key = toDateKey(cell.date)
            const lunar = getLunar(cell.date)
            const solarKey = `${cell.date.getMonth() + 1}-${cell.day}`
            const lunarKey = `${lunar.month}-${lunar.day}`
            const festival =
              SOLAR_FESTIVALS[solarKey] || LUNAR_FESTIVALS[lunarKey] || ''
            const isToday = !cell.outside && key === todayKey
            const hasTodo = activeTodos.some((t) => t.date === key)
            const hasPost = postDateSet.has(key)

            return (
              <button
                key={key}
                type="button"
                onClick={() => openEditor(key)}
                title={`${key}${festival ? ` · ${festival}` : ` · ${lunar.label}`}（点击添加待办）`}
                className={clsx(
                  'relative flex h-10 flex-col items-center justify-center rounded-lg border text-xs tabular-nums transition',
                  isToday
                    ? 'border-blue-500 bg-blue-500 text-white shadow-sm'
                    : cell.outside
                      ? 'border-transparent text-slate-300 dark:text-zinc-700'
                      : 'border-transparent text-slate-700 hover:border-blue-300/60 hover:bg-blue-50/70 dark:text-zinc-200 dark:hover:bg-zinc-800',
                  hasTodo &&
                    !isToday &&
                    'border-blue-400/50 dark:border-blue-500/40',
                )}
              >
                <span
                  className={clsx(
                    'text-[13px] leading-4',
                    festival &&
                      !isToday &&
                      !cell.outside &&
                      'font-medium text-blue-600 dark:text-blue-400',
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
                        ? 'text-blue-500 dark:text-blue-400'
                        : 'text-slate-400 dark:text-zinc-500',
                  )}
                >
                  {festival || lunar.label}
                </span>
                {(hasTodo || hasPost) && (
                  <span
                    className={clsx(
                      'absolute bottom-0.5 size-1 rounded-full',
                      isToday
                        ? 'bg-white'
                        : hasPost
                          ? 'bg-emerald-500'
                          : 'bg-blue-500',
                    )}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Legend & Stats */}
        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[10px] text-slate-400 dark:text-zinc-500">
          <span className="inline-flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-blue-500" />
            今天 / 待办
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="size-1.5 rounded-full bg-emerald-500" />
            文章更新
          </span>
          <span>农历 · 节日 · 点击日期记待办</span>
        </div>

        {/* Inline Todo Form */}
        {editingDate && (
          <form
            onSubmit={handleSaveTodo}
            className="mt-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3 dark:border-blue-900/70 dark:bg-blue-950/30"
          >
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-zinc-200">
              <span>
                {editingId ? `编辑 ${editingDate}` : `添加 ${editingDate} 待办`}
              </span>
              <button
                type="button"
                onClick={() => setEditingDate(null)}
                className="text-base leading-none text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <input
              type="text"
              value={todoInput}
              onChange={(e) => setTodoInput(e.target.value)}
              maxLength={80}
              placeholder="例如：写一篇新博客 / 提交作业"
              autoFocus
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={handleDeleteTodo}
                  className="mr-auto rounded px-2 py-1 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  删除
                </button>
              )}
              <button
                type="submit"
                className="rounded-md bg-blue-500 px-3 py-1 text-xs font-medium text-white hover:bg-blue-600"
              >
                保存 DDL
              </button>
            </div>
          </form>
        )}

        {/* Footer Countdown & Monthly Posts */}
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-slate-200 pt-2.5 text-[11px] text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>距离 元旦 还有 {daysToNewYear} 天</span>
          <strong className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
            本月 {postsThisMonth} 篇
          </strong>
        </div>

        {/* Upcoming Todos */}
        <div className="mt-3 border-t border-dashed border-slate-200 pt-2.5 dark:border-zinc-800">
          <div className="mb-1.5 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
              近期截止
            </h3>
            {activeTodos.length > 4 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="rounded bg-blue-50 px-2 py-0.5 text-[11px] text-blue-600 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
              >
                {expanded ? '收起' : `全部 ${activeTodos.length} ›`}
              </button>
            )}
          </div>
          {visibleTodos.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-zinc-500">
              待办已清空，点击日历上的任意日期添加事项。
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {visibleTodos.map((todo) => {
                const tone =
                  todo.date < todayKey
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300'
                    : todo.date === todayKey
                      ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300'
                      : todo.date === tomorrowKey
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                return (
                  <div
                    key={todo.id}
                    className="flex items-center gap-2 py-1.5 text-xs"
                  >
                    <input
                      type="checkbox"
                      onChange={() => toggleTodoDone(todo.id)}
                      aria-label={`完成 ${todo.title}`}
                      className="size-3.5 cursor-pointer accent-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => openEditor(todo.date, todo)}
                      className="min-w-0 flex-1 truncate text-left text-slate-700 hover:text-blue-600 dark:text-zinc-200"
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
        </div>
      </div>
    </section>
  )
}
