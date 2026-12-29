'use client'

import { Link } from '~/i18n/navigation'

import { SpotlightCard } from './SpotlightCard'

const NOW_ITEMS = [
  {
    tag: '正在折腾',
    title: 'Shiro × Mix Space',
    detail: '零成本云端数字花园持续进化中',
    dot: 'bg-emerald-500',
  },
  {
    tag: '最近在看',
    title: '轻日常 · 治愈番剧',
    detail: '慢节奏故事与精致光影构图',
    dot: 'bg-sky-500',
  },
  {
    tag: '单曲循环',
    title: '星光湖畔 · Lo-Fi',
    detail: '写代码与深夜发呆的专属背景音',
    dot: 'bg-violet-500',
  },
]

const STACK_ROW_1 = [
  'Next.js',
  'React 19',
  'TypeScript',
  'Tailwind CSS',
  'Mix Space',
  'Cloudflare',
  'Vercel',
  'Docker',
]

const STACK_ROW_2 = [
  '数字花园',
  '极简设计',
  '二次元美学',
  '独立博客',
  'Lo-Fi 音乐',
  '生活碎片',
  '光影摄影',
  '开源探索',
]

export const NowAndStackCard = () => (
  <SpotlightCard className="h-full justify-between p-5">
    {/* Top: Now Cultural Shelf */}
    <div>
      <div className="mb-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            Now · 最近在做
          </h3>
          <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
            实时状态
          </span>
        </div>
        <Link
          href="/now"
          className="text-[11px] text-zinc-400 transition hover:text-accent dark:text-zinc-500"
        >
          全部近况 ↗
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {NOW_ITEMS.map((item) => (
          <div
            key={item.tag}
            className="rounded-xl border border-zinc-100 bg-zinc-50/75 p-3 transition hover:border-accent/40 dark:border-zinc-800/90 dark:bg-zinc-800/40"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
              <span className={`size-1.5 rounded-full ${item.dot}`} />
              <span>{item.tag}</span>
            </div>
            <div className="mt-1.5 truncate text-xs font-semibold text-zinc-800 dark:text-zinc-100">
              {item.title}
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>

    {/* Bottom: Dual-Row Infinite Glass Badge Marquee */}
    <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800/90">
      <div className="mb-2.5 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
        <span>技术栈与兴趣拼图</span>
        <span>悬停可暂停</span>
      </div>

      <div className="ayin-marquee-mask space-y-2 overflow-hidden">
        <div className="ayin-marquee-track flex w-max gap-2">
          {[...STACK_ROW_1, ...STACK_ROW_1].map((label, idx) => (
            <span
              key={`r1-${idx}`}
              className="inline-flex items-center rounded-full border border-zinc-200/80 bg-white/90 px-3 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-300"
            >
              {label}
            </span>
          ))}
        </div>

        <div className="ayin-marquee-track-reverse flex w-max gap-2">
          {[...STACK_ROW_2, ...STACK_ROW_2].map((label, idx) => (
            <span
              key={`r2-${idx}`}
              className="inline-flex items-center rounded-full border border-zinc-200/80 bg-zinc-50/90 px-3 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-700/80 dark:bg-zinc-900/80 dark:text-zinc-300"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  </SpotlightCard>
)
