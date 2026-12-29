'use client'

import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'

type ChannelId = 'rain' | 'wind' | 'brown' | 'hearth'

interface ChannelMeta {
  id: ChannelId
  icon: string
  label: string
}

const CHANNELS: ChannelMeta[] = [
  { id: 'rain', icon: '🌧️', label: '窗外细雨' },
  { id: 'wind', icon: '🌊', label: '深夜海风' },
  { id: 'brown', icon: '☕', label: '暖棕专注' },
  { id: 'hearth', icon: '🔥', label: '壁炉微声' },
]

interface SoundEngine {
  ctx: AudioContext
  gains: Record<ChannelId, GainNode>
  cleanup: () => void
}

function createNoiseBuffer(ctx: AudioContext, seconds = 4, brown = false) {
  const length = ctx.sampleRate * seconds
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    if (brown) {
      data[i] = (lastOut + 0.02 * white) / 1.02
      lastOut = data[i]
      data[i] *= 3.2
    } else {
      data[i] = white * 0.55
    }
  }
  return buffer
}

function buildEngine(): SoundEngine {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext
  const ctx = new AudioCtx()

  const whiteBuf = createNoiseBuffer(ctx, 4, false)
  const brownBuf = createNoiseBuffer(ctx, 4, true)
  const sources: AudioNode[] = []

  // 1) Rain: gentle high-shelf attenuated pink-ish rain
  const rainSrc = ctx.createBufferSource()
  rainSrc.buffer = whiteBuf
  rainSrc.loop = true
  const rainFilter = ctx.createBiquadFilter()
  rainFilter.type = 'bandpass'
  rainFilter.frequency.value = 1100
  rainFilter.Q.value = 0.55
  const rainGain = ctx.createGain()
  rainGain.gain.value = 0
  rainSrc.connect(rainFilter).connect(rainGain).connect(ctx.destination)
  rainSrc.start()
  sources.push(rainSrc)

  // 2) Ocean Wind: slow LFO swept low-bandpass noise
  const windSrc = ctx.createBufferSource()
  windSrc.buffer = brownBuf
  windSrc.loop = true
  const windFilter = ctx.createBiquadFilter()
  windFilter.type = 'bandpass'
  windFilter.frequency.value = 420
  windFilter.Q.value = 1.4
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.14
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 210
  lfo.connect(lfoGain).connect(windFilter.frequency)
  const windGain = ctx.createGain()
  windGain.gain.value = 0
  windSrc.connect(windFilter).connect(windGain).connect(ctx.destination)
  windSrc.start()
  lfo.start()
  sources.push(windSrc, lfo)

  // 3) Warm Brown Focus Noise
  const brownSrc = ctx.createBufferSource()
  brownSrc.buffer = brownBuf
  brownSrc.loop = true
  const brownFilter = ctx.createBiquadFilter()
  brownFilter.type = 'lowpass'
  brownFilter.frequency.value = 260
  const brownGain = ctx.createGain()
  brownGain.gain.value = 0
  brownSrc.connect(brownFilter).connect(brownGain).connect(ctx.destination)
  brownSrc.start()
  sources.push(brownSrc)

  // 4) Hearth warm low rumble + subtle gentle modulation
  const hearthSrc = ctx.createBufferSource()
  hearthSrc.buffer = brownBuf
  hearthSrc.loop = true
  const hearthFilter = ctx.createBiquadFilter()
  hearthFilter.type = 'lowpass'
  hearthFilter.frequency.value = 140
  const hearthLfo = ctx.createOscillator()
  hearthLfo.frequency.value = 0.7
  const hearthLfoGain = ctx.createGain()
  hearthLfoGain.gain.value = 35
  hearthLfo.connect(hearthLfoGain).connect(hearthFilter.frequency)
  const hearthGain = ctx.createGain()
  hearthGain.gain.value = 0
  hearthSrc.connect(hearthFilter).connect(hearthGain).connect(ctx.destination)
  hearthSrc.start()
  hearthLfo.start()
  sources.push(hearthSrc, hearthLfo)

  return {
    ctx,
    gains: {
      rain: rainGain,
      wind: windGain,
      brown: brownGain,
      hearth: hearthGain,
    },
    cleanup: () => {
      for (const node of sources) {
        try {
          if ('stop' in node && typeof node.stop === 'function') {
            ;(node as AudioScheduledSourceNode).stop()
          }
        } catch {}
      }
      void ctx.close().catch(() => {})
    },
  }
}

