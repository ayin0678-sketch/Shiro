'use client'

import clsx from 'clsx'
import type { FormEvent, MouseEvent } from 'react'
import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { AnniversaryCardsSection } from './AnniversaryCardsSection'
import { IconLock, IconMail } from './AyinIcons'

interface TimeLetter {
  id: string
  title: string
  recipient: string
  postmark: string
  createdAt: string
  unlockAt: string
  passcode?: string
  excerpt: string
  content: string
  accent: 'teal' | 'amber' | 'rose'
  custom?: boolean
}

const STORAGE_KEY = 'ayin-time-capsule-letters-v1'
const UNLOCKED_KEY = 'ayin-time-capsule-unlocked-v1'

const DEFAULT_LETTERS: TimeLetter[] = [
  {
    id: 'letter-welcome-2026',
    title: '致推开这扇数字花园之门的你',
    recipient: 'TO: 每一位路过的朋友',
    postmark: 'AYIN · 2026',
    createdAt: '2026-12-28',
    unlockAt: '2026-01-01T00:00:00+08:00',
    excerpt: '关于为什么在算法推送的时代，还要亲手搭一座安静的自留地。',
    content: `你好，陌生又熟悉的朋友：

当你点开这封信的时候，这座小窝正运行在一套完全零月租的云端架构之上——没有繁杂的弹窗，也没有喧嚣的算法推荐。

在这里，我把写过的代码、听过的歌单、收藏的二次元风景、以及生活里一闪而过的念头，慢慢整理成一间随时欢迎推门而入的房间。

如果你刚好疲惫了，不妨点开左下角的轻音乐，或者在 Ctrl+J 控制台切换成「暖纸手账」模式，安静地坐一会儿。

愿我们都能在喧闹的世界里，留住一方属于自己的余白。

—— ayin`,
    accent: 'teal',
  },
  {
    id: 'letter-future-2027',
    title: '写给 2027 的自己：热爱与自由的约定',
    recipient: 'TO: 2027 年的 ayin',
    postmark: 'FUTURE · 2027',
    createdAt: '2026-12-29',
    unlockAt: '2027-06-01T00:00:00+08:00',
    passcode: 'ayin2027',
    excerpt: '一封寄往 2027 年初夏的信，检验我们有没有把想做的事真正落地。',
    content: `2027 年的 ayin，展信佳：

写下这封信时，我们刚刚把旧服务器上的两万六千多张图片平安迁徙到了免费云端，还一点一点把这座博客打磨成了喜欢的样子。

希望拆开这封信的那天，你依然保持着折腾新事物的好奇心：
1. 博客里已经沉淀了不少认真写下的文章和生活手记；
2. 依然有时间听喜欢的音乐、看治愈的番剧、去想去的地方走走；
3. 面对复杂的问题，依然从容且笃定。

如果做到了，记得给自己泡一杯好喝的，顺便在这里封存下一封寄往更远未来的信。

—— 2026 年底的你`,
    accent: 'amber',
  },
  {
    id: 'letter-future-2030',
    title: '致 2030：愿这座小窝依然亮着灯',
    recipient: 'TO: 2030 年的我们',
    postmark: 'CAPSULE · 2030',
    createdAt: '2026-12-29',
    unlockAt: '2030-01-01T00:00:00+08:00',
    passcode: 'ayin2030',
    excerpt: '跨越数年的时间胶囊，封存此刻的数字坐标与初心。',
    content: `致 2030 年的你：

互联网上的链接总在不断失效，很多曾经热闹的社区也慢慢安静了下来。但只要域名还在续费、代码还在仓库里跳动，这间小小的生活档案馆就会一直替你记住此刻的微光。

2026 年冬天的风、深夜写代码时循环的旋律、刚配置成功全绿上线时的那一点开心——全都完整地封存在这里了。

祝 2030 年的你，平安、自由、依然滚烫。

—— ayin`,
    accent: 'rose',
  },
]

function formatCountdown(targetIso: string, nowMs: number) {
  const diff = new Date(targetIso).getTime() - nowMs
  if (Number.isNaN(diff) || diff <= 0) return null
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  return `${days}天 ${String(hours).padStart(2, '0')}时 ${String(mins).padStart(2, '0')}分 ${String(secs).padStart(2, '0')}秒`
}

const SEAL_STYLES: Record<TimeLetter['accent'], string> = {
  teal: 'bg-gradient-to-br from-teal-400 to-teal-600 shadow-teal-500/30',
  amber: 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30',
  rose: 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-rose-500/30',
}

