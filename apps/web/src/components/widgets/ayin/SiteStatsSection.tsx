'use client'

import { useEffect, useState } from 'react'

import { IconActivity } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface LiveStats {
  posts: number
  notes: number
  categories: number
  comments: number
}

/**
 * Inspired by IndieWeb /stats transparent public dashboards.
 * Queries Mix Space public aggregate stats + displays Zero-Cost Cloud Savings visual.
 */
export const SiteStatsSection = () => {
  const [stats, setStats] = useState<LiveStats | null>(null)
  const [uptimeDays, setUptimeDays] = useState<number>(1)

  useEffect(() => {
    const launch = new Date('2026-12-28T00:00:00+08:00').getTime()
    setUptimeDays(Math.max(1, Math.ceil((Date.now() - launch) / 86400000)))

    let active = true
    fetch('https://api.ayin123.online/api/v2/aggregate/stat')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return
        setStats({
          posts: Number(data.posts ?? 0),
          notes: Number(data.notes ?? 0),
          categories: Number(data.categories ?? 0),
          comments: Number(data.allComments ?? 0),
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const kpis = [
    {
      label: '公开文稿',
      value: stats ? String(stats.posts) : '--',
      unit: '篇',
    },
    {
      label: '日常手记',
      value: stats ? String(stats.notes) : '--',
      unit: '则',
    },
    {
      label: '图床资产',
      value: '26,268',
      unit: '张 (R2)',
    },
    {
      label: '定制空间模块',
      value: '18',
      unit: '页 / 45+ 组件',
    },
    {
      label: '云端在线运行',
      value: String(uptimeDays),
      unit: '天 · 5m 保活',
    },
  ]

  return (
    <section className="mb-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          <IconActivity className="size-5 text-accent" />
          <span>数字花园公开数据看板 · Live Stats</span>
        </h2>
        <span className="font-mono text-[11px] text-zinc-400">
          REAL-TIME MIX SPACE TELEMETRY
        </span>
      </div>

      <SpotlightCard className="p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-zinc-100 bg-zinc-50/75 p-3.5 dark:border-zinc-800/90 dark:bg-zinc-800/40"
            >
              <div className="text-[11px] text-zinc-400">{k.label}</div>
              <div className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
                {k.value}
              </div>
              <div className="mt-0.5 text-[10px] text-accent">{k.unit}</div>
            </div>
          ))}
        </div>

        {/* Visual Cost Comparison: Legacy VPS vs Zero-Cost Edge */}
        <div className="mt-5 space-y-2.5 border-t border-dashed border-zinc-200 pt-4 text-xs dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-600 dark:text-zinc-300">
              年度基础设施成本对比
            </span>
            <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              每年净省 ¥400+ 服务器续费
            </span>
          </div>

          <div className="space-y-2">
            <div>
              <div className="mb-1 flex justify-between font-mono text-[10.5px] text-zinc-400">
                <span>旧方案：独立 VPS 续费</span>
                <span>¥400+ / 年</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className="h-full w-full rounded-full bg-zinc-300 dark:bg-zinc-600" />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between font-mono text-[10.5px] text-zinc-600 dark:text-zinc-300">
                <span>现方案：Vercel + Render + Atlas M0 + Cloudflare R2</span>
                <span className="font-semibold text-accent">¥0 / 年</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className="h-full w-[4%] rounded-full bg-accent" />
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </section>
  )
}
