'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useCallback, useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconExternal, IconRefresh, IconRss, IconTrash } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface FeedSource {
  id: string
  name: string
  tag: string
  rssUrl: string
  siteUrl: string
  custom?: boolean
}

interface FeedArticle {
  id: string
  sourceName: string
  sourceTag: string
  title: string
  link: string
  pubDate: string
  snippet: string
}

const STORAGE_KEY = 'ayin-rss-radar-sources-v1'

const DEFAULT_SOURCES: FeedSource[] = [
  {
    id: 'src-antfu',
    name: 'Anthony Fu',
    tag: 'Vue / Vite · 数字花园',
    rssUrl: 'https://antfu.me/feed.xml',
    siteUrl: 'https://antfu.me/',
  },
  {
    id: 'src-innei',
    name: 'Innei · 静かな森',
    tag: 'Shiro 原作者 · 独立开发',
    rssUrl: 'https://innei.in/feed',
    siteUrl: 'https://innei.in/',
  },
  {
    id: 'src-ruanyf',
    name: '阮一峰的网络日志',
    tag: '科技爱好者周刊',
    rssUrl: 'https://www.ruanyifeng.com/blog/atom.xml',
    siteUrl: 'https://www.ruanyifeng.com/blog/',
  },
]

const FALLBACK_ARTICLES: FeedArticle[] = [
  {
    id: 'fb-1',
    sourceName: 'Anthony Fu',
    sourceTag: 'Vue / Vite · 数字花园',
    title: 'Pluggable, Extensible, and Playful DevTools',
    link: 'https://antfu.me/',
    pubDate: '2026-12',
    snippet: '探索如何构建既具扩展性又充满趣味感的现代开发者工具生态。',
  },
  {
    id: 'fb-2',
    sourceName: 'Innei · 静かな森',
    sourceTag: 'Shiro 原作者 · 独立开发',
    title: '致虚极，守静笃 · Mix Space 与 Shiro 的设计与演化',
    link: 'https://innei.in/',
    pubDate: '2026-12',
    snippet: '关于现代个人数字花园、极简克制排版与极致交互体验的长期思考。',
  },
  {
    id: 'fb-3',
    sourceName: '阮一峰的网络日志',
    sourceTag: '科技爱好者周刊',
    title: '科技爱好者周刊 · 独立开发与开源精选',
    link: 'https://www.ruanyifeng.com/blog/',
    pubDate: '2026-12',
    snippet: '每周记录值得分享的科技新闻、开源项目与独立博客文章。',
  },
]

function stripHtml(html: string) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

