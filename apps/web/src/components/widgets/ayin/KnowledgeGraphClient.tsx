'use client'

import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { Link, useRouter } from '~/i18n/navigation'

import { IconSparkles } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface GraphNode {
  id: string
  label: string
  href: string
  group: 'core' | 'writing' | 'archive' | 'play'
  desc: string
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

const NODE_SEEDS: Omit<GraphNode, 'x' | 'y' | 'vx' | 'vy'>[] = [
  { id: 'core', label: 'ayin123.online', href: '/', group: 'core', desc: '数字花园主中枢 · Bento 仪表盘与首页', r: 10 },
  { id: 'posts', label: '文稿', href: '/posts', group: 'writing', desc: '深度技术复盘与长文归档', r: 7 },
  { id: 'notes', label: '手记', href: '/notes', group: 'writing', desc: '日常碎碎念与生活切片', r: 7 },
  { id: 'timeline', label: '时光轴', href: '/timeline', group: 'writing', desc: '按时间线回顾全部创作轨迹', r: 6 },
  { id: 'now', label: '此时此刻', href: '/now', group: 'archive', desc: 'Derek Sivers 风格的实时近况快照', r: 6.5 },
  { id: 'gallery', label: '光影画廊', href: '/gallery', group: 'archive', desc: '二次元风景壁纸与 Cloudflare 图床直连', r: 7 },
  { id: 'shelf', label: '书影音阁', href: '/shelf', group: 'archive', desc: '治愈番剧、电影票根与书架档案', r: 6.5 },
  { id: 'letter', label: '岁月信箱', href: '/letter', group: 'archive', desc: '3D 火漆封印与寄往未来的时间胶囊', r: 6.5 },
  { id: 'guestbook', label: '墨迹留言', href: '/guestbook', group: 'archive', desc: '点阵纸张手绘涂鸦与访客签名墙', r: 6.5 },
  { id: 'footprints', label: '山海足迹', href: '/footprints', group: 'archive', desc: '走过的城市航线与远方心愿坐标', r: 6 },
  { id: 'bookmarks', label: '灵感书签', href: '/bookmarks', group: 'play', desc: '高品味独立博客与开发设计导航库', r: 6 },
  { id: 'tools', label: '随身工具', href: '/tools', group: 'play', desc: '无广告二维码、色板、时间戳与 JSON 工具箱', r: 6.5 },
  { id: 'arcade', label: '摸鱼游戏', href: '/arcade', group: 'play', desc: '极简 2048 合成与星光贪吃蛇游乐场', r: 6.5 },
  { id: 'achievements', label: '成就徽章', href: '/achievements', group: 'play', desc: '零成本全栈与图床迁徙里程碑证书', r: 6 },
  { id: 'uses', label: '装备架构', href: '/uses', group: 'play', desc: '3D 镭射名片、技术栈与演变日志', r: 6.5 },
]

const EDGES: [string, string][] = [
  ['core', 'posts'],
  ['core', 'notes'],
  ['core', 'now'],
  ['core', 'gallery'],
  ['core', 'shelf'],
  ['core', 'letter'],
  ['core', 'guestbook'],
  ['core', 'tools'],
  ['core', 'uses'],
  ['posts', 'timeline'],
  ['notes', 'timeline'],
  ['notes', 'now'],
  ['gallery', 'shelf'],
  ['gallery', 'footprints'],
  ['letter', 'guestbook'],
  ['letter', 'achievements'],
  ['tools', 'bookmarks'],
  ['tools', 'uses'],
  ['arcade', 'shelf'],
  ['arcade', 'achievements'],
  ['uses', 'achievements'],
  ['uses', 'bookmarks'],
  ['footprints', 'now'],
]

/**
 * Inspired by jackyzha0/quartz's Interactive Knowledge Graph.
 * Pure 60fps Canvas spring-force constellation map — drag stars, hover to light paths,
 * click any node to teleport straight to that corner of the digital garden.
 */
export const KnowledgeGraphClient = () => {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const nodesRef = useRef<GraphNode[]>([])
  const hoveredRef = useRef<string | null>(null)
  const dragRef = useRef<{ id: string; moved: boolean } | null>(null)
  const [activeNode, setActiveNode] = useState<GraphNode | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const initNodes = (w: number, h: number) => {
      const cx = w / 2
      const cy = h / 2
      nodesRef.current = NODE_SEEDS.map((seed, idx) => {
        if (seed.id === 'core') {
          return { ...seed, x: cx, y: cy, vx: 0, vy: 0 }
        }
        const angle = (idx / (NODE_SEEDS.length - 1)) * Math.PI * 2
        const dist = Math.min(w, h) * (0.28 + (idx % 3) * 0.065)
        return {
          ...seed,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
        }
      })
      setActiveNode(nodesRef.current[0])
    }

    const cssW = canvas.clientWidth || 860
    const cssH = canvas.clientHeight || 460
    initNodes(cssW, cssH)

    let rafId = 0
    const tick = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 860
      const h = canvas.clientHeight || 460
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }

      const nodes = nodesRef.current
      const cx = w / 2
      const cy = h / 2

      // Gentle spring-force relaxation
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]
        if (dragRef.current?.id === a.id) continue
        // Mild gravity toward center
        a.vx += (cx - a.x) * 0.00055
        a.vy += (cy - a.y) * 0.00055

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < 145) {
            const push = (145 - dist) * 0.0018
            const fx = (dx / dist) * push
            const fy = (dy / dist) * push
            a.vx -= fx
            a.vy -= fy
            if (dragRef.current?.id !== b.id) {
              b.vx += fx
              b.vy += fy
            }
          }
        }
      }

      for (const [sId, tId] of EDGES) {
        const s = nodes.find((n) => n.id === sId)
        const t = nodes.find((n) => n.id === tId)
        if (!s || !t) continue
        const dx = t.x - s.x
        const dy = t.y - s.y
        const dist = Math.hypot(dx, dy) || 1
        const ideal = sId === 'core' || tId === 'core' ? 128 : 108
        const pull = (dist - ideal) * 0.0022
        const fx = (dx / dist) * pull
        const fy = (dy / dist) * pull
        if (dragRef.current?.id !== s.id) {
          s.vx += fx
          s.vy += fy
        }
        if (dragRef.current?.id !== t.id) {
          t.vx -= fx
          t.vy -= fy
        }
      }

      for (const n of nodes) {
        if (dragRef.current?.id === n.id) continue
        n.vx *= 0.88
        n.vy *= 0.88
        n.x = Math.max(44, Math.min(w - 44, n.x + n.vx))
        n.y = Math.max(36, Math.min(h - 36, n.y + n.vy))
      }

      // Render
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const isDark =
        document.documentElement.getAttribute('data-theme') === 'dark' ||
        document.documentElement.classList.contains('dark')
      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim() || '#33a6b8'

      const hov = hoveredRef.current

      // Edges
      for (const [sId, tId] of EDGES) {
        const s = nodes.find((n) => n.id === sId)
        const t = nodes.find((n) => n.id === tId)
        if (!s || !t) continue
        const connected = hov && (sId === hov || tId === hov)
        ctx.strokeStyle = connected
          ? accent
          : isDark
            ? 'rgba(228, 228, 231, 0.14)'
            : 'rgba(24, 24, 27, 0.12)'
        ctx.lineWidth = connected ? 1.7 : 1
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(t.x, t.y)
        ctx.stroke()
      }

      // Nodes
      for (const n of nodes) {
        const isHov = hov === n.id
        const isNeighbor =
          Boolean(hov) &&
          EDGES.some(
            ([a, b]) => (a === hov && b === n.id) || (b === hov && a === n.id),
          )

        if (isHov || n.id === 'core') {
          ctx.fillStyle = accent
          ctx.globalAlpha = isHov ? 0.24 : 0.14
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r + 7, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
        }

        ctx.fillStyle =
          isHov || isNeighbor || n.id === 'core'
            ? accent
            : isDark
              ? '#a1a1aa'
              : '#52525b'
        ctx.beginPath()
        ctx.arc(n.x, n.y, isHov ? n.r + 1.5 : n.r, 0, Math.PI * 2)
        ctx.fill()

        ctx.font =
          isHov || n.id === 'core'
            ? '600 11.5px ui-sans-serif, system-ui, sans-serif'
            : '500 11px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillStyle =
          isHov || n.id === 'core'
            ? isDark
              ? '#fafafa'
              : '#18181b'
            : isDark
              ? '#a1a1aa'
              : '#52525b'
        ctx.fillText(n.label, n.x, n.y + n.r + 15)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const hitTest = (x: number, y: number) =>
    nodesRef.current.find((n) => Math.hypot(n.x - x, n.y - y) <= n.r + 12)

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top)
    if (!hit) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { id: hit.id, moved: false }
    setActiveNode(hit)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    if (dragRef.current) {
      const node = nodesRef.current.find((n) => n.id === dragRef.current?.id)
      if (node) {
        if (Math.hypot(node.x - x, node.y - y) > 4) {
          dragRef.current.moved = true
        }
        node.x = x
        node.y = y
        node.vx = 0
        node.vy = 0
      }
      return
    }
    const hit = hitTest(x, y)
    hoveredRef.current = hit ? hit.id : null
    e.currentTarget.style.cursor = hit ? 'pointer' : 'default'
    if (hit) setActiveNode(hit)
  }

  const handlePointerUp = () => {
    if (dragRef.current && !dragRef.current.moved) {
      const node = nodesRef.current.find((n) => n.id === dragRef.current?.id)
      if (node) router.push(node.href)
    }
    dragRef.current = null
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      <header className="mb-8 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
          <IconSparkles className="size-3.5 text-accent" />
          <span>KNOWLEDGE GRAPH · 数字花园星图</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          全站空间脉络与星座导航
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          受 Obsidian / Quartz 知识图谱启发：拖拽任意星辰节点感受弹簧引力，悬停点亮关联脉络，单击节点直接跃迁前往。
        </p>
      </header>

      <SpotlightCard className="overflow-hidden p-4">
        <div
          className="relative overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50/75 dark:border-zinc-800/90 dark:bg-zinc-950/60"
          style={{
            backgroundImage:
              'radial-gradient(rgba(161, 161, 170, 0.22) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              dragRef.current = null
            }}
            aria-label="数字花园交互式星图"
            className="h-[460px] w-full touch-none"
          />
        </div>

        {activeNode && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/75 px-4 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-800/40">
            <div>
              <strong className="text-sm text-zinc-900 dark:text-zinc-100">
                {activeNode.label}
              </strong>
              <span className="ml-2 font-mono text-[10.5px] text-accent">
                {activeNode.href}
              </span>
              <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                {activeNode.desc}
              </p>
            </div>
            <Link
              href={activeNode.href}
              className="rounded-xl bg-accent px-3.5 py-1.5 font-medium text-white transition hover:opacity-90"
            >
              前往此节点 ↗
            </Link>
          </div>
        )}
      </SpotlightCard>

      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页
        </Link>
        <Link href="/tools" className="transition hover:text-accent">
          打开随身工具箱 →
        </Link>
      </div>
    </div>
  )
}
