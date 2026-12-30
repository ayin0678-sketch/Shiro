'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useMemo, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconBookmark, IconExternal, IconTrash } from './AyinIcons'
import { IndieBadgesSection } from './IndieBadgesSection'
import { SpotlightCard } from './SpotlightCard'

type BookmarkCategory = 'dev' | 'design' | 'cloud' | 'garden'

interface BookmarkItem {
  id: string
  title: string
  url: string
  category: BookmarkCategory
  description: string
  tag: string
  custom?: boolean
}

const STORAGE_KEY = 'ayin-bookmarks-v1'

const CATEGORY_LABELS: Record<BookmarkCategory, string> = {
  dev: '开发工程',
  design: '设计美学',
  cloud: '零成本云端',
  garden: '独立博客灵感',
}

const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  {
    id: 'bm-shiro',
    title: 'Innei / Shiro',
    url: 'https://github.com/Innei/Shiro',
    category: 'garden',
    description: '纸张般纯净、白雪般清新的现代个人空间前端，本站核心底座。',
    tag: 'Next.js · Mix Space',
  },
  {
    id: 'bm-rauno',
    title: 'Rauno Freiberg — Craft',
    url: 'https://rauno.me/craft',
    category: 'design',
    description: 'Vercel 设计工程师的交互细节与物理动效实验室，极简交互天花板。',
    tag: 'Interaction Craft',
  },
  {
    id: 'bm-antfu',
    title: 'Anthony Fu',
    url: 'https://antfu.me/',
    category: 'garden',
    description: '水墨枝桠背景与极高工程质感并存的开源作者个人主页。',
    tag: 'Digital Garden',
  },
  {
    id: 'bm-emil',
    title: 'Emil Kowalski',
    url: 'https://emilkowal.ski/',
    category: 'design',
    description: 'Sonner 与 Vaul 作者的个人站，极致打磨动效阻尼与微交互手感。',
    tag: 'Motion & Polish',
  },
  {
    id: 'bm-bentogrids',
    title: 'BentoGrids',
    url: 'https://bentogrids.com/',
    category: 'design',
    description: '精选全球最优秀的 Bento 便当盒卡片布局与现代网格排版灵感库。',
    tag: 'Layout Gallery',
  },
  {
    id: 'bm-cloudflare',
    title: 'Cloudflare Pages & R2',
    url: 'https://dash.cloudflare.com/',
    category: 'cloud',
    description: '10GB 免费对象存储、D1 数据库与无限静态托管，承载本站 2.6 万张图床。',
    tag: 'Serverless · ¥0',
  },
  {
    id: 'bm-vercel',
    title: 'Vercel Hobby',
    url: 'https://vercel.com/',
    category: 'cloud',
    description: 'Next.js 全球边缘部署平台，推送即自动构建与预览。',
    tag: 'Edge Deploy · ¥0',
  },
  {
    id: 'bm-tailwind',
    title: 'Tailwind CSS v4',
    url: 'https://tailwindcss.com/',
    category: 'dev',
    description: '现代原子化 CSS 引擎，精准控制极细边框、毛玻璃与暗黑配色。',
    tag: 'Styling',
  },
  {
    id: 'bm-josh',
    title: 'Josh W. Comeau',
    url: 'https://www.joshwcomeau.com/',
    category: 'dev',
    description: '前端交互与 CSS 深度教程标杆，也是本站触感微音效的灵感来源。',
    tag: 'CSS · Tactile UI',
  },
]

function extractHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export const BookmarksClient = () => {
  const [items, setItems] = useState<BookmarkItem[]>(DEFAULT_BOOKMARKS)
  const [category, setCategory] = useState<'all' | BookmarkCategory>('all')
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [newCategory, setNewCategory] = useState<BookmarkCategory>('dev')
  const [newDesc, setNewDesc] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems([...parsed, ...DEFAULT_BOOKMARKS])
        }
      }
    } catch {}
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      )
    })
  }, [items, category, query])

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    const cleanUrl = newUrl.trim()
    if (!newTitle.trim() || !/^https?:\/\//i.test(cleanUrl)) return
    const created: BookmarkItem = {
      id: `bm-custom-${Date.now()}`,
      title: newTitle.trim(),
      url: cleanUrl,
      category: newCategory,
      description: newDesc.trim() || '私人收藏的实用站点与灵感参考。',
      tag: extractHost(cleanUrl),
      custom: true,
    }
    const nextCustom = [created, ...items.filter((i) => i.custom)]
    setItems([...nextCustom, ...DEFAULT_BOOKMARKS])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewTitle('')
    setNewUrl('')
    setNewDesc('')
    setAddOpen(false)
  }

  const handleRemove = (id: string) => {
    const nextCustom = items.filter((i) => i.custom && i.id !== id)
    setItems([...nextCustom, ...DEFAULT_BOOKMARKS])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>BOOKMARKS · 灵感书签库</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            常逛的好站、设计参考与效率工具
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            精选打动过我的独立博客、设计工程实验室与零成本云端服务。支持实时检索与本地新增收藏。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen((v) => !v)}
          className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
        >
          {addOpen ? '收起表单' : '+ 收藏新书签'}
        </button>
      </header>

      {/* Filter & Search Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'garden', 'design', 'dev', 'cloud'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={clsx(
                'rounded-full border px-3 py-1 text-xs transition',
                category === cat
                  ? 'border-accent bg-accent text-white'
                  : 'border-zinc-200/80 bg-white/75 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
              )}
            >
              {cat === 'all' ? `全部 (${items.length})` : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="检索书签名称、标签或域名..."
          className="w-full rounded-xl border border-zinc-200/85 bg-white/85 px-3 py-1.5 text-xs text-zinc-700 outline-none focus:border-accent sm:w-60 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200"
        />
      </div>

      {/* Add Bookmark Form */}
      {addOpen && (
        <form
          onSubmit={handleAdd}
          className="ayin-bento-card mb-8 rounded-2xl border border-accent/40 bg-white/90 p-5 shadow-lg dark:bg-zinc-900/90"
        >
          <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconBookmark className="size-4 text-accent" />
            <span>新增私人书签（保存在本地浏览器，0 数据库占用）</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="站点名称"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://example.com"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as BookmarkCategory)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="garden">独立博客灵感</option>
              <option value="design">设计美学</option>
              <option value="dev">开发工程</option>
              <option value="cloud">零成本云端</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="一句话推荐理由..."
              className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90"
            >
              加入书签库
            </button>
          </div>
        </form>
      )}

      {/* Bookmarks Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const host = extractHost(item.url)
          return (
            <SpotlightCard key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
                    <img
                      src={`https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(host)}`}
                      alt=""
                      loading="lazy"
                      className="size-4 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate text-sm font-semibold text-zinc-900 transition hover:text-accent dark:text-zinc-100"
                    >
                      {item.title}
                    </a>
                    <span className="block truncate font-mono text-[10px] text-zinc-400">
                      {host}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {item.custom && (
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      aria-label="移除书签"
                      className="rounded-md p-1 text-zinc-400 transition hover:text-rose-500"
                    >
                      <IconTrash className="size-3.5" />
                    </button>
                  )}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`访问 ${item.title}`}
                    className="rounded-md p-1 text-zinc-400 transition hover:text-accent"
                  >
                    <IconExternal className="size-3.5" />
                  </a>
                </div>
              </div>

              <p className="mt-3 flex-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>

              <div className="mt-3.5 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[10px] text-zinc-400 dark:border-zinc-800">
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  {CATEGORY_LABELS[item.category]}
                </span>
                <span className="font-mono">{item.tag}</span>
              </div>
            </SpotlightCard>
          )
        })}
      </div>

      {/* IndieWeb 88x31 Retro Pixel Badge Wall */}
      <IndieBadgesSection />

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/uses" className="transition hover:text-accent">
          ← 装备架构与建站日志
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
