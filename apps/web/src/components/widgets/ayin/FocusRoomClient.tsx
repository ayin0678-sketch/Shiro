'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconCheck,
  IconClock,
  IconCloudRain,
  IconDisc,
  IconMusic,
  IconSparkles,
  IconTimer,
  IconTrash,
} from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

type RoomScene = 'forest' | 'midnight' | 'paper'

interface FocusTask {
  id: string
  text: string
  done: boolean
}

const TASKS_KEY = 'ayin-focus-tasks-v1'
const MINUTES_KEY = 'ayin-focus-minutes-v1'

const DEFAULT_TASKS: FocusTask[] = [
  { id: 'ft-1', text: '专注写完今天的一段代码或文章提纲', done: false },
  { id: 'ft-2', text: '喝一杯温水，放松一下肩颈', done: false },
  { id: 'ft-3', text: '整理灵感草稿纸与书影音记录', done: true },
]

const SCENES: Record<
  RoomScene,
  { label: string; bgImage?: string; cardClass: string }
> = {
  forest: {
    label: '晨光森池',
    bgImage: '/wallpapers/4.jpg',
    cardClass:
      'bg-white/86 dark:bg-zinc-900/86 border-white/60 dark:border-zinc-700/80',
  },
  midnight: {
    label: '深夜星海',
    bgImage: '/wallpapers/3.jpg',
    cardClass:
      'bg-zinc-950/78 text-zinc-100 border-white/15',
  },
  paper: {
    label: '暖纸书桌',
    cardClass:
      'bg-[#fffcf5]/95 dark:bg-zinc-900/95 border-amber-200/70 dark:border-zinc-800',
  },
}

