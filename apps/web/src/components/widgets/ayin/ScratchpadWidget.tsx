'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import {
  IconBookmark,
  IconCopy,
  IconDownload,
  IconExternal,
  IconNotepad,
  IconTrash,
} from './AyinIcons'
import { CLIPBOOK_STORAGE_KEY } from './SelectionQuoteWidget'

interface ClipEntry {
  id: string
  text: string
  title: string
  url: string
  date: string
}

interface DraftNote {
  id: string
  title: string
  content: string
  updatedAt: string
}

const STORAGE_KEY = 'ayin-scratchpad-drafts-v1'

const DEFAULT_DRAFTS: DraftNote[] = [
  {
    id: 'draft-welcome',
    title: '写作灵感草稿',
    content: `# 灵感备忘\n\n- 写一篇关于零成本搭建 Shiro + Mix Space 的完整复盘\n- 记录 26,268 张图片零丢失迁徙到 Cloudflare R2 + D1 的避坑指南\n- 推荐几部治愈系轻日常番剧\n`,
    updatedAt: '2026.12.29',
  },
]

export const ScratchpadWidget = () => {
  const [open, setOpen] = useState(false)
  const [panelTab, setPanelTab] = useState<'drafts' | 'clips'>('drafts')
  const [drafts, setDrafts] = useState<DraftNote[]>(DEFAULT_DRAFTS)
  const [activeId, setActiveId] = useState<string>(DEFAULT_DRAFTS[0].id)
  const [clips, setClips] = useState<ClipEntry[]>([])

  useEffect(() => {
    const loadClips = () => {
      try {
        const savedClips = JSON.parse(
          localStorage.getItem(CLIPBOOK_STORAGE_KEY) || '[]',
        )
        if (Array.isArray(savedClips)) setClips(savedClips)
      } catch {}
    }
    loadClips()
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDrafts(parsed)
          setActiveId(parsed[0].id)
        }
      }
    } catch {}
    window.addEventListener('ayin:clipbook-updated', loadClips)
    return () => window.removeEventListener('ayin:clipbook-updated', loadClips)
  }, [])

  useEffect(() => {
    const onToggle = () => setOpen((v) => !v)
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (
        !isInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'n'
      ) {
        e.preventDefault()
        setOpen((v) => !v)
        return
      }
      if (open && e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('ayin:scratchpad-toggle', onToggle)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:scratchpad-toggle', onToggle)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const persist = (next: DraftNote[]) => {
    setDrafts(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  const activeDraft = drafts.find((d) => d.id === activeId) || drafts[0]

  const updateActive = (patch: Partial<DraftNote>) => {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.')
    const next = drafts.map((d) =>
      d.id === activeDraft.id ? { ...d, ...patch, updatedAt: today } : d,
    )
    persist(next)
  }

  const createDraft = () => {
    const created: DraftNote = {
      id: `draft-${Date.now()}`,
      title: `随手记 ${drafts.length + 1}`,
      content: '',
      updatedAt: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    }
    persist([created, ...drafts])
    setActiveId(created.id)
  }

  const deleteActive = () => {
    if (drafts.length <= 1) {
      updateActive({ content: '' })
      return
    }
    const next = drafts.filter((d) => d.id !== activeDraft.id)
    persist(next)
    setActiveId(next[0].id)
  }

  const copyMarkdown = () => {
    void navigator.clipboard
      ?.writeText(activeDraft.content)
      .then(() =>
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: '已复制 Markdown 草稿' }),
        ),
      )
      .catch(() => {})
  }

  const exportMarkdown = () => {
    const blob = new Blob([activeDraft.content], {
      type: 'text/markdown;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${activeDraft.title || 'ayin-draft'}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const exportClipsMarkdown = () => {
    const md = clips
      .map((c) => `> ${c.text}\n>\n> —— ${c.title} (${c.date}) ${c.url}\n`)
      .join('\n')
    const blob = new Blob([`# ayin 的阅读金句剪报本\n\n${md}`], {
      type: 'text/markdown;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'ayin-clipbook.md'
    link.click()
    URL.revokeObjectURL(url)
  }

  const removeClip = (id: string) => {
    const next = clips.filter((c) => c.id !== id)
    setClips(next)
    try {
      localStorage.setItem(CLIPBOOK_STORAGE_KEY, JSON.stringify(next))
    } catch {}
  }

  if (!open || !activeDraft) return null

  const charCount = activeDraft.content.replace(/\s/g, '').length

  return (
    <div
      className="fixed inset-y-4 right-4 z-[74] flex w-[348px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
      role="dialog"
      aria-label="灵感草稿纸"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-center gap-1 rounded-lg border border-zinc-200/80 p-0.5 text-[11px] dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setPanelTab('drafts')}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition',
              panelTab === 'drafts'
                ? 'bg-accent/15 text-accent'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400',
            )}
          >
            <IconNotepad className="size-3" />
            <span>草稿纸</span>
          </button>
          <button
            type="button"
            onClick={() => setPanelTab('clips')}
            className={clsx(
              'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition',
              panelTab === 'clips'
                ? 'bg-accent/15 text-accent'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400',
            )}
          >
            <IconBookmark className="size-3" />
            <span>剪报本 ({clips.length})</span>
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {panelTab === 'drafts' && (
            <button
              type="button"
              onClick={createDraft}
              className="rounded-md bg-accent/12 px-2 py-0.5 text-[11px] font-medium text-accent transition hover:bg-accent/20"
            >
              + 新建
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="关闭草稿纸"
            className="px-1 text-base leading-none text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            ×
          </button>
        </div>
      </div>

      {panelTab === 'clips' ? (
        <>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {clips.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center text-xs text-zinc-400">
                <IconBookmark className="mb-2 size-6 opacity-45" />
                <p>剪报本还是空的</p>
                <p className="mt-1 text-[11px] opacity-75">
                  在站内任意文章划选一段文字，点击「剪报」即可收藏到这里
                </p>
              </div>
            ) : (
              clips.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50/75 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <p className="leading-relaxed text-zinc-700 dark:text-zinc-200">
                    “{c.text}”
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-dashed border-zinc-200/80 pt-2 text-[10px] text-zinc-400 dark:border-zinc-800">
                    <a
                      href={c.url}
                      className="inline-flex max-w-[190px] items-center gap-1 truncate hover:text-accent"
                    >
                      <span className="truncate">{c.title}</span>
                      <IconExternal className="size-2.5 shrink-0" />
                    </a>
                    <div className="flex items-center gap-2">
                      <span className="font-mono">{c.date}</span>
                      <button
                        type="button"
                        onClick={() => removeClip(c.id)}
                        aria-label="删除剪报"
                        className="hover:text-rose-500"
                      >
                        <IconTrash className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/75 px-4 py-2.5 text-[11px] text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/50">
            <span>共收藏 {clips.length} 条摘录</span>
            <button
              type="button"
              disabled={clips.length === 0}
              onClick={exportClipsMarkdown}
              className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 font-medium text-white transition hover:opacity-90 disabled:opacity-40"
            >
              <IconDownload className="size-3" />
              <span>导出剪报 .md</span>
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Draft Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
        {drafts.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActiveId(d.id)}
            className={clsx(
              'shrink-0 rounded-lg px-2.5 py-1 text-[11px] transition',
              d.id === activeDraft.id
                ? 'bg-accent/15 font-medium text-accent'
                : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800',
            )}
          >
            {d.title || '未命名'}
          </button>
        ))}
      </div>

      {/* Title Input */}
      <div className="border-b border-zinc-100 px-4 py-2 dark:border-zinc-800">
        <input
          type="text"
          value={activeDraft.title}
          onChange={(e) => updateActive({ title: e.target.value })}
          placeholder="草稿标题..."
          className="w-full bg-transparent text-sm font-semibold text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
        />
      </div>

      {/* Markdown Textarea */}
      <textarea
        value={activeDraft.content}
        onChange={(e) => updateActive({ content: e.target.value })}
        placeholder="随时记下脑海里的灵感、文章提纲或代码片段（自动实时保存在本地浏览器）..."
        className="flex-1 resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-zinc-700 outline-none placeholder:text-zinc-400 dark:text-zinc-200"
      />

      {/* Footer Toolbar */}
      <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/75 px-4 py-2.5 text-[11px] text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/50">
        <span className="font-mono tabular-nums">
          {charCount} 字 · {activeDraft.updatedAt}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={deleteActive}
            title="删除/清空当前草稿"
            className="rounded-md p-1 text-zinc-400 transition hover:text-rose-500"
          >
            <IconTrash className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={copyMarkdown}
            title="复制 Markdown"
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200/80 px-2 py-1 text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
          >
            <IconCopy className="size-3" />
            <span>复制</span>
          </button>
          <button
            type="button"
            onClick={exportMarkdown}
            title="导出 .md 文件"
            className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 font-medium text-white transition hover:opacity-90"
          >
            <IconDownload className="size-3" />
            <span>导出 .md</span>
          </button>
        </div>
      </div>
        </>
      )}
    </div>
  )
}
