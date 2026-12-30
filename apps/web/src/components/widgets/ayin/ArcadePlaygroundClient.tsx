'use client'

import clsx from 'clsx'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconGamepad, IconRefresh } from './AyinIcons'
import { PixelStudioPanel } from './PixelStudioPanel'
import { RelaxToysPanel } from './RelaxToysPanel'
import { SpotlightCard } from './SpotlightCard'
import { ZenTypingPanel } from './ZenTypingPanel'

/* ===================== GAME 1: MINIMALIST 2048 ===================== */
type Board2048 = number[][]

function emptyBoard(): Board2048 {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0])
}

function addRandomTile(board: Board2048): Board2048 {
  const next = board.map((row) => [...row])
  const empty: [number, number][] = []
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if (next[r][c] === 0) empty.push([r, c])
    }
  }
  if (empty.length === 0) return next
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

function slideLine(line: number[]): { row: number[]; gained: number } {
  const nonZero = line.filter((v) => v !== 0)
  const out: number[] = []
  let gained = 0
  for (let i = 0; i < nonZero.length; i += 1) {
    if (nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2
      out.push(merged)
      gained += merged
      i += 1
    } else {
      out.push(nonZero[i])
    }
  }
  while (out.length < 4) out.push(0)
  return { row: out, gained }
}

function moveBoard(
  board: Board2048,
  dir: 'left' | 'right' | 'up' | 'down',
): { board: Board2048; gained: number; moved: boolean } {
  let gained = 0
  let moved = false
  const next = emptyBoard()

  for (let i = 0; i < 4; i += 1) {
    const line: number[] = []
    for (let j = 0; j < 4; j += 1) {
      if (dir === 'left') line.push(board[i][j])
      else if (dir === 'right') line.push(board[i][3 - j])
      else if (dir === 'up') line.push(board[j][i])
      else line.push(board[3 - j][i])
    }
    const res = slideLine(line)
    gained += res.gained
    for (let j = 0; j < 4; j += 1) {
      const val = res.row[j]
      if (dir === 'left') {
        next[i][j] = val
        if (board[i][j] !== val) moved = true
      } else if (dir === 'right') {
        next[i][3 - j] = val
        if (board[i][3 - j] !== val) moved = true
      } else if (dir === 'up') {
        next[j][i] = val
        if (board[j][i] !== val) moved = true
      } else {
        next[3 - j][i] = val
        if (board[3 - j][i] !== val) moved = true
      }
    }
  }
  return { board: moved ? addRandomTile(next) : board, gained, moved }
}

function tileStyle(val: number) {
  if (val === 0)
    return 'bg-zinc-100/90 text-transparent dark:bg-zinc-800/70'
  if (val === 2)
    return 'bg-white text-zinc-700 border border-zinc-200/90 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700'
  if (val === 4)
    return 'bg-accent/10 text-zinc-800 border border-accent/25 dark:text-zinc-100'
  if (val === 8) return 'bg-accent/25 text-zinc-900 dark:text-white'
  if (val === 16) return 'bg-accent/45 text-white'
  if (val === 32) return 'bg-accent/65 text-white'
  if (val === 64) return 'bg-accent/85 text-white'
  return 'bg-accent text-white shadow-md'
}

