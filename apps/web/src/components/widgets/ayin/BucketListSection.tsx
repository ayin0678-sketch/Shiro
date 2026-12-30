'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { IconCheck, IconSparkles, IconTrash } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

type BucketCat = 'travel' | 'tech' | 'acg' | 'life'

interface BucketItem {
  id: string
  category: BucketCat
  title: string
  done: boolean
  completedAt?: string
  custom?: boolean
}

const BUCKET_KEY = 'ayin-bucket-list-v1'

const CAT_LABELS: Record<BucketCat, string> = {
  travel: '旅行探索',
  tech: '技术折腾',
  acg: '二次元巡礼',
  life: '生活仪式',
}

const DEFAULT_BUCKET: BucketItem[] = [
  {
    id: 'b-1',
    category: 'tech',
    title: '搭建一座 0 元/月全天候在线的个人数字花园',
    done: true,
    completedAt: '2026.12',
  },
  {
    id: 'b-2',
    category: 'tech',
    title: '把 26,000+ 张私人图床图片无损迁移到无服务器边缘存储',
    done: true,
    completedAt: '2026.12',
  },
  {
    id: 'b-3',
    category: 'acg',
    title: '去日本镰仓高校前与江之岛海岸线来一次晴日圣地巡礼',
    done: false,
  },
  {
    id: 'b-4',
    category: 'travel',
    title: '在川西或新疆海拔 4000 米的夜空下亲眼看到银河',
    done: false,
  },
  {
    id: 'b-5',
    category: 'life',
    title: '学会做三道拿手日式家庭料理（寿喜烧 / 亲子丼 / 咖喱）',
    done: true,
    completedAt: '2026.11',
  },
  {
    id: 'b-6',
    category: 'life',
    title: '坚持写满 50 篇生活与技术长文，装订成一本私人纸质纪念册',
    done: false,
  },
  {
    id: 'b-7',
    category: 'acg',
    title: '完整收藏一套心仪动漫的原声黑胶唱片',
    done: false,
  },
  {
    id: 'b-8',
    category: 'travel',
    title: '一个人坐着慢火车沿海岸线看一场完整的日落',
    done: false,
  },
]

export const BucketListSection = () => {
  const [items, setItems] = useState<BucketItem[]>(DEFAULT_BUCKET)
  const [catFilter, setCatFilter] = useState<'all' | BucketCat>('all')
  const [newTitle, setNewTitle] = useState('')
  const [newCat, setNewCat] = useState<BucketCat>('life')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(BUCKET_KEY) || 'null')
      if (Array.isArray(saved) && saved.length > 0) setItems(saved)
    } catch {}
  }, [])

  const persist = (next: BucketItem[]) => {
    setItems(next)
    try {
      localStorage.setItem(BUCKET_KEY, JSON.stringify(next))
    } catch {}
  }

  const toggleItem = (id: string) => {
    const today = `${new Date().getFullYear()}.${String(new Date().getMonth() + 1).padStart(2, '0')}`
    persist(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              done: !item.done,
              completedAt: !item.done ? today : undefined,
            }
          : item,
      ),
    )
  }

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const created: BucketItem = {
      id: `b-${Date.now()}`,
      category: newCat,
      title: newTitle.trim(),
      done: false,
      custom: true,
    }
    persist([created, ...items])
    setNewTitle('')
  }

  const doneCount = items.filter((i) => i.done).length
  const pct = Math.round((doneCount / Math.max(1, items.length)) * 100)
  const visible =
    catFilter === 'all' ? items : items.filter((i) => i.category === catFilter)

  return (
    <section className="mt-8">
      <SpotlightCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-accent uppercase">
              <IconSparkles className="size-3.5" />
              <span>BUCKET LIST · 人生愿望清单</span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              想在旅途中一点点打勾的小事
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-28">
              <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                <span>完成度</span>
                <span className="text-accent">
                  {doneCount}/{items.length} ({pct}%)
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter + Add Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'travel', 'tech', 'acg', 'life'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={clsx(
                  'rounded-full border px-2.5 py-1 text-[11px] transition',
                  catFilter === c
                    ? 'border-accent bg-accent text-white'
                    : 'border-zinc-200/80 text-zinc-500 hover:border-accent/50 dark:border-zinc-700 dark:text-zinc-400',
                )}
              >
                {c === 'all' ? '全部' : CAT_LABELS[c]}
              </button>
            ))}
          </div>

          <form onSubmit={handleAdd} className="flex flex-wrap items-center gap-1.5">
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as BucketCat)}
              aria-label="愿望分类"
              className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] outline-none dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="travel">旅行探索</option>
              <option value="tech">技术折腾</option>
              <option value="acg">二次元巡礼</option>
              <option value="life">生活仪式</option>
            </select>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="新增一条人生小目标..."
              className="w-44 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-lg bg-accent px-3 py-1 text-xs font-medium text-white hover:opacity-90"
            >
              + 记下
            </button>
          </form>
        </div>

        {/* Checklist Grid */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50/75 p-3 transition hover:border-accent/40 dark:border-zinc-800/90 dark:bg-zinc-800/40"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-label={`标记「${item.title}」`}
                className={clsx(
                  'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition',
                  item.done
                    ? 'border-accent bg-accent text-white'
                    : 'border-zinc-300 dark:border-zinc-600',
                )}
              >
                {item.done && <IconCheck className="size-3" />}
              </button>
              <div className="min-w-0 flex-1">
                <p
                  className={clsx(
                    'text-xs leading-relaxed',
                    item.done
                      ? 'text-zinc-400 line-through'
                      : 'text-zinc-700 dark:text-zinc-200',
                  )}
                >
                  {item.title}
                </p>
                <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-zinc-400">
                  <span>{CAT_LABELS[item.category]}</span>
                  {item.completedAt && (
                    <span className="text-accent">✓ {item.completedAt}</span>
                  )}
                </div>
              </div>
              {item.custom && (
                <button
                  type="button"
                  onClick={() => persist(items.filter((i) => i.id !== item.id))}
                  aria-label="删除目标"
                  className="text-zinc-400 hover:text-rose-500"
                >
                  <IconTrash className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </SpotlightCard>
    </section>
  )
}