export const RssRadarClient = () => {
  const [sources, setSources] = useState<FeedSource[]>(DEFAULT_SOURCES)
  const [articles, setArticles] = useState<FeedArticle[]>(FALLBACK_ARTICLES)
  const [loading, setLoading] = useState(false)
  const [activeSource, setActiveSource] = useState<string>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRssUrl, setNewRssUrl] = useState('')
  const [newTag, setNewTag] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSources([...DEFAULT_SOURCES, ...parsed])
        }
      }
    } catch {}
  }, [])

  const refreshFeeds = useCallback(async (list: FeedSource[]) => {
    setLoading(true)
    const collected: FeedArticle[] = []
    await Promise.all(
      list.map(async (src) => {
        try {
          const res = await fetch(
            `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(src.rssUrl)}`,
          )
          if (!res.ok) return
          const data = await res.json()
          if (data?.status === 'ok' && Array.isArray(data.items)) {
            for (const item of data.items.slice(0, 4)) {
              if (!item?.title || !item?.link) continue
              collected.push({
                id: `${src.id}-${item.link}`,
                sourceName: src.name,
                sourceTag: src.tag,
                title: String(item.title),
                link: String(item.link),
                pubDate: String(item.pubDate || '').slice(0, 10),
                snippet: stripHtml(
                  String(item.description || item.content || ''),
                ),
              })
            }
          }
        } catch {}
      }),
    )
    if (collected.length > 0) {
      collected.sort((a, b) => b.pubDate.localeCompare(a.pubDate))
      setArticles(collected)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void refreshFeeds(sources)
  }, [sources, refreshFeeds])

  const handleAddSource = (e: FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !/^https?:\/\//i.test(newRssUrl.trim())) return
    const created: FeedSource = {
      id: `rss-${Date.now()}`,
      name: newName.trim(),
      tag: newTag.trim() || '友人订阅',
      rssUrl: newRssUrl.trim(),
      siteUrl: newRssUrl.trim(),
      custom: true,
    }
    const nextCustom = [...sources.filter((s) => s.custom), created]
    const merged = [...DEFAULT_SOURCES, ...nextCustom]
    setSources(merged)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewName('')
    setNewRssUrl('')
    setNewTag('')
    setAddOpen(false)
  }

  const removeSource = (id: string) => {
    const nextCustom = sources.filter((s) => s.custom && s.id !== id)
    setSources([...DEFAULT_SOURCES, ...nextCustom])
    if (activeSource === id) setActiveSource('all')
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
  }

  const visibleArticles =
    activeSource === 'all'
      ? articles
      : articles.filter((a) => a.id.startsWith(`${activeSource}-`))

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <IconRss className="size-3.5 text-accent" />
            <span>INDIE RADAR · 独立博客电波</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            友链朋友圈与 RSS 每日早报
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            独立博客不是孤岛。在这里实时接收优秀独立博主与朋友们的最新文章推送，也可随时订阅任意 RSS 源。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshFeeds(sources)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/85 bg-white/85 px-3 py-2 text-xs font-medium text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-300"
          >
            <IconRefresh className={clsx('size-3.5', loading && 'animate-spin')} />
            <span>{loading ? '同步中...' : '刷新电波'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen((v) => !v)}
            className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
          >
            {addOpen ? '收起表单' : '+ 订阅 RSS'}
          </button>
        </div>
      </header>

      {/* Add RSS Form */}
      {addOpen && (
        <form
          onSubmit={handleAddSource}
          className="ayin-bento-card mb-6 rounded-2xl border border-accent/40 bg-white/92 p-5 shadow-lg dark:bg-zinc-900/92"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="博主 / 站点名称"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="url"
              required
              value={newRssUrl}
              onChange={(e) => setNewRssUrl(e.target.value)}
              placeholder="RSS / Atom 地址（如 https://.../feed.xml）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="标签（可选）"
                className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90"
              >
                订阅
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Source Filter Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSource('all')}
          className={clsx(
            'rounded-full border px-3 py-1 text-xs transition',
            activeSource === 'all'
              ? 'border-accent bg-accent text-white'
              : 'border-zinc-200/80 bg-white/75 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
          )}
        >
          全部电波 ({articles.length})
        </button>
        {sources.map((s) => (
          <div key={s.id} className="inline-flex items-center">
            <button
              type="button"
              onClick={() => setActiveSource(s.id)}
              className={clsx(
                'rounded-full border px-3 py-1 text-xs transition',
                activeSource === s.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-zinc-200/80 bg-white/75 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
              )}
            >
              {s.name}
            </button>
            {s.custom && (
              <button
                type="button"
                onClick={() => removeSource(s.id)}
                aria-label={`移除 ${s.name}`}
                className="ml-1 text-zinc-400 hover:text-rose-500"
              >
                <IconTrash className="size-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Live Feed Stream */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleArticles.map((art) => (
          <a
            key={art.id}
            href={art.link}
            target="_blank"
            rel="noreferrer"
            className="group block"
          >
            <SpotlightCard className="h-full p-5 transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5 font-medium text-accent">
                  <span className="size-1.5 rounded-full bg-accent" />
                  <span>{art.sourceName}</span>
                </span>
                <span className="font-mono tabular-nums">{art.pubDate}</span>
              </div>
              <h2 className="mt-2.5 line-clamp-2 text-sm font-semibold text-zinc-900 transition group-hover:text-accent dark:text-zinc-100">
                {art.title}
              </h2>
              {art.snippet && (
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {art.snippet}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[10.5px] text-zinc-400 dark:border-zinc-800">
                <span>{art.sourceTag}</span>
                <span className="inline-flex items-center gap-1 transition group-hover:text-accent">
                  <span>前往阅读</span>
                  <IconExternal className="size-3" />
                </span>
              </div>
            </SpotlightCard>
          </a>
        ))}
      </div>

      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/bookmarks" className="transition hover:text-accent">
          ← 灵感书签库
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
