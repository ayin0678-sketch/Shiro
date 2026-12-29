'use client'

import {
  IconCloud,
  IconHeadphones,
  IconTerminal,
} from '~/components/widgets/ayin/AyinIcons'
import { SpotlightCard } from '~/components/widgets/ayin/SpotlightCard'
import { Link } from '~/i18n/navigation'

interface UseItem {
  name: string
  category: string
  description: string
  badge?: string
}

const CLOUD_STACK: UseItem[] = [
  {
    name: 'Vercel Hobby',
    category: '前端托管',
    badge: '¥0 / 月',
    description:
      '承载定制版 Innei/Shiro（Next.js 16 + Tailwind CSS v4），全球边缘节点秒级部署。',
  },
  {
    name: 'Render Web Service + Key Value',
    category: '后端与缓存',
    badge: '¥0 / 月',
    description:
      '新加坡节点运行 Mix Space Core v10 容器与内网兼容 Redis 缓存，配合定时保活全天候在线。',
  },
  {
    name: 'MongoDB Atlas M0',
    category: '云数据库',
    badge: '512MB 免费',
    description:
      'AWS 新加坡托管副本集，稳定保存全部文章、手记、评论与站点配置。',
  },
  {
    name: 'Cloudflare + Spaceship',
    category: '域名与加速',
    badge: '国内直连',
    description:
      'Cloudflare 免费版全链路 HTTPS 代理与 DNS 解析，彻底绕开默认域名在国内的阻断。',
  },
]

const DEV_TOOLS: UseItem[] = [
  {
    name: 'Next.js & React 19',
    category: '主力框架',
    description: '现代 App Router 服务端与客户端混合渲染，极速首屏与流畅过渡。',
  },
  {
    name: 'TypeScript & Tailwind CSS',
    category: '工程体验',
    description: '强类型约束加原子化样式，快速打磨细腻的毛玻璃与暗黑模式细节。',
  },
  {
    name: 'GitHub Actions',
    category: '自动化运维',
    description: '公开仓库永久免费定时任务，自动保活后端并维护每周心跳提交。',
  },
  {
    name: 'Mix Space Core',
    category: '内容后台',
    description: '前后端分离的现代化个人空间后端，支持 Markdown 扩展、手记与实时推送。',
  },
]

const DESK_GEAR: UseItem[] = [
  {
    name: '主力开发终端',
    category: '核心生产力',
    description: '保持简洁桌面与高效快捷键流，专注写代码与记录灵感。',
  },
  {
    name: '降噪耳机 × Lo-Fi 歌单',
    category: '沉浸氛围',
    description: '戴上耳机进入心流，搭配左下角常驻轻音乐播放器刚刚好。',
  },
  {
    name: '数字花园理念',
    category: '写作习惯',
    description: '不追求完美长文，把日常折腾、踩坑笔记和生活碎片都一点点沉淀下来。',
  },
]

export default function UsesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
          <span className="size-1.5 rounded-full bg-accent" />
          <span>Uses · 装备与架构清单</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          我的数字工具箱与本站架构
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          记录平时高频使用的开发工具、效率理念，以及这座博客如何以{' '}
          <strong className="font-semibold text-accent">0 元/月服务器成本</strong>{' '}
          稳定运行在云端并实现国内直连。
        </p>
      </header>

      {/* Section 1: Zero-Cost Cloud Stack */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            <IconCloud className="size-5 text-accent" />
            <span>本站零成本云端架构</span>
          </h2>
          <span className="text-xs text-zinc-400">全节点部署于新加坡 / 全球边缘</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CLOUD_STACK.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.name}
                  </h3>
                </div>
                {item.badge && (
                  <span className="shrink-0 rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 2: Dev & Workflow */}
      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          <IconTerminal className="size-5 text-accent" />
          <span>技术栈与软件</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {DEV_TOOLS.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <span className="text-[11px] font-medium text-accent">
                {item.category}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 3: Desk & Vibe */}
      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          <IconHeadphones className="size-5 text-accent" />
          <span>桌面与创作状态</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {DESK_GEAR.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <span className="text-[11px] font-medium text-zinc-400">
                {item.category}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页
        </Link>
        <Link href="/gallery" className="transition hover:text-accent">
          逛逛光影画廊 →
        </Link>
      </div>
    </div>
  )
}
