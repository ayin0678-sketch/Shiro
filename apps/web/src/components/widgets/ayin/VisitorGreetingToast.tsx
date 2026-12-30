'use client'

import { useEffect, useState } from 'react'

import { IconSparkles } from './AyinIcons'

const VISIT_KEY = 'ayin-visit-count-v1'
const SESSION_KEY = 'ayin-session-greeted-v1'

function timeGreeting(hour: number) {
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早安'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

/**
 * Inspired by AnZhiYu / Heo / Solitude's warm returning-visitor greeting.
 * Appears gently once per browser session for 3.6 seconds, zero modal intrusion.
 */
export const VisitorGreetingToast = () => {
  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return
      sessionStorage.setItem(SESSION_KEY, '1')
      const prev = Number(localStorage.getItem(VISIT_KEY) || 0)
      const count = Number.isFinite(prev) && prev >= 0 ? prev + 1 : 1
      localStorage.setItem(VISIT_KEY, String(count))

      const greet = timeGreeting(new Date().getHours())
      const text =
        count === 1
          ? `${greet}，欢迎初次推开 ayin 的数字花园`
          : `${greet}，欢迎第 ${count} 次回到 ayin 的数字花园`

      const showTimer = window.setTimeout(() => setMessage(text), 950)
      const hideTimer = window.setTimeout(() => setMessage(''), 4800)
      return () => {
        window.clearTimeout(showTimer)
        window.clearTimeout(hideTimer)
      }
    } catch {}
  }, [])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-20 left-1/2 z-[60] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-zinc-200/85 bg-white/88 px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-lg backdrop-blur-xl transition-opacity duration-500 dark:border-zinc-700/85 dark:bg-zinc-900/88 dark:text-zinc-200"
    >
      <IconSparkles className="size-3.5 text-accent" />
      <span>{message}</span>
    </div>
  )
}
