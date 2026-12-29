'use client'

import clsx from 'clsx'
import type { ComponentType, SVGProps } from 'react'
import { useState } from 'react'

import { Link } from '~/i18n/navigation'

import {
  IconBook,
  IconCloud,
  IconHeadphones,
  IconImage,
  IconMail,
  IconPaw,
  IconPen,
  IconZap,
} from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface AchievementBadge {
  id: string
  serial: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  title: string
  subtitle: string
  rarity: 'SSR' | 'SR' | 'R'
  unlocked: boolean
  date: string
  story: string
}

const BADGES: AchievementBadge[] = [
  {
    id: 'zero-cost-architect',
    serial: 'AYIN-2026-001',
    Icon: IconCloud,
    title: '零成本云架构师',
    subtitle: 'Vercel + Render + Atlas + Cloudflare 全链路免费直连',
    rarity: 'SSR',
    unlocked: true,
    date: '2026.12.28',
    story:
      '告别高额 VPS 续费，将全套 Mix Space + Shiro 博客优雅迁移至零月租边缘云架构，并实现国内稳定直连访问。',
  },
  {
    id: 'imgbed-migrator',
    serial: 'AYIN-2026-002',
    Icon: IconImage,
    title: '26,268 光影迁徙者',
    subtitle: '零丢失迁移两万六千余张历史图片至 CF R2 + D1',
    rarity: 'SSR',
    unlocked: true,
    date: '2026.12.28',
    story:
      '在旧服务器到期前，完整转移 19,065 条 Telegram 通道记录与 7,203 张对象存储资源至 Cloudflare 免费无服务器图床。',
  },
  {
    id: 'eternal-keeper',
    serial: 'AYIN-2026-003',
    Icon: IconZap,
    title: '永不休眠守护者',
    subtitle: 'GitHub Actions 每 5 分钟自动心跳保活',
    rarity: 'SR',
    unlocked: true,
    date: '2026.12.28',
    story:
      '通过自动化工作流与每周心跳提交，让免费云端后端全天候保持在线，随时迎接访客到来。',
  },
  {
    id: 'multi-source-dj',
    serial: 'AYIN-2026-004',
    Icon: IconHeadphones,
    title: '多音源声景主理人',
    subtitle: '网易云 / QQ 音乐 / 24h 国际电台 + 实时歌词同步',
    rarity: 'SR',
    unlocked: true,
    date: '2026.12.29',
    story:
      '打造常驻全站的悬浮多音源播放器，支持实时滚动歌词、自定义歌单导入与动态声波律动。',
  },
  {
    id: 'pet-artisan',
    serial: 'AYIN-2026-005',
    Icon: IconPaw,
    title: '四姿态猫耳驯兽师',
    subtitle: '零重渲染 60fps 全屏漫游桌宠',
    rarity: 'SR',
    unlocked: true,
    date: '2026.12.28',
    story:
      '定制四套手绘透明底角色姿态（散步、冲刺、探头、打盹），支持自由漫游与鼠标跟随互动。',
  },
  {
    id: 'yohaku-curator',
    serial: 'AYIN-2026-006',
    Icon: IconBook,
    title: '余白美学践行者',
    subtitle: '杂志级阅读排版 + 四套全站换肤风格引擎',
    rarity: 'R',
    unlocked: true,
    date: '2026.12.29',
    story:
      '融汇余白阅读美学、暖纸手账、水墨枝桠与瑞士极简网格，在 Ctrl+J 控制台即可随时切换字体、字号与整站氛围。',
  },
  {
    id: 'first-ten-essays',
    serial: 'AYIN-2027-007',
    Icon: IconPen,
    title: '十篇长文里程碑',
    subtitle: '在数字花园写满 10 篇原创深度文稿',
    rarity: 'SR',
    unlocked: false,
    date: '进行中',
    story:
      '基础设施已经就绪，接下来把思考、技术沉淀和生活故事一点一点写成属于自己的作品集。',
  },
  {
    id: 'time-postman',
    serial: 'AYIN-2027-008',
    Icon: IconMail,
    title: '跨越时间的邮差',
    subtitle: '在岁月信箱拆开第一封到期解封的时间胶囊',
    rarity: 'R',
    unlocked: false,
    date: '2027 解锁',
    story:
      '给未来的自己写一封信，等时间走到约定的那天，亲手拆开火漆印章。',
  },
]

const RARITY_STYLES: Record<AchievementBadge['rarity'], string> = {
  SSR: 'border-amber-400/50 bg-amber-500/12 text-amber-600 dark:text-amber-300',
  SR: 'border-accent/50 bg-accent/12 text-accent',
  R: 'border-zinc-300/70 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
}

export const AchievementsWallClient = () => {
  const [selected, setSelected] = useState<AchievementBadge | null>(null)
  const unlockedCount = BADGES.filter((b) => b.unlocked).length
  const pct = Math.round((unlockedCount / BADGES.length) * 100)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
          <span className="size-1.5 rounded-full bg-accent" />
          <span>ACHIEVEMENTS · 成就徽章馆</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          数字花园里程碑与纪念勋章
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          把每一次折腾、迁徙与创作，收藏成一枚枚闪光的勋章。点击任意徽章可查看专属纪念证书。
        </p>

        {/* Progress Bar */}
        <div className="mt-6 max-w-md">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">
              当前解锁进度
            </span>
            <span className="font-mono font-semibold text-accent tabular-nums">
              {unlockedCount} / {BADGES.length} ({pct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-accent transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Badges Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BADGES.map((badge) => (
          <button
            key={badge.id}
            type="button"
            onClick={() => setSelected(badge)}
            className="text-left"
          >
            <SpotlightCard
              className={clsx(
                'h-full p-5 transition hover:-translate-y-1',
                !badge.unlocked && 'opacity-65 grayscale-[45%]',
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-50/90 text-zinc-700 shadow-sm dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200">
                  <badge.Icon className="size-5 text-accent" />
                </div>
                <span
                  className={clsx(
                    'rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                    RARITY_STYLES[badge.rarity],
                  )}
                >
                  {badge.rarity}
                </span>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {badge.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {badge.subtitle}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 font-mono text-[10px] text-zinc-400 dark:border-zinc-800">
                <span>{badge.date}</span>
                <span className={badge.unlocked ? 'text-accent' : ''}>
                  {badge.unlocked ? '已点亮 ✓' : '待解锁'}
                </span>
              </div>
            </SpotlightCard>
          </button>
        ))}
      </div>

      {/* Certificate Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-accent/40 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:bg-zinc-900/95"
          >
            <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-zinc-400">
              <span>CERTIFICATE · {selected.serial}</span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="关闭证书"
                className="text-base hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                ×
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center text-center">
              <div className="flex size-16 items-center justify-center rounded-3xl border border-accent/30 bg-accent/10 text-accent shadow-inner">
                <selected.Icon className="size-7" />
              </div>
              <span
                className={clsx(
                  'mt-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold',
                  RARITY_STYLES[selected.rarity],
                )}
              >
                {selected.rarity} · {selected.unlocked ? '已授予' : '解锁目标'}
              </span>
              <h2 className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {selected.title}
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {selected.subtitle}
              </p>
              <p className="mt-4 rounded-xl border border-zinc-100 bg-zinc-50/80 p-3.5 text-left text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300">
                {selected.story}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-zinc-200 pt-3 font-mono text-[10px] text-zinc-400 dark:border-zinc-800">
              <span>ISSUED TO: AYIN</span>
              <span>DATE: {selected.date}</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/letter" className="transition hover:text-accent">
          ← 返回岁月信箱
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
