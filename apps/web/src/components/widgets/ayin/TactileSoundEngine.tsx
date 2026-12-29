'use client'

import { useEffect, useRef } from 'react'

const STORAGE_KEY = 'ayin-tactile-sound-v1'

/**
 * Inspired by Josh W. Comeau's organic Button Sounds.
 * Synthesizes crisp, ultra-subtle, pitch-randomized tactile UI clicks via Web Audio API
 * (0 KB audio assets). Opt-in via navbar / Ctrl+J toggle (`ayin:sound-toggle`).
 */
export const TactileSoundEngine = () => {
  const ctxRef = useRef<AudioContext | null>(null)
  const enabledRef = useRef(false)

  useEffect(() => {
    try {
      enabledRef.current = localStorage.getItem(STORAGE_KEY) === 'true'
    } catch {}

    const getCtx = () => {
      if (!ctxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext
        ctxRef.current = new AudioCtx()
      }
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume().catch(() => {})
      }
      return ctxRef.current
    }

    const playTick = (kind: 'click' | 'toggle' = 'click') => {
      try {
        const ctx = getCtx()
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        // Slight organic pitch randomization so repeated clicks never sound robotic
        const jitter = 0.92 + Math.random() * 0.16
        const baseFreq = kind === 'toggle' ? 680 : 540
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(baseFreq * jitter, now)
        osc.frequency.exponentialRampToValueAtTime(
          (kind === 'toggle' ? 980 : 180) * jitter,
          now + (kind === 'toggle' ? 0.055 : 0.032),
        )

        gain.gain.setValueAtTime(kind === 'toggle' ? 0.055 : 0.04, now)
        gain.gain.exponentialRampToValueAtTime(
          0.0008,
          now + (kind === 'toggle' ? 0.065 : 0.038),
        )

        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now)
        osc.stop(now + (kind === 'toggle' ? 0.07 : 0.042))
      } catch {}
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!enabledRef.current) return
      const target = e.target as HTMLElement | null
      if (!target) return
      const interactive = target.closest(
        'button, a, [role="button"], [role="menuitem"], input[type="checkbox"]',
      )
      if (interactive) playTick('click')
    }

    const onToggle = () => {
      const next = !enabledRef.current
      enabledRef.current = next
      try {
        localStorage.setItem(STORAGE_KEY, String(next))
      } catch {}
      if (next) playTick('toggle')
      window.dispatchEvent(
        new CustomEvent('ayin:toast', {
          detail: next ? '触感微音效已开启' : '触感微音效已关闭',
        }),
      )
    }

    document.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('ayin:sound-toggle', onToggle)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('ayin:sound-toggle', onToggle)
    }
  }, [])

  return null
}