interface EnvelopeCardProps {
  letter: TimeLetter
  nowMs: number | null
  unlocked: boolean
  onOpen: (letter: TimeLetter) => void
}

const EnvelopeCard = ({
  letter,
  nowMs,
  unlocked,
  onOpen,
}: EnvelopeCardProps) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const countdown = nowMs ? formatCountdown(letter.unlockAt, nowMs) : null
  const isLocked = Boolean(countdown) && !unlocked

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -y * 8, ry: x * 10 })
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(letter)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="ayin-bento-card group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/85 bg-white/88 p-6 text-left shadow-[0_6px_28px_rgba(15,23,42,0.05)] backdrop-blur-md transition-transform duration-200 ease-out hover:border-accent/60 dark:border-zinc-800 dark:bg-zinc-900/80"
    >
      {/* Top envelope flap geometric accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-accent/45 to-transparent opacity-65"
        aria-hidden="true"
      />

      {/* Postmark & Status */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-400 uppercase">
            {letter.recipient}
          </span>
          <h3 className="mt-1.5 text-base font-semibold text-zinc-900 transition group-hover:text-accent dark:text-zinc-100">
            {letter.title}
          </h3>
        </div>
        <span className="shrink-0 rounded-full border border-dashed border-zinc-300 px-2.5 py-1 font-mono text-[9px] tracking-widest text-zinc-400 dark:border-zinc-700">
          {letter.postmark}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        {letter.excerpt}
      </p>

      {/* Bottom Wax Seal & Countdown */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-dashed border-zinc-200/80 pt-4 dark:border-zinc-800">
        <div className="min-w-0">
          {isLocked ? (
            <>
              <div className="text-[10px] text-zinc-400">距离自动解封</div>
              <div className="mt-0.5 font-mono text-xs font-medium text-accent tabular-nums">
                {countdown}
              </div>
            </>
          ) : (
            <>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                ● 火漆已解封 · 可阅读
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                封存于 {letter.createdAt}
              </div>
            </>
          )}
        </div>

        <span
          className={clsx(
            'flex size-11 shrink-0 items-center justify-center rounded-full font-serif text-[10px] font-bold tracking-wider text-white shadow-lg transition-transform duration-300 group-hover:scale-110',
            SEAL_STYLES[letter.accent],
          )}
        >
          {isLocked ? '封' : '启'}
        </span>
      </div>
    </button>
  )
}

