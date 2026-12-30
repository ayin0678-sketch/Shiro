'use client'

import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

/**
 * Inspired by spring_blogs FloatingFooterPeekers.
 * Gently peeks our chibi cat-ear mascot over the top edge of the Footer when scrolled to the bottom.
 */
export const FooterPeekerWidget = () => {
  const anchorRef = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = anchorRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        setVisible(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={anchorRef}
      className="pointer-events-none absolute -top-[54px] right-8 z-10 hidden sm:block lg:right-20"
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="逛到底部啦，点我回到顶部"
        aria-label="页脚探头小彩蛋，点击回到顶部"
        className={clsx(
          'group pointer-events-auto relative flex flex-col items-center transition-all duration-700 ease-out focus:outline-none',
          visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-8 opacity-0',
        )}
      >
        <span className="mb-0.5 rounded-full border border-zinc-200/85 bg-white/92 px-2.5 py-0.5 text-[10px] font-medium text-zinc-600 opacity-0 shadow-sm backdrop-blur-md transition duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:border-zinc-700 dark:bg-zinc-900/92 dark:text-zinc-200">
          到底啦，点我回顶 ♪
        </span>
        <div className="h-[54px] w-[72px] overflow-hidden">
          <img
            src="/pet/hoshi-pet.png"
            alt=""
            loading="lazy"
            className="w-[72px] object-contain object-top transition-transform duration-300 group-hover:-translate-y-1.5"
          />
        </div>
      </button>
    </div>
  )
}
