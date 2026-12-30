'use client'

import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

import { useRouter } from '~/i18n/navigation'

import { IconTerminal } from './AyinIcons'

interface TerminalLine {
  id: string
  kind: 'cmd' | 'out' | 'accent' | 'err'
  text: string
}

const ROUTES: Record<string, string> = {
  home: '/',
  '/': '/',
  posts: '/posts',
  notes: '/notes',
  now: '/now',
  gallery: '/gallery',
  shelf: '/shelf',
  letter: '/letter',
  guestbook: '/guestbook',
  footprints: '/footprints',
  arcade: '/arcade',
  graph: '/graph',
  tools: '/tools',
  radar: '/radar',
  focus: '/focus',
  bookmarks: '/bookmarks',
  achievements: '/achievements',
  uses: '/uses',
  timeline: '/timeline',
  friends: '/friends',
}

const ACCENT_MAP: Record<string, string> = {
  miku: '#33a6b8',
  sakura: '#ec4899',
  violet: '#8b5cf6',
  amber: '#d97706',
  emerald: '#10b981',
}

const STYLES = ['shiro', 'paper', 'ink', 'swiss'] as const

const WELCOME_LINES: TerminalLine[] = [
  {
    id: 'w1',
    kind: 'accent',
    text: 'ayin@digital-garden v3.2 — Zero-Cost Edge Shell',
  },
  {
    id: 'w2',
    kind: 'out',
    text: '输入 "help" 查看可用命令，或按 ESC 关闭终端（快捷键 ~ 可随时呼出）。',
  },
]

