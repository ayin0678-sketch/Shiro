'use client'

import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { IconSparkles } from './AyinIcons'

interface BulletItem {
  id: string
  text: string
  lane: number
  duration: number
  delay: number
  accent?: boolean
}

const DANMAKU_KEY = 'ayin-danmaku-messages-v1'

const SEED_BULLETS = [
  '欢迎光临 ayin 的数字花园 ✧',
  '这个暖纸手账风配雨声白噪音太舒服了',
  '猫耳桌宠今天也在认真巡逻喵 ♪',
  '零元云端全栈架构太强了！',
  '祝你每天代码零报错、心情晴朗 ♡',
  '实体翻页画册和立体书架好有质感',
]

export const DanmakuBar = ({ seedMessages }: { seedMessages?: string[] }) => {
  const [enabled, setEnabled] = useState(true)
  const [input, setInput] = useState('')
  const [items, setItems] = useState<BulletItem[]>([])

  useEffect(() => {
    const merged = [...SEED_BULLETS, ...(seedMessages || []).slice(0, 4)]
    try {
      const saved = JSON.parse(localStorage.getItem(DANMAKU_KEY) || '[]')
      if (Array.isArray(saved)) merged.unshift(...saved.slice(0, 8))
    } catch {}

    setItems(
      merged.slice(0, 12).map((text, idx) => ({
        id: `dm-${idx}`,
        text,
        lane: idx % 3,
        duration: 14 + (idx % 4) * 3,
        delay: -(idx * 2.1),
        accent: idx === 0 || idx % 4 === 0,
      })),
    )
  }, [seedMessages])

  const sendBullet = (e: FormEvent) => {
    e.preventDefault()
    const clean = input.trim()
    if (!clean) return
    const fresh: BulletItem = {
      id: `dm-${Date.now()}`,
      text: clean,
      lane: Math.floor(Math.random() * 3),
      duration: 13,
      delay: 0,
      accent: true,
    }
    setItems((prev) => [fresh, ...prev.slice(0, 13)])
    try {
      const saved = JSON.parse(localStorage.getItem(DANMAKU_KEY) || '[]')
      const next = [clean, ...(Array.isArray(saved) ? saved : [])].slice(0, 12)
      localStorage.setItem(DANMAKU_KEY, JSON.stringify(next))
    } catch {}
    setInput('')
    setEnabled(true)
  }

  return (
    <div className="mb-6 overflow-hidden rounded-2xl border border-zinc-200/85 bg-white/75 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/75">
      {/* Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-2 dark:border-zinc-800/90">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
          <IconSparkles className="size-3.5 text-accent" />
          <span>轻语弹幕轨</span>
        </div>

        <form onSubmit={sendBullet} className="flex flex-1 items-center justify-end gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={42}
            placeholder="发一条轻弹幕飘过..."
            className="w-full max-w-[230px] rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-accent px-3 py-1 text-[11px] font-medium text-white hover:opacity-90"
          >
            发射
          </button>
          <button
            type="button"
            onClick={() => setEnabled((v) => !v)}
            className="shrink-0 rounded-full border border-zinc-200 px-2.5 py-1 text-[10.5px] text-zinc-500 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-400"
          >
            {enabled ? '关闭弹幕' : '开启弹幕'}
          </button>
        </form>
      </div>

      {/* 3-Lane Gliding Bullet Track */}
      {enabled && (
        <div
          aria-hidden="true"
          className="relative h-[92px] w-full overflow-hidden select-none"
        >
          {items.map((item) => (
            <span
              key={item.id}
              style={{
                top: `${10 + item.lane * 28}px`,
                animation: `ayin-danmaku-fly ${item.duration}s linear ${item.delay}s infinite`,
              }}
              className={
                item.accent
                  ? 'absolute left-full inline-flex items-center whitespace-nowrap rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[11px] font-medium text-accent shadow-xs backdrop-blur-sm'
                  : 'absolute left-full inline-flex items-center whitespace-nowrap rounded-full border border-zinc-200/80 bg-white/85 px-3 py-0.5 text-[11px] text-zinc-600 shadow-xs backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-300'
              }
            >
              {item.text}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
