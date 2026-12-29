'use client'

import clsx from 'clsx'
import { useEffect, useState } from 'react'

import { IconCopy, IconDownload, IconNotepad, IconTrash } from './AyinIcons'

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
  const [drafts, setDrafts] = useState<DraftNote[]>(DEFAULT_DRAFTS)
  const [activeId, setActiveId] = useState<string>(DEFAULT_DRAFTS[0].id)

  useEffect(() => {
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
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
          <IconNotepad className="size-4 text-accent" />
          <span>灵感草稿纸</span>
          <span className="font-mono text-[10px] font-normal text-zinc-400">
            (N)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={createDraft}
            className="rounded-md bg-accent/12 px-2 py-0.5 text-[11px] font-medium text-accent transition hover:bg-accent/20"
          >
            + 新建
          </button>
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
    </div>
  )
}