export const FocusRoomClient = () => {
  const [scene, setScene] = useState<RoomScene>('forest')
  const [durationMin, setDurationMin] = useState<25 | 45 | 60>(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [todayMins, setTodayMins] = useState(0)
  const [tasks, setTasks] = useState<FocusTask[]>(DEFAULT_TASKS)
  const [newTask, setNewTask] = useState('')

  useEffect(() => {
    try {
      const savedTasks = JSON.parse(localStorage.getItem(TASKS_KEY) || 'null')
      if (Array.isArray(savedTasks) && savedTasks.length > 0) setTasks(savedTasks)
      const todayKey = new Date().toISOString().slice(0, 10)
      const savedMins = JSON.parse(localStorage.getItem(MINUTES_KEY) || '{}')
      if (savedMins?.date === todayKey && Number.isFinite(savedMins.mins)) {
        setTodayMins(savedMins.mins)
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          const todayKey = new Date().toISOString().slice(0, 10)
          setTodayMins((m) => {
            const next = m + durationMin
            try {
              localStorage.setItem(
                MINUTES_KEY,
                JSON.stringify({ date: todayKey, mins: next }),
              )
            } catch {}
            return next
          })
          window.dispatchEvent(
            new CustomEvent('ayin:toast', {
              detail: `完成一轮 ${durationMin} 分钟专注，辛苦啦 ✧`,
            }),
          )
          return durationMin * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running, durationMin])

  const switchDuration = (mins: 25 | 45 | 60) => {
    setRunning(false)
    setDurationMin(mins)
    setSecondsLeft(mins * 60)
  }

  const persistTasks = (next: FocusTask[]) => {
    setTasks(next)
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(next))
    } catch {}
  }

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault()
    if (!newTask.trim()) return
    persistTasks([
      { id: `ft-${Date.now()}`, text: newTask.trim(), done: false },
      ...tasks,
    ])
    setNewTask('')
  }

  const totalSec = durationMin * 60
  const progress = (totalSec - secondsLeft) / totalSec
  const radius = 92
  const circ = 2 * Math.PI * radius
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const isDarkScene = scene === 'midnight'

  return (
    <div className="relative min-h-[calc(100vh-140px)] overflow-hidden">
      {/* Dynamic Scene Backdrop */}
      {SCENES[scene].bgImage && (
        <>
          <img
            src={SCENES[scene].bgImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full scale-105 object-cover opacity-35 blur-md transition-all duration-700"
          />
          <div
            aria-hidden="true"
            className={clsx(
              'pointer-events-none absolute inset-0',
              isDarkScene
                ? 'bg-zinc-950/75'
                : 'bg-gradient-to-b from-white/70 via-white/55 to-white/85 dark:from-zinc-950/80 dark:via-zinc-950/70 dark:to-zinc-950/90',
            )}
          />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-12 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 backdrop-blur-md dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
              <IconTimer className="size-3.5 text-accent" />
              <span>ZEN STUDY ROOM · 禅意云端自习室</span>
            </div>
            <h1
              className={clsx(
                'mt-4 text-3xl font-bold tracking-tight sm:text-4xl',
                isDarkScene
                  ? 'text-white'
                  : 'text-zinc-900 dark:text-zinc-50',
              )}
            >
              安静坐下来，进入心流时刻
            </h1>
            <p
              className={clsx(
                'mt-2 max-w-xl text-sm',
                isDarkScene
                  ? 'text-zinc-300'
                  : 'text-zinc-500 dark:text-zinc-400',
              )}
            >
              集合大字号专注计时、环境白噪音联动、轻音乐播控与随手任务清单的一站式自习桌搭。
            </p>
          </div>

          {/* Room Atmosphere Switcher */}
          <div className="inline-flex rounded-xl border border-zinc-200/85 bg-white/85 p-1 text-xs backdrop-blur-md dark:border-zinc-700 dark:bg-zinc-900/85">
            {(['forest', 'midnight', 'paper'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setScene(id)}
                className={clsx(
                  'rounded-lg px-3 py-1.5 font-medium transition',
                  scene === id
                    ? 'bg-accent text-white'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100',
                )}
              >
                {SCENES[id].label}
              </button>
            ))}
          </div>
        </header>

        {/* Main 2-Column Study Desk */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Focus Timer & Soundscape Controls */}
          <SpotlightCard
            className={clsx(
              'flex flex-col items-center justify-between p-6 backdrop-blur-xl lg:col-span-7',
              SCENES[scene].cardClass,
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-1.5">
                {([25, 45, 60] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchDuration(m)}
                    className={clsx(
                      'rounded-full border px-3 py-1 font-mono text-xs transition',
                      durationMin === m
                        ? 'border-accent bg-accent text-white'
                        : isDarkScene
                          ? 'border-white/15 text-zinc-300 hover:border-accent'
                          : 'border-zinc-200 text-zinc-500 hover:border-accent dark:border-zinc-700 dark:text-zinc-400',
                    )}
                  >
                    {m}m
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-accent tabular-nums">
                今日已专注 {todayMins} 分钟
              </span>
            </div>

            {/* Circular Progress Timer */}
            <div className="relative my-8 flex size-[220px] items-center justify-center">
              <svg viewBox="0 0 210 210" className="size-full -rotate-90">
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className={isDarkScene ? 'text-white/10' : 'text-zinc-200/80 dark:text-zinc-800'}
                />
                <circle
                  cx="105"
                  cy="105"
                  r={radius}
                  fill="none"
                  stroke="var(--color-accent, #33a6b8)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - progress)}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="font-mono text-5xl font-bold tracking-tight tabular-nums">
                  {mm}:{ss}
                </div>
                <span className="mt-1.5 font-mono text-[10.5px] tracking-widest opacity-60 uppercase">
                  {running ? 'DEEP FOCUS' : 'READY TO START'}
                </span>
              </div>
            </div>

            {/* Transport + Ambient Quick Dock */}
            <div className="flex w-full flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRunning((v) => !v)}
                  className="rounded-xl bg-accent px-7 py-2.5 text-xs font-semibold text-white shadow-md transition hover:opacity-90"
                >
                  {running ? '暂停专注' : '开始专注'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false)
                    setSecondsLeft(durationMin * 60)
                  }}
                  className={clsx(
                    'rounded-xl border px-4 py-2.5 text-xs font-medium transition',
                    isDarkScene
                      ? 'border-white/20 text-zinc-200 hover:bg-white/10'
                      : 'border-zinc-200 text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300',
                  )}
                >
                  重置
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-2 border-t border-dashed border-zinc-200/70 pt-4 text-[11px] dark:border-zinc-700/70">
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('ayin:ambient-toggle'))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300/60 px-3 py-1 transition hover:border-accent hover:text-accent"
                >
                  <IconCloudRain className="size-3.5" />
                  <span>白噪音混音台</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('ayin:music-toggle'))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300/60 px-3 py-1 transition hover:border-accent hover:text-accent"
                >
                  <IconMusic className="size-3.5" />
                  <span>播放 / 暂停音乐</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('ayin:vinyl-open'))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300/60 px-3 py-1 transition hover:border-accent hover:text-accent"
                >
                  <IconDisc className="size-3.5" />
                  <span>黑胶听歌室</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent('ayin:standby-toggle'))
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300/60 px-3 py-1 transition hover:border-accent hover:text-accent"
                >
                  <IconClock className="size-3.5" />
                  <span>翻页时钟屏保</span>
                </button>
              </div>
            </div>
          </SpotlightCard>

          {/* Right: Minimalist Focus Task Checklist */}
          <SpotlightCard
            className={clsx(
              'flex flex-col justify-between p-6 backdrop-blur-xl lg:col-span-5',
              SCENES[scene].cardClass,
            )}
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                  <IconSparkles className="size-4 text-accent" />
                  <span>本轮自习清单</span>
                </span>
                <span className="font-mono text-[11px] text-accent tabular-nums">
                  {tasks.filter((t) => t.done).length}/{tasks.length}
                </span>
              </div>

              <form onSubmit={handleAddTask} className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="记下一件要专注完成的小事..."
                  className={clsx(
                    'min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs outline-none focus:border-accent',
                    isDarkScene
                      ? 'border-white/15 bg-white/8 text-white placeholder:text-zinc-400'
                      : 'border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100',
                  )}
                />
                <button
                  type="submit"
                  className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
                >
                  添加
                </button>
              </form>

              <div className="space-y-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={clsx(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition',
                      isDarkScene
                        ? 'border-white/10 bg-white/5'
                        : 'border-zinc-200/75 bg-white/60 dark:border-zinc-800 dark:bg-zinc-950/40',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        persistTasks(
                          tasks.map((t) =>
                            t.id === task.id ? { ...t, done: !t.done } : t,
                          ),
                        )
                      }
                      aria-label={`勾选 ${task.text}`}
                      className={clsx(
                        'flex size-4 shrink-0 items-center justify-center rounded border transition',
                        task.done
                          ? 'border-accent bg-accent text-white'
                          : 'border-zinc-400/60',
                      )}
                    >
                      {task.done && <IconCheck className="size-3" />}
                    </button>
                    <span
                      className={clsx(
                        'flex-1 leading-relaxed',
                        task.done && 'opacity-50 line-through',
                      )}
                    >
                      {task.text}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        persistTasks(tasks.filter((t) => t.id !== task.id))
                      }
                      aria-label="删除任务"
                      className="opacity-45 hover:text-rose-400 hover:opacity-100"
                    >
                      <IconTrash className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-dashed border-zinc-200/60 pt-3 text-[11px] opacity-65 dark:border-zinc-700/60">
              小贴士：按 <kbd className="font-mono">F</kbd> 进入翻页时钟，按{' '}
              <kbd className="font-mono">N</kbd> 打开灵感草稿纸与剪报本。
            </div>
          </SpotlightCard>
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
          <Link href="/" className="transition hover:text-accent">
            ← 返回首页
          </Link>
          <Link href="/arcade" className="transition hover:text-accent">
            休息一下 · 去摸鱼游戏厅 →
          </Link>
        </div>
      </div>
    </div>
  )
}