export const AmbientSoundWidget = () => {
  const [visible, setVisible] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [volumes, setVolumes] = useState<Record<ChannelId, number>>({
    rain: 0.45,
    wind: 0.2,
    brown: 0.3,
    hearth: 0,
  })
  const engineRef = useRef<SoundEngine | null>(null)

  useEffect(() => {
    const onToggle = () => setVisible((v) => !v)
    window.addEventListener('ayin:ambient-toggle', onToggle)
    return () => {
      window.removeEventListener('ayin:ambient-toggle', onToggle)
      engineRef.current?.cleanup()
      engineRef.current = null
    }
  }, [])

  const syncGains = (
    nextPlaying: boolean,
    nextVolumes: Record<ChannelId, number>,
  ) => {
    const engine = engineRef.current
    if (!engine) return
    const now = engine.ctx.currentTime
    const scale: Record<ChannelId, number> = {
      rain: 0.22,
      wind: 0.26,
      brown: 0.28,
      hearth: 0.34,
    }
    for (const ch of CHANNELS) {
      const target = nextPlaying ? nextVolumes[ch.id] * scale[ch.id] : 0
      engine.gains[ch.id].gain.setTargetAtTime(target, now, 0.08)
    }
  }

  const ensureEngineAndPlay = async (
    nextPlaying: boolean,
    nextVolumes: Record<ChannelId, number>,
  ) => {
    if (nextPlaying && !engineRef.current) {
      engineRef.current = buildEngine()
    }
    if (engineRef.current && engineRef.current.ctx.state === 'suspended') {
      await engineRef.current.ctx.resume().catch(() => {})
    }
    syncGains(nextPlaying, nextVolumes)
  }

  const togglePlay = () => {
    const next = !playing
    setPlaying(next)
    void ensureEngineAndPlay(next, volumes)
  }

  const updateVolume = (id: ChannelId, val: number) => {
    const next = { ...volumes, [id]: val }
    setVolumes(next)
    if (!playing && val > 0) {
      setPlaying(true)
      void ensureEngineAndPlay(true, next)
    } else {
      syncGains(playing, next)
    }
  }

  const applyPreset = (preset: Record<ChannelId, number>) => {
    setVolumes(preset)
    setPlaying(true)
    void ensureEngineAndPlay(true, preset)
  }

  if (!visible) return null

  return (
    <div
      className="fixed top-20 left-4 z-40 w-[264px] rounded-2xl border border-zinc-200/85 bg-white/92 p-4 shadow-xl backdrop-blur-xl select-none dark:border-zinc-700/85 dark:bg-zinc-900/92"
      role="region"
      aria-label="环境白噪音混音台"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span
            className={clsx(
              'size-2 rounded-full',
              playing ? 'animate-pulse bg-accent' : 'bg-zinc-300 dark:bg-zinc-600',
            )}
          />
          <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-100">
            环境白噪音混音台
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="隐藏白噪音面板"
          className="text-sm text-zinc-400 hover:text-zinc-600"
        >
          ×
        </button>
      </div>

      {/* Quick Presets */}
      <div className="mb-3 flex gap-1.5">
        <button
          type="button"
          onClick={() =>
            applyPreset({ rain: 0.6, wind: 0.15, brown: 0.25, hearth: 0 })
          }
          className="flex-1 rounded-lg border border-zinc-200/80 py-1 text-[10px] text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
        >
          🌧️ 雨夜写代码
        </button>
        <button
          type="button"
          onClick={() =>
            applyPreset({ rain: 0.2, wind: 0, brown: 0.2, hearth: 0.65 })
          }
          className="flex-1 rounded-lg border border-zinc-200/80 py-1 text-[10px] text-zinc-600 transition hover:border-accent/60 hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
        >
          🔥 壁炉慢读
        </button>
      </div>

      {/* 4 Channels */}
      <div className="space-y-2.5">
        {CHANNELS.map((ch) => (
          <div key={ch.id} className="flex items-center gap-2 text-[11px]">
            <span className="w-16 shrink-0 text-zinc-600 dark:text-zinc-300">
              {ch.icon} {ch.label}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volumes[ch.id] * 100)}
              onChange={(e) => updateVolume(ch.id, Number(e.target.value) / 100)}
              aria-label={ch.label}
              className="h-1 flex-1 cursor-pointer accent-accent"
            />
            <span className="w-7 text-right font-mono text-[10px] text-zinc-400 tabular-nums">
              {Math.round(volumes[ch.id] * 100)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={togglePlay}
          className={clsx(
            'flex-1 rounded-xl py-1.5 text-xs font-medium transition',
            playing
              ? 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200'
              : 'bg-accent text-white hover:opacity-90',
          )}
        >
          {playing ? '暂停声景' : '开启伴读声景'}
        </button>
      </div>
    </div>
  )
}