const Game2048 = () => {
  const [board, setBoard] = useState<Board2048>(() => emptyBoard())
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    setBoard(addRandomTile(addRandomTile(emptyBoard())))
    try {
      const saved = Number(localStorage.getItem('ayin-2048-best') || 0)
      if (Number.isFinite(saved)) setBest(saved)
    } catch {}
  }, [])

  const step = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    setBoard((prev) => {
      const res = moveBoard(prev, dir)
      if (res.moved && res.gained > 0) {
        setScore((s) => {
          const nextScore = s + res.gained
          setBest((b) => {
            const nb = Math.max(b, nextScore)
            try {
              localStorage.setItem('ayin-2048-best', String(nb))
            } catch {}
            return nb
          })
          return nextScore
        })
      }
      return res.board
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'))
        return
      const map: Record<string, 'left' | 'right' | 'up' | 'down'> = {
        ArrowLeft: 'left',
        a: 'left',
        ArrowRight: 'right',
        d: 'right',
        ArrowUp: 'up',
        w: 'up',
        ArrowDown: 'down',
        s: 'down',
      }
      const dir = map[e.key]
      if (dir) {
        e.preventDefault()
        step(dir)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [step])

  const reset = () => {
    setBoard(addRandomTile(addRandomTile(emptyBoard())))
    setScore(0)
  }

  return (
    <div className="mx-auto max-w-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            SCORE <strong className="text-accent">{score}</strong>
          </span>
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            BEST <strong>{best}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 px-2.5 py-1 text-xs text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:text-zinc-300"
        >
          <IconRefresh className="size-3.5" />
          <span>重开</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
        {board.flat().map((val, idx) => (
          <div
            key={idx}
            className={clsx(
              'flex aspect-square items-center justify-center rounded-xl font-mono text-lg font-bold transition-all duration-150 tabular-nums',
              tileStyle(val),
            )}
          >
            {val || ''}
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-xs">
        <div />
        <button
          type="button"
          onClick={() => step('up')}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ↑
        </button>
        <div />
        <button
          type="button"
          onClick={() => step('left')}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => step('down')}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => step('right')}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          →
        </button>
      </div>
    </div>
  )
}

/* ===================== GAME 2: ZEN SNAKE ===================== */
const GRID = 18

const ZenSnake = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 })
  const snakeRef = useRef<{ x: number; y: number }[]>([
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ])
  const foodRef = useRef<{ x: number; y: number }>({ x: 13, y: 9 })

  const [running, setRunning] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('ayin-snake-best') || 0)
      if (Number.isFinite(saved)) setBest(saved)
    } catch {}
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const size = 288
    const cell = size / GRID
    canvas.width = size
    canvas.height = size

    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      document.documentElement.classList.contains('dark')
    const accent =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--color-accent')
        .trim() || '#33a6b8'

    ctx.fillStyle = isDark ? '#09090b' : '#fafafa'
    ctx.fillRect(0, 0, size, size)

    // Subtle grid dots
    ctx.fillStyle = isDark
      ? 'rgba(255,255,255,0.06)'
      : 'rgba(15,23,42,0.07)'
    for (let x = 0; x < GRID; x += 1) {
      for (let y = 0; y < GRID; y += 1) {
        ctx.fillRect(x * cell + cell / 2 - 0.5, y * cell + cell / 2 - 0.5, 1, 1)
      }
    }

    // Food orb
    const f = foodRef.current
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.arc(f.x * cell + cell / 2, f.y * cell + cell / 2, cell * 0.34, 0, Math.PI * 2)
    ctx.fill()

    // Snake segments
    const body = snakeRef.current
    body.forEach((seg, idx) => {
      ctx.fillStyle =
        idx === 0
          ? accent
          : isDark
            ? `rgba(228,228,231,${Math.max(0.25, 0.85 - idx * 0.03)})`
            : `rgba(39,39,42,${Math.max(0.22, 0.8 - idx * 0.03)})`
      ctx.beginPath()
      ctx.roundRect(
        seg.x * cell + 2,
        seg.y * cell + 2,
        cell - 4,
        cell - 4,
        4,
      )
      ctx.fill()
    })
  }, [])

  useEffect(() => {
    draw()
  }, [draw])

  const changeDir = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current
    if (cur.x + nx === 0 && cur.y + ny === 0) return
    dirRef.current = { x: nx, y: ny }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!running) return
      if (e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault()
        changeDir(0, -1)
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        e.preventDefault()
        changeDir(0, 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        e.preventDefault()
        changeDir(-1, 0)
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        e.preventDefault()
        changeDir(1, 0)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [running, changeDir])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      const body = snakeRef.current
      const d = dirRef.current
      const head = {
        x: (body[0].x + d.x + GRID) % GRID,
        y: (body[0].y + d.y + GRID) % GRID,
      }
      if (body.some((s) => s.x === head.x && s.y === head.y)) {
        setRunning(false)
        setGameOver(true)
        return
      }
      const next = [head, ...body]
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore((s) => {
          const ns = s + 10
          setBest((b) => {
            const nb = Math.max(b, ns)
            try {
              localStorage.setItem('ayin-snake-best', String(nb))
            } catch {}
            return nb
          })
          return ns
        })
        foodRef.current = {
          x: Math.floor(Math.random() * GRID),
          y: Math.floor(Math.random() * GRID),
        }
      } else {
        next.pop()
      }
      snakeRef.current = next
      draw()
    }, 125)
    return () => window.clearInterval(timer)
  }, [running, draw])

  const startOrReset = () => {
    snakeRef.current = [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ]
    dirRef.current = { x: 1, y: 0 }
    foodRef.current = { x: 13, y: 9 }
    setScore(0)
    setGameOver(false)
    setRunning(true)
    draw()
  }

  return (
    <div className="mx-auto max-w-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            SCORE <strong className="text-accent">{score}</strong>
          </span>
          <span className="rounded-lg border border-zinc-200/80 px-2.5 py-1 dark:border-zinc-800">
            BEST <strong>{best}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => (running ? setRunning(false) : startOrReset())}
          className="rounded-lg bg-accent px-3 py-1 text-xs font-medium text-white hover:opacity-90"
        >
          {running ? '暂停' : gameOver ? '再来一局' : '开始游戏'}
        </button>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
        <canvas ref={canvasRef} className="block size-[288px] w-full" />
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/35 text-white backdrop-blur-[2px]">
            <span className="text-sm font-semibold">
              {gameOver ? `本局得分 ${score}` : '星光贪吃蛇'}
            </span>
            <span className="mt-1 text-[11px] opacity-80">
              方向键 / WASD 穿墙漫游
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-xs">
        <div />
        <button
          type="button"
          onClick={() => changeDir(0, -1)}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ↑
        </button>
        <div />
        <button
          type="button"
          onClick={() => changeDir(-1, 0)}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => changeDir(0, 1)}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => changeDir(1, 0)}
          className="rounded-lg border border-zinc-200/80 py-1.5 hover:border-accent hover:text-accent dark:border-zinc-800"
        >
          →
        </button>
      </div>
    </div>
  )
}