export const TerminalOverlayWidget = () => {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [lines, setLines] = useState<TerminalLine[]>(WELCOME_LINES)
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Developer DevTools greeting easter egg
  useEffect(() => {
    try {
      // eslint-disable-next-line no-console
      console.log(
        '%c ayin123.online %c Shiro × Mix Space · Zero-Cost Digital Garden v3.2 ',
        'background:#33a6b8;color:#fff;padding:3px 8px;border-radius:4px 0 0 4px;font-weight:700;',
        'background:#18181b;color:#e4e4e7;padding:3px 8px;border-radius:0 4px 4px 0;',
      )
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
      if (!isInput && e.key === '`' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setOpen((v) => !v)
        return
      }
      if (open && e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      }
    }
    window.addEventListener('ayin:terminal-toggle', onToggle)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:terminal-toggle', onToggle)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines, open])

  const pushLines = (items: Omit<TerminalLine, 'id'>[]) => {
    const now = Date.now()
    setLines((prev) => [
      ...prev.slice(-80),
      ...items.map((item, idx) => ({ ...item, id: `${now}-${idx}` })),
    ])
  }

  const runCommand = (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)])
    setHistIdx(-1)

    const [cmdRaw, ...args] = trimmed.split(/\s+/)
    const cmd = cmdRaw.toLowerCase()
    const arg = (args[0] || '').toLowerCase()

    const out: Omit<TerminalLine, 'id'>[] = [
      { kind: 'cmd', text: `ayin@garden:~$ ${trimmed}` },
    ]

    switch (cmd) {
      case 'help':
        out.push(
          { kind: 'accent', text: '可用命令：' },
          { kind: 'out', text: '  neofetch             展示本站零成本云端架构参数' },
          { kind: 'out', text: '  ls                   列出全站可访问页面目录' },
          { kind: 'out', text: '  cd <page>            跳转页面（如 cd footprints / cd now）' },
          { kind: 'out', text: '  style <name>         切换风格 (shiro | paper | ink | swiss)' },
          { kind: 'out', text: '  accent <color>       切换主题色 (miku | sakura | violet | amber | emerald)' },
          { kind: 'out', text: '  music [play|next]    控制左下角多音源播放器' },
          { kind: 'out', text: '  pet [run|sleep|follow] 控制猫耳桌宠姿态' },
          { kind: 'out', text: '  zen | standby | vinyl  禅模式 / 翻页时钟 / 黑胶听歌室' },
          { kind: 'out', text: '  clear | exit         清屏 / 关闭终端' },
        )
        break

      case 'whoami':
        out.push({
          kind: 'out',
          text: 'ayin — 热爱极简美学、二次元光影与零成本折腾的独立博主。',
        })
        break

      case 'neofetch':
        out.push(
          { kind: 'accent', text: '      /\\         ayin@ayin123.online' },
          { kind: 'out', text: '     /  \\        -------------------------' },
          { kind: 'out', text: '    / /\\ \\       Frontend : Next.js 16 + Shiro (Vercel ¥0)' },
          { kind: 'out', text: '   / ____ \\      Backend  : Mix Space Core v10 (Render ¥0)' },
          { kind: 'out', text: '  /_/    \\_\\     Database : MongoDB Atlas M0 (512MB ¥0)' },
          { kind: 'out', text: '                 ImgBed   : Cloudflare Pages + R2 + D1 (26,268 imgs)' },
          { kind: 'out', text: '                 Uptime   : GitHub Actions 5-min Keep-Alive' },
        )
        break

      case 'ls':
        out.push({
          kind: 'out',
          text: 'home/  posts/  notes/  now/  focus/  gallery/  shelf/  letter/  guestbook/  footprints/  arcade/  graph/  tools/  radar/  bookmarks/  achievements/  uses/  timeline/  friends/',
        })
        break

      case 'cd': {
        const dest = ROUTES[arg.replace(/^\//, '')]
        if (!dest) {
          out.push({
            kind: 'err',
            text: `未找到目录 "${arg || ''}"。输入 ls 查看全部页面。`,
          })
        } else {
          out.push({ kind: 'accent', text: `正在前往 ${dest} ...` })
          router.push(dest)
          window.setTimeout(() => setOpen(false), 260)
        }
        break
      }

      case 'style':
      case 'theme':
        if (STYLES.includes(arg as (typeof STYLES)[number])) {
          document.documentElement.setAttribute('data-ayin-style', arg)
          try {
            localStorage.setItem('ayin-site-style', arg)
          } catch {}
          out.push({ kind: 'accent', text: `已应用全站风格：${arg}` })
        } else {
          out.push({
            kind: 'err',
            text: '可选风格：shiro | paper | ink | swiss',
          })
        }
        break

      case 'accent':
        if (ACCENT_MAP[arg]) {
          document.documentElement.style.setProperty(
            '--color-accent',
            ACCENT_MAP[arg],
          )
          try {
            localStorage.setItem('ayin-accent-palette-v1', arg)
          } catch {}
          out.push({
            kind: 'accent',
            text: `全站强调色已切换为 ${arg} (${ACCENT_MAP[arg]})`,
          })
        } else {
          out.push({
            kind: 'err',
            text: '可选主题色：miku | sakura | violet | amber | emerald',
          })
        }
        break

      case 'music':
        if (arg === 'next') {
          window.dispatchEvent(new CustomEvent('ayin:music-next'))
          out.push({ kind: 'accent', text: '已切至下一首曲目。' })
        } else {
          window.dispatchEvent(new CustomEvent('ayin:music-toggle'))
          out.push({ kind: 'accent', text: '已切换音乐播放/暂停状态。' })
        }
        break

      case 'pet':
        if (arg === 'follow') {
          window.dispatchEvent(new CustomEvent('ayin:pet-follow'))
          out.push({ kind: 'accent', text: '已切换猫耳桌宠「跟随鼠标」模式。' })
        } else if (arg === 'run' || arg === 'sleep' || arg === 'walk') {
          window.dispatchEvent(
            new CustomEvent('ayin:pet-motion', { detail: arg }),
          )
          out.push({ kind: 'accent', text: `桌宠已切换姿态：${arg}` })
        } else {
          out.push({ kind: 'err', text: '用法：pet run | pet sleep | pet follow' })
        }
        break

      case 'standby':
      case 'clock':
        window.dispatchEvent(new CustomEvent('ayin:standby-toggle'))
        setOpen(false)
        return

      case 'vinyl':
        window.dispatchEvent(new CustomEvent('ayin:vinyl-open'))
        setOpen(false)
        return

      case 'zen':
        window.dispatchEvent(new CustomEvent('ayin:zen-toggle'))
        setOpen(false)
        return

      case 'poster':
        window.dispatchEvent(new CustomEvent('ayin:poster-open'))
        setOpen(false)
        return

      case 'sound':
        window.dispatchEvent(new CustomEvent('ayin:sound-toggle'))
        out.push({ kind: 'accent', text: '已切换触感微音效开关。' })
        break

      case 'clear':
        setLines(WELCOME_LINES)
        return

      case 'exit':
      case 'quit':
        setOpen(false)
        return

      default:
        out.push({
          kind: 'err',
          text: `zsh: command not found: ${cmd}（输入 help 查看指令列表）`,
        })
    }

    pushLines(out)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    runCommand(input)
    setInput('')
  }

  const handleInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault()
      const next = Math.min(history.length - 1, histIdx + 1)
      setHistIdx(next)
      setInput(history[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx <= 0) {
        setHistIdx(-1)
        setInput('')
      } else {
        const next = histIdx - 1
        setHistIdx(next)
        setInput(history[next])
      }
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[78] flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="交互式终端模式"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[440px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-950/94 font-mono text-xs text-zinc-200 shadow-2xl backdrop-blur-xl"
      >
        {/* Window Chrome */}
        <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-rose-500/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <IconTerminal className="size-3.5 text-accent" />
              <span>ayin@ayin123.online — zsh</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="关闭终端"
            className="text-sm text-zinc-500 hover:text-zinc-200"
          >
            ×
          </button>
        </div>

        {/* Scrollable Output */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-1.5 overflow-y-auto p-4 leading-relaxed"
        >
          {lines.map((line) => (
            <pre
              key={line.id}
              className={
                line.kind === 'cmd'
                  ? 'whitespace-pre-wrap text-zinc-100'
                  : line.kind === 'accent'
                    ? 'whitespace-pre-wrap text-accent'
                    : line.kind === 'err'
                      ? 'whitespace-pre-wrap text-rose-400'
                      : 'whitespace-pre-wrap text-zinc-400'
              }
            >
              {line.text}
            </pre>
          ))}
        </div>

        {/* Command Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-zinc-800/90 bg-zinc-900/60 px-4 py-2.5"
        >
          <span className="shrink-0 text-accent">ayin@garden:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="输入 help / neofetch / cd footprints / accent sakura..."
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-zinc-100 outline-none placeholder:text-zinc-600"
          />
        </form>
      </div>
    </div>
  )
}