export const LetterArchiveClient = () => {
  const [letters, setLetters] = useState<TimeLetter[]>(DEFAULT_LETTERS)
  const [unlockedIds, setUnlockedIds] = useState<string[]>([])
  const [nowMs, setNowMs] = useState<number | null>(null)
  const [activeLetter, setActiveLetter] = useState<TimeLetter | null>(null)
  const [passInput, setPassInput] = useState('')
  const [passError, setPassError] = useState('')

  const [composeOpen, setComposeOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newUnlockDate, setNewUnlockDate] = useState('2027-01-01')
  const [newPasscode, setNewPasscode] = useState('')
  const [newContent, setNewContent] = useState('')

  useEffect(() => {
    setNowMs(Date.now())
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLetters([...DEFAULT_LETTERS, ...parsed])
        }
      }
      const savedUnlocked = localStorage.getItem(UNLOCKED_KEY)
      if (savedUnlocked) {
        const parsed = JSON.parse(savedUnlocked)
        if (Array.isArray(parsed)) setUnlockedIds(parsed)
      }
    } catch {}
    return () => window.clearInterval(timer)
  }, [])

  const handleCreateLetter = (e: FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newContent.trim()) return
    const today = new Date().toISOString().slice(0, 10)
    const created: TimeLetter = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      recipient: 'TO: 未来的自己',
      postmark: `CAPSULE · ${newUnlockDate.slice(0, 4)}`,
      createdAt: today,
      unlockAt: `${newUnlockDate}T00:00:00+08:00`,
      passcode: newPasscode.trim() || undefined,
      excerpt: newContent.trim().slice(0, 46),
      content: newContent.trim(),
      accent: 'teal',
      custom: true,
    }
    const nextCustom = [...letters.filter((l) => l.custom), created]
    setLetters([...DEFAULT_LETTERS, ...nextCustom])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewTitle('')
    setNewPasscode('')
    setNewContent('')
    setComposeOpen(false)
  }

  const handleUnlockByPasscode = (e: FormEvent) => {
    e.preventDefault()
    if (!activeLetter) return
    if (
      activeLetter.passcode &&
      passInput.trim() === activeLetter.passcode.trim()
    ) {
      const next = [...unlockedIds, activeLetter.id]
      setUnlockedIds(next)
      setPassInput('')
      setPassError('')
      try {
        localStorage.setItem(UNLOCKED_KEY, JSON.stringify(next))
      } catch {}
    } else {
      setPassError('密语不匹配，请等待解封日期或核对密语')
    }
  }

  const activeLocked =
    activeLetter &&
    nowMs !== null &&
    Boolean(formatCountdown(activeLetter.unlockAt, nowMs)) &&
    !unlockedIds.includes(activeLetter.id)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>TIME CAPSULE · 岁月信箱</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            寄给未来自己的时间信件
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            封存此刻的心情、约定与期许。未到日期的信件由火漆封印倒计时，也可随时亲手封存一封新的时间胶囊。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposeOpen((v) => !v)}
          className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
        >
          {composeOpen ? '收起写信面板' : '+ 封存一封新信'}
        </button>
      </header>

      {/* Compose Form */}
      {composeOpen && (
        <form
          onSubmit={handleCreateLetter}
          className="ayin-bento-card mb-8 rounded-2xl border border-accent/40 bg-white/90 p-5 shadow-lg dark:bg-zinc-900/90"
        >
          <h2 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            <IconMail className="size-4 text-accent" />
            <span>写一封寄往未来的信（保存在本地浏览器）</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="信件标题（如：给明年夏天的自己）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-accent sm:col-span-1 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="date"
              required
              value={newUnlockDate}
              onChange={(e) => setNewUnlockDate(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="text"
              value={newPasscode}
              onChange={(e) => setNewPasscode(e.target.value)}
              placeholder="提前拆封密语（可选）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
          <textarea
            rows={5}
            required
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="写下想对未来自己说的话..."
            className="mt-3 w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-zinc-800 outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposeOpen(false)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-1.5 text-xs font-medium text-white hover:opacity-90"
            >
              火漆封存
            </button>
          </div>
        </form>
      )}

      {/* 3D Envelopes Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {letters.map((letter) => (
          <EnvelopeCard
            key={letter.id}
            letter={letter}
            nowMs={nowMs}
            unlocked={unlockedIds.includes(letter.id)}
            onOpen={(item) => {
              setActiveLetter(item)
              setPassInput('')
              setPassError('')
            }}
          />
        ))}
      </div>

      {/* Letter Reading / Passcode Modal */}
      {activeLetter && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          onClick={() => setActiveLetter(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-[#fffdf9] p-7 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between gap-4 border-b border-dashed border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                  {activeLetter.postmark} · {activeLetter.recipient}
                </span>
                <h2 className="mt-1 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  {activeLetter.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveLetter(null)}
                aria-label="关闭信件"
                className="text-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                ×
              </button>
            </div>

            {activeLocked ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <IconLock className="size-6" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                  这封信仍处于时间胶囊封印期
                </h3>
                <p className="mt-1 font-mono text-xs text-accent tabular-nums">
                  距离解封还有：
                  {nowMs ? formatCountdown(activeLetter.unlockAt, nowMs) : ''}
                </p>

                {activeLetter.passcode && (
                  <form
                    onSubmit={handleUnlockByPasscode}
                    className="mx-auto mt-6 flex max-w-xs flex-col gap-2"
                  >
                    <input
                      type="password"
                      value={passInput}
                      onChange={(e) => setPassInput(e.target.value)}
                      placeholder="输入密语提前拆封（提示：ayin + 年份）"
                      className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-center text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    {passError && (
                      <span className="text-[11px] text-rose-500">
                        {passError}
                      </span>
                    )}
                    <button
                      type="submit"
                      className="rounded-xl bg-accent py-2 text-xs font-medium text-white hover:opacity-90"
                    >
                      验证密语拆封
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="mt-5 whitespace-pre-wrap font-serif text-sm leading-8 text-zinc-700 dark:text-zinc-300">
                {activeLetter.content}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Milestone Anniversaries & Countdowns */}
      <AnniversaryCardsSection />

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页
        </Link>
        <Link href="/achievements" className="transition hover:text-accent">
          前往成就徽章馆 →
        </Link>
      </div>
    </div>
  )
}