export const ArcadePlaygroundClient = () => {
  const [tab, setTab] = useState<'2048' | 'snake' | 'relax' | 'pixel' | 'typing'>(
    '2048',
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <IconGamepad className="size-3.5 text-accent" />
            <span>ARCADE · 极简摸鱼游戏厅</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            写完代码后的片刻放空
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            零广告轻量小游戏与解压玩具：2048、星光贪吃蛇、极简赛博木鱼与可弹奏 13 键八音盒，全部同步你的主题色。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-zinc-200/80 bg-white/80 p-1 text-xs dark:border-zinc-800 dark:bg-zinc-900/80">
          <button
            type="button"
            onClick={() => setTab('2048')}
            className={clsx(
              'rounded-lg px-3 py-1.5 font-medium transition',
              tab === '2048'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200',
            )}
          >
            2048 合成
          </button>
          <button
            type="button"
            onClick={() => setTab('snake')}
            className={clsx(
              'rounded-lg px-3 py-1.5 font-medium transition',
              tab === 'snake'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200',
            )}
          >
            星光贪吃蛇
          </button>
          <button
            type="button"
            onClick={() => setTab('relax')}
            className={clsx(
              'rounded-lg px-3 py-1.5 font-medium transition',
              tab === 'relax'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200',
            )}
          >
            木鱼 & 八音盒
          </button>
          <button
            type="button"
            onClick={() => setTab('pixel')}
            className={clsx(
              'rounded-lg px-3 py-1.5 font-medium transition',
              tab === 'pixel'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200',
            )}
          >
            像素画工坊
          </button>
          <button
            type="button"
            onClick={() => setTab('typing')}
            className={clsx(
              'rounded-lg px-3 py-1.5 font-medium transition',
              tab === 'typing'
                ? 'bg-accent text-white'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200',
            )}
          >
            禅意打字
          </button>
        </div>
      </header>

      <SpotlightCard className="p-6 sm:p-8">
        {tab === '2048' ? (
          <Game2048 />
        ) : tab === 'snake' ? (
          <ZenSnake />
        ) : tab === 'relax' ? (
          <RelaxToysPanel />
        ) : tab === 'pixel' ? (
          <PixelStudioPanel />
        ) : (
          <ZenTypingPanel />
        )}
      </SpotlightCard>

      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/footprints" className="transition hover:text-accent">
          ← 山海足迹
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
