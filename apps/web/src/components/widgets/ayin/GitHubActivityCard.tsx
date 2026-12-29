'use client'

import clsx from 'clsx'
import { useEffect, useMemo, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconActivity, IconServer } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

interface RepoSummary {
  name: string
  description: string
  href: string
  lang: string
  langColor: string
}

const GITHUB_USER = 'ayin0678-sketch'
const WEEKS_TO_SHOW = 34

const FEATURED_REPOS: RepoSummary[] = [
  {
    name: 'Shiro',
    description: '定制版极简博客前端 · Bento 仪表盘与多姿态桌宠',
    href: 'https://github.com/ayin0678-sketch/Shiro',
    lang: 'TypeScript',
    langColor: 'bg-sky-500',
  },
  {
    name: 'CloudFlare-ImgBed',
    description: '零成本 Cloudflare Pages + D1 + R2 无服务器图床',
    href: 'https://github.com/ayin0678-sketch/CloudFlare-ImgBed',
    lang: 'JavaScript',
    langColor: 'bg-amber-400',
  },
  {
    name: 'mx-keep-alive',
    description: 'GitHub Actions 全天候自动保活定时任务',
    href: 'https://github.com/ayin0678-sketch/mx-keep-alive',
    lang: 'Actions',
    langColor: 'bg-emerald-500',
  },
]

const LEVEL_COLORS: Record<number, string> = {
  0: 'bg-zinc-100 dark:bg-zinc-800/90',
  1: 'bg-teal-200/80 dark:bg-teal-900/80',
  2: 'bg-teal-300 dark:bg-teal-700',
  3: 'bg-[#39C5BB] dark:bg-[#39C5BB]',
  4: 'bg-teal-600 dark:bg-teal-300',
}

export const GitHubActivityCard = () => {
  const [days, setDays] = useState<ContributionDay[]>([])
  const [totalLastYear, setTotalLastYear] = useState<number | null>(null)
  const [hovered, setHovered] = useState<ContributionDay | null>(null)
  const [apiLatency, setApiLatency] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    const start = performance.now()
    fetch('https://api.ayin123.online/api/v2/ping')
      .then((res) => {
        if (!active || !res.ok) return
        setApiLatency(Math.max(1, Math.round(performance.now() - start)))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`,
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.contributions) return
        setDays(data.contributions)
        setTotalLastYear(Number(data.total?.lastYear ?? 0))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Fit last 34 weeks (238 days) into a fluid responsive grid with zero horizontal scrollbar
  const weeks = useMemo(() => {
    const slice = days.slice(-(WEEKS_TO_SHOW * 7))
    const cols: ContributionDay[][] = []
    for (let i = 0; i < slice.length; i += 7) {
      cols.push(slice.slice(i, i + 7))
    }
    return cols
  }, [days])

  return (
    <SpotlightCard className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <svg
            viewBox="0 0 24 24"
            className="size-4 fill-current text-zinc-800 dark:text-zinc-100"
            aria-hidden="true"
          >
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
          </svg>
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            GitHub 开源脉搏
          </h3>
          {totalLastYear !== null && (
            <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent tabular-nums">
              近一年 {totalLastYear} 次提交
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-zinc-400">
          {hovered ? (
            <span className="text-accent tabular-nums">
              {hovered.date} · {hovered.count} 次贡献
            </span>
          ) : (
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-accent"
            >
              @{GITHUB_USER} ↗
            </a>
          )}
        </div>
      </div>

      {/* Responsive Zero-Scrollbar Heatmap + Compact Featured Repos */}
      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        {/* Fluid 34-Week Teal Heatmap */}
        <div className="flex flex-col justify-between gap-2.5 lg:col-span-7">
          {weeks.length > 0 ? (
            <div
              className="grid w-full gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHovered(null)}
            >
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {week.map((day) => (
                    <span
                      key={day.date}
                      onMouseEnter={() => setHovered(day)}
                      title={`${day.date}: ${day.count} contributions`}
                      className={clsx(
                        'aspect-square w-full rounded-[2.5px] transition-transform duration-150 hover:z-10 hover:scale-125',
                        LEVEL_COLORS[day.level] || LEVEL_COLORS[0],
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-[104px] w-full animate-pulse rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50" />
          )}

          {/* Crisp Legend Footer */}
          <div className="flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
            <span>最近 {WEEKS_TO_SHOW} 周活跃轨迹 · 悬停查看每日明细</span>
            <div className="flex items-center gap-1">
              <span>少</span>
              {[0, 1, 2, 3, 4].map((lv) => (
                <span
                  key={lv}
                  className={clsx(
                    'size-2.5 rounded-[2px]',
                    LEVEL_COLORS[lv],
                  )}
                />
              ))}
              <span>多</span>
            </div>
          </div>
        </div>

        {/* 3 Compact Live Repo Cards */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          {FEATURED_REPOS.map((repo) => (
            <a
              key={repo.name}
              href={repo.href}
              target="_blank"
              rel="noreferrer"
              className="group/repo flex items-center justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50/75 px-3 py-2 transition hover:-translate-y-0.5 hover:border-accent/50 dark:border-zinc-800/90 dark:bg-zinc-800/40"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 group-hover/repo:text-accent dark:text-zinc-100">
                  <span className={clsx('size-2 rounded-full', repo.langColor)} />
                  <span className="truncate">{repo.name}</span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-zinc-400 dark:text-zinc-500">
                  {repo.description}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-zinc-300 transition group-hover/repo:translate-x-0.5 group-hover/repo:text-accent dark:text-zinc-600">
                ↗
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Live Cloud Pulse Status Strip (Vercel / Linear minimal telemetry) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-[10.5px] text-zinc-400 dark:border-zinc-800/90 dark:text-zinc-500">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            <IconServer className="size-3" />
            <span>Mix Space API</span>
            <span className="font-mono text-[10px] text-accent tabular-nums">
              {apiLatency !== null ? `${apiLatency}ms` : '在线'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
            <IconActivity className="size-3" />
            <span>Cloudflare R2 图床 · 全天候运行</span>
          </span>
        </div>
        <Link
          href="/uses#changelog"
          className="font-mono text-[10px] tracking-wide uppercase transition hover:text-accent"
        >
          v2.7 · Zero-Cost Edge Architecture ↗
        </Link>
      </div>
    </SpotlightCard>
  )
}
