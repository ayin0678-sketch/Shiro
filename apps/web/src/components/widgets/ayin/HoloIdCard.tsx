'use client'

import type { MouseEvent } from 'react'
import { useState } from 'react'

import { IconSparkles } from './AyinIcons'

/**
 * Inspired by Vercel's Conference 3D Holographic Lanyard Badge.
 * Pure CSS 3D perspective tilt + dynamic holographic foil reflection (0 WebGL bloat).
 */
export const HoloIdCard = () => {
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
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

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() =>
        setState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })
      }
      style={{
        transform: `perspective(900px) rotateX(${state.rx}deg) rotateY(${state.ry}deg)`,
      }}
      className="relative w-full max-w-[300px] overflow-hidden rounded-2xl border border-zinc-200/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 p-5 text-zinc-100 shadow-2xl transition-transform duration-150 ease-out select-none dark:border-zinc-700/80"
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

      {/* Lanyard Slot Cutout */}
      <div className="relative z-[1] mb-4 flex items-center justify-between">
        <span className="font-mono text-[9.5px] tracking-[0.22em] text-zinc-400 uppercase">
          DIGITAL GARDEN PASS
        </span>
        <span className="h-2 w-10 rounded-full border border-zinc-700 bg-zinc-950" />
        <span className="font-mono text-[9.5px] text-accent">#001</span>
      </div>

      {/* Identity Block */}
      <div className="relative z-[1] flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-accent backdrop-blur-md">
          <IconSparkles className="size-5" />
        </div>
        <div>
          <div className="text-base font-bold tracking-tight text-white">
            ayin
          </div>
          <div className="font-mono text-[10.5px] text-zinc-400">
            Zero-Cost Cloud Architect
          </div>
        </div>
      </div>

      {/* Metadata Strip */}
      <div className="relative z-[1] mt-5 grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 font-mono text-[10px]">
        <div>
          <div className="text-zinc-500">DOMAIN</div>
          <div className="mt-0.5 text-zinc-200">ayin123.online</div>
        </div>
        <div>
          <div className="text-zinc-500">EDITION</div>
          <div className="mt-0.5 text-accent">SHIRO · v2.6</div>
        </div>
      </div>

      {/* Decorative Barcode */}
      <div className="relative z-[1] mt-4 flex items-center justify-between gap-2 opacity-65">
        <div className="flex h-4 items-stretch gap-[2px]">
          {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2].map((w, i) => (
            <span
              key={i}
              className="bg-zinc-300"
              style={{ width: `${w}px` }}
            />
          ))}
        </div>
        <span className="font-mono text-[9px] tracking-widest text-zinc-400">
          2026·EDGE
        </span>
      </div>
    </div>
  )
}
