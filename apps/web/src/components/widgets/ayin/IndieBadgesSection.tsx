'use client'

import { useState } from 'react'

import { IconCheck, IconCopy, IconSparkles } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface IndieBadge {
  top: string
  bottom: string
  accent?: boolean
  href?: string
}

const BADGES: IndieBadge[] = [
  {
    top: 'AYIN',
    bottom: '123.ONLINE',
    accent: true,
    href: 'https://www.ayin123.online/',
  },
  { top: 'SHIRO ×', bottom: 'MIX SPACE', href: 'https://github.com/Innei/Shiro' },
  { top: 'HOSTING', bottom: 'ZERO ¥0/M' },
  { top: 'EDGE', bottom: 'NEXT.JS 16' },
  { top: 'IMGBED', bottom: 'CF R2 + D1', href: 'https://img.ayin123.online/' },
  { top: 'INDIEWEB', bottom: 'RSS RADAR', href: '/radar' },
  { top: 'PRIVACY', bottom: 'NO TRACKER' },
  { top: 'CRAFTED', bottom: 'BY HAND ✧' },
]

const EMBED_SNIPPET = `<a href="https://www.ayin123.online/" target="_blank" rel="noopener noreferrer" title="ayin 的数字花园" style="display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border:1px solid #33a6b8;border-radius:6px;font:600 11px/1.2 monospace;color:#33a6b8;text-decoration:none;">ayin123.online</a>`

/**
 * Inspired by Paco Coursey, Neocities & the 2025–2026 IndieWeb 88×31 Badge Revival,
 * crafted strictly in Shiro's monochrome + dynamic --color-accent visual language.
 */
export const IndieBadgesSection = () => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    void navigator.clipboard
      ?.writeText(EMBED_SNIPPET)
      .then(() => {
        setCopied(true)
        window.dispatchEvent(
          new CustomEvent('ayin:toast', {
            detail: '已复制本站 88×31 友链徽章代码',
          }),
        )
        window.setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {})
  }

  return (
    <section className="mt-10">
      <SpotlightCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              <IconSparkles className="size-4 text-accent" />
              <span>IndieWeb 88×31 复古像素徽章墙</span>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              致敬自由开放的独立博客黄金时代 · 无广告、无追踪、手工打磨的数字花园。
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/85 bg-white/85 px-3 py-1.5 text-xs font-medium text-zinc-600 transition active:scale-95 hover:border-accent hover:text-accent dark:border-zinc-700 dark:bg-zinc-900/85 dark:text-zinc-300"
          >
            {copied ? (
              <>
                <IconCheck className="size-3.5 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  已复制友链徽章 HTML
                </span>
              </>
            ) : (
              <>
                <IconCopy className="size-3.5" />
                <span>复制本站 88×31 徽章</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {BADGES.map((b) => {
            const inner = (
              <span
                className={
                  b.accent
                    ? 'flex h-[31px] w-[88px] flex-col items-center justify-center rounded border border-accent bg-accent/12 font-mono leading-none tracking-wider text-accent shadow-xs transition hover:-translate-y-0.5 hover:bg-accent hover:text-white'
                    : 'flex h-[31px] w-[88px] flex-col items-center justify-center rounded border border-zinc-200/90 bg-zinc-50/90 font-mono leading-none tracking-wider text-zinc-600 transition hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent dark:border-zinc-700/90 dark:bg-zinc-800/70 dark:text-zinc-300'
                }
              >
                <span className="text-[7.5px] opacity-70">{b.top}</span>
                <span className="mt-0.5 text-[8.5px] font-bold">
                  {b.bottom}
                </span>
              </span>
            )

            return b.href ? (
              <a
                key={`${b.top}-${b.bottom}`}
                href={b.href}
                target={b.href.startsWith('http') ? '_blank' : undefined}
                rel={b.href.startsWith('http') ? 'noreferrer' : undefined}
              >
                {inner}
              </a>
            ) : (
              <div key={`${b.top}-${b.bottom}`}>{inner}</div>
            )
          })}
        </div>
      </SpotlightCard>
    </section>
  )
}
