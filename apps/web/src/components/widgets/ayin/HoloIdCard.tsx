'use client'

import type { MouseEvent } from 'react'
import { useEffect, useState } from 'react'

import { IconCheck, IconCopy, IconGamepad, IconRefresh } from './AyinIcons'
import {
  DEFAULT_GAME_UIDS,
  GAME_UIDS_STORAGE_KEY,
  type GameUidItem,
} from './GameZoneCard'

/**
 * Inspired by Vercel's 3D Holographic Lanyard Badge × makicat-blog's ProfileFlipCard.
 * Front: 3D perspective prism foil pass with custom anime avatar.
 * Click to flip 180° to Back: quick-copy domain, cloud links & synced Game UIDs.
 */
export const HoloIdCard = () => {
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })
  const [flipped, setFlipped] = useState(false)
  const [uids, setUids] = useState<GameUidItem[]>(DEFAULT_GAME_UIDS.slice(0, 3))
  const [copiedKey, setCopiedKey] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(GAME_UIDS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setUids(parsed.slice(0, 3))
        }
      }
    } catch {}
  }, [])

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (flipped) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    setState({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 18,
      gx: px * 100,
      gy: py * 100,
      hover: true,
    })
  }

  const copyText = (e: MouseEvent, key: string, text: string) => {
    e.stopPropagation()
    void navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopiedKey(key)
        window.dispatchEvent(
          new CustomEvent('ayin:toast', { detail: `已复制 ${text}` }),
        )
        window.setTimeout(() => setCopiedKey(''), 1600)
      })
      .catch(() => {})
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() =>
        setState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })
      }
      onClick={() => setFlipped((v) => !v)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setFlipped((v) => !v)
        }
      }}
      aria-label="点击翻转 3D 全息数字花园名片"
      style={{ perspective: '1000px' }}
      className="w-[308px] max-w-full shrink-0 cursor-pointer select-none"
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
          transform: flipped
            ? 'rotateY(180deg)'
            : `rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
        }}
        className="relative h-[224px] w-full transition-transform duration-500 ease-out"
      >
        {/* FRONT FACE */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 p-5 text-zinc-100 shadow-2xl dark:border-zinc-700/80 ${flipped ? 'pointer-events-none' : ''}`}
        >
          {/* Dynamic Holographic Prism Foil Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: state.hover ? 0.55 : 0.18,
              background: `radial-gradient(240px circle at ${state.gx}% ${state.gy}%, color-mix(in srgb, var(--color-accent, #39c5bb) 55%, transparent), rgba(244, 114, 182, 0.22) 45%, transparent 72%)`,
            }}
          />

          <div className="relative z-[1] flex items-center justify-between">
            <span className="font-mono text-[9.5px] tracking-[0.22em] text-zinc-400 uppercase">
              DIGITAL GARDEN PASS
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2 py-0.5 font-mono text-[9px] text-zinc-300">
              <IconRefresh className="size-2.5 text-accent" />
              <span>翻转</span>
            </span>
          </div>

          <div className="relative z-[1] flex items-center gap-3">
            <img
              src="/avatar.jpg"
              alt="ayin"
              className="size-12 rounded-xl border border-white/20 object-cover shadow-md"
            />
            <div>
              <div className="text-base font-bold tracking-tight text-white">
                ayin
              </div>
              <div className="font-mono text-[10.5px] text-zinc-400">
                Zero-Cost Cloud Architect
              </div>
            </div>
          </div>

          <div className="relative z-[1] grid grid-cols-2 gap-2 border-t border-white/10 pt-3 font-mono text-[10px]">
            <div>
              <div className="text-zinc-500">DOMAIN</div>
              <div className="mt-0.5 text-zinc-200">ayin123.online</div>
            </div>
            <div>
              <div className="text-zinc-500">EDITION</div>
              <div className="mt-0.5 text-accent">SHIRO · v3.4</div>
            </div>
          </div>

          <div className="relative z-[1] flex items-center justify-between gap-2 opacity-65">
            <div className="flex h-3.5 items-stretch gap-[2px]">
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2].map((w, i) => (
                <span
                  key={i}
                  className="bg-zinc-300"
                  style={{ width: `${w}px` }}
                />
              ))}
            </div>
            <span className="font-mono text-[9px] tracking-widest text-zinc-400">
              CLICK TO FLIP ↻
            </span>
          </div>
        </div>

        {/* BACK FACE (180° Flipped Acrylic Collector Pass) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 p-5 text-zinc-100 shadow-2xl ${flipped ? '' : 'pointer-events-none'}`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-accent uppercase">
              <IconGamepad className="size-3.5" />
              <span>PLAYER & SOCIAL ID</span>
            </span>
            <span className="font-mono text-[9.5px] text-zinc-400">
              点击翻回正面
            </span>
          </div>

          <div className="space-y-1.5">
            {uids.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px]"
              >
                <span className="truncate text-zinc-300">{item.game}</span>
                <button
                  type="button"
                  onClick={(e) => copyText(e, item.id, item.uid)}
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] text-accent hover:text-white"
                >
                  <span>{item.uid}</span>
                  {copiedKey === item.id ? (
                    <IconCheck className="size-3 text-emerald-400" />
                  ) : (
                    <IconCopy className="size-3 opacity-70" />
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[9.5px] text-zinc-400">
            <span>github.com/ayin0678-sketch</span>
            <button
              type="button"
              onClick={(e) => copyText(e, 'site', 'https://www.ayin123.online/')}
              className="text-accent hover:underline"
            >
              {copiedKey === 'site' ? '已复制网址 ✓' : '复制网址'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
