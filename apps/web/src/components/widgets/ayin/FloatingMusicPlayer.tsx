'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { IconDisc } from './AyinIcons'

export interface MusicTrack {
  id: string
  title: string
  artist: string
  url: string
  cover: string
  lrc?: string
  isLive?: boolean
}

type PlayMode = 'list' | 'single' | 'shuffle'
type MetingServer = 'netease' | 'tencent' | 'kugou' | 'kuwo'

interface SourcePreset {
  id: string
  label: string
  kind: 'meting' | 'radio' | 'local'
  server?: MetingServer
  playlistId?: string
}

const METING_MIRRORS = [
  'https://api.injahow.cn/meting/',
  'https://api.qijieya.cn/meting/',
]

const SOURCE_PRESETS: SourcePreset[] = [
  {
    id: 'netease-acg',
    label: '网易云·ACG',
    kind: 'meting',
    server: 'netease',
    playlistId: '71385702',
  },
  {
    id: 'netease-hot',
    label: '网易云·热歌',
    kind: 'meting',
    server: 'netease',
    playlistId: '3778678',
  },
  {
    id: 'netease-pure',
    label: '网易云·轻音乐',
    kind: 'meting',
    server: 'netease',
    playlistId: '26467411',
  },
  {
    id: 'qq-pop',
    label: 'QQ音乐·流行',
    kind: 'meting',
    server: 'tencent',
    playlistId: '7713574197',
  },
  {
    id: 'global-radio',
    label: '24h 国际电台',
    kind: 'radio',
  },
  {
    id: 'local-lofi',
    label: '本地轻音乐',
    kind: 'local',
  },
]

const LOCAL_TRACKS: MusicTrack[] = [
  {
    id: 'starlight-lake',
    title: '星光湖畔',
    artist: 'ayin Lo-Fi',
    url: '/audio/starlight-lake.mp3',
    cover: '/wallpapers/thumb-1.jpg',
  },
  {
    id: 'sakura-breeze',
    title: '樱风晴日',
    artist: 'ayin Music Box',
    url: '/audio/sakura-breeze.mp3',
    cover: '/wallpapers/thumb-2.jpg',
  },
  {
    id: 'midnight-observatory',
    title: '午夜天文台',
    artist: 'ayin Ambient',
    url: '/audio/midnight-observatory.mp3',
    cover: '/wallpapers/thumb-3.jpg',
  },
]

const RADIO_TRACKS: MusicTrack[] = [
  {
    id: 'somafm-groovesalad',
    title: 'Groove Salad (Chill & Ambient)',
    artist: 'SomaFM 24h Live',
    url: 'https://ice2.somafm.com/groovesalad-128-mp3',
    cover: '/wallpapers/thumb-1.jpg',
    isLive: true,
  },
  {
    id: 'somafm-lush',
    title: 'Lush (Dreamy Vocals)',
    artist: 'SomaFM 24h Live',
    url: 'https://ice2.somafm.com/lush-128-mp3',
    cover: '/wallpapers/thumb-2.jpg',
    isLive: true,
  },
  {
    id: 'somafm-spacestation',
    title: 'Space Station (Mid-Tempo Space)',
    artist: 'SomaFM 24h Live',
    url: 'https://ice2.somafm.com/spacestation-128-mp3',
    cover: '/wallpapers/thumb-3.jpg',
    isLive: true,
  },
  {
    id: 'somafm-dronezone',
    title: 'Drone Zone (Deep Focus)',
    artist: 'SomaFM 24h Live',
    url: 'https://ice2.somafm.com/dronezone-128-mp3',
    cover: '/wallpapers/thumb-4.jpg',
    isLive: true,
  },
]

const CUSTOM_TRACKS_KEY = 'ayin-music-custom-tracks-v2'
const FAVORITES_KEY = 'ayin-music-favorites'
const VOLUME_KEY = 'ayin-music-volume'
const SOURCE_KEY = 'ayin-music-active-source-v2'

interface LyricLine {
  time: number
  text: string
}

function parseLrc(raw: string): LyricLine[] {
  const lines: LyricLine[] = []
  const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g
  for (const row of raw.split(/\r?\n/)) {
    const matches = [...row.matchAll(regex)]
    if (matches.length === 0) continue
    const text = row.replace(regex, '').trim()
    if (!text) continue
    for (const m of matches) {
      const min = Number(m[1])
      const sec = Number(m[2])
      const ms = m[3] ? Number(m[3].padEnd(3, '0')) : 0
      lines.push({ time: min * 60 + sec + ms / 1000, text })
    }
  }
  return lines.sort((a, b) => a.time - b.time)
}

function extractPlaylistId(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (idParam) return idParam[1]
  const qqPath = trimmed.match(/playlist\/(\d+)/)
  if (qqPath) return qqPath[1]
  const digits = trimmed.match(/(\d{5,})/)
  if (digits) return digits[1]
  return trimmed
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

async function fetchMetingPlaylist(
  server: MetingServer,
  playlistId: string,
): Promise<MusicTrack[]> {
  let lastError: unknown = null
  for (const base of METING_MIRRORS) {
    try {
      const url = `${base}?server=${encodeURIComponent(server)}&type=playlist&id=${encodeURIComponent(playlistId)}`
      const res = await fetch(url)
      if (!res.ok) continue
      const data = await res.json()
      if (!Array.isArray(data) || data.length === 0) continue
      return data
        .filter((item) => item && item.url && item.name)
        .slice(0, 120)
        .map((item, idx) => ({
          id: `${server}-${playlistId}-${idx}-${item.name}`,
          title: String(item.name),
          artist: String(item.artist || '未知歌手'),
          url: String(item.url),
          cover: String(item.pic || '/wallpapers/thumb-1.jpg'),
          lrc: item.lrc ? String(item.lrc) : undefined,
        }))
    } catch (err) {
      lastError = err
    }
  }
  throw lastError || new Error('歌单加载失败')
}

export const FloatingMusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const errorSkipCountRef = useRef(0)

  const [activeSourceId, setActiveSourceId] = useState('netease-acg')
  const [tracks, setTracks] = useState<MusicTrack[]>(LOCAL_TRACKS)
  const [customTracks, setCustomTracks] = useState<MusicTrack[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [loadingSource, setLoadingSource] = useState(false)
  const [playMode, setPlayMode] = useState<PlayMode>('list')
  const [volume, setVolume] = useState(0.45)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  // Lyrics & Fullscreen Vinyl Studio state
  const [lyrics, setLyrics] = useState<LyricLine[]>([])
  const [showLyrics, setShowLyrics] = useState(true)
  const [desktopLyrics, setDesktopLyrics] = useState(false)
  const [vinylOpen, setVinylOpen] = useState(false)
  const activeLyricRef = useRef<HTMLButtonElement | null>(null)
  const spectrumCanvasRef = useRef<HTMLCanvasElement | null>(null)

  // Import panel state
  const [importMode, setImportMode] = useState<'none' | 'playlist' | 'url'>(
    'none',
  )
  const [importServer, setImportServer] = useState<MetingServer>('netease')
  const [importIdInput, setImportIdInput] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newArtist, setNewArtist] = useState('')
  const [newUrl, setNewUrl] = useState('')

  const allTracks = useMemo(
    () => (customTracks.length > 0 ? [...tracks, ...customTracks] : tracks),
    [tracks, customTracks],
  )
  const currentTrack = allTracks[currentIndex] || allTracks[0]

  const filteredTracks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return allTracks.map((track, idx) => ({ track, idx }))
    return allTracks
      .map((track, idx) => ({ track, idx }))
      .filter(
        ({ track }) =>
          track.title.toLowerCase().includes(q) ||
          track.artist.toLowerCase().includes(q),
      )
  }, [allTracks, searchTerm])

  const activeLyricIndex = useMemo(() => {
    if (!lyrics.length) return -1
    let idx = -1
    for (let i = 0; i < lyrics.length; i += 1) {
      if (lyrics[i].time <= currentTime + 0.25) idx = i
      else break
    }
    return idx
  }, [lyrics, currentTime])

  const currentLyricLine =
    activeLyricIndex >= 0 ? lyrics[activeLyricIndex]?.text || '' : ''

  useEffect(() => {
    if (!vinylOpen || activeLyricIndex < 0) return
    activeLyricRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [vinylOpen, activeLyricIndex])

  // Zero-idle-CPU 36-Bar Glowing Audio Spectrum Visualizer inside Vinyl Studio
  useEffect(() => {
    if (!vinylOpen) return
    const canvas = spectrumCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const bars = 36
    const heights = new Float32Array(bars).fill(0.14)
    let rafId = 0

    const draw = (ts: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 640
      const h = canvas.clientHeight || 44
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const accent =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--color-accent')
          .trim() || '#33a6b8'

      const t = ts * 0.0032
      const gap = 4
      const barW = Math.max(3, (w - gap * (bars - 1)) / bars)

      for (let i = 0; i < bars; i += 1) {
        const norm = i / (bars - 1)
        const envelope = Math.sin(norm * Math.PI)
        const target = isPlaying
          ? Math.max(
              0.12,
              Math.min(
                0.96,
                (0.26 +
                  0.34 * Math.abs(Math.sin(t * 1.4 + i * 0.42)) +
                  0.24 * Math.abs(Math.cos(t * 2.3 - i * 0.27)) +
                  0.18 * Math.abs(Math.sin(t * 0.9 + i * 0.85))) *
                  (0.45 + 0.55 * envelope),
              ),
            )
          : 0.1 + 0.06 * envelope
        heights[i] += (target - heights[i]) * 0.18
        const barH = Math.max(3, heights[i] * (h - 4))
        const x = i * (barW + gap)
        const y = h - barH

        ctx.fillStyle = accent
        ctx.globalAlpha = isPlaying ? 0.35 + heights[i] * 0.6 : 0.22
        ctx.beginPath()
        ctx.roundRect(x, y, barW, barH, Math.min(3, barW / 2))
        ctx.fill()
      }
      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(draw)
    }

    rafId = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(rafId)
  }, [vinylOpen, isPlaying])

  const loadPresetSource = async (
    presetId: string,
    customServer?: MetingServer,
    customPlaylistId?: string,
  ) => {
    setErrorMsg('')
    setActiveSourceId(presetId)
    setCurrentIndex(0)
    try {
      localStorage.setItem(
        SOURCE_KEY,
        JSON.stringify({ presetId, customServer, customPlaylistId }),
      )
    } catch {}

    if (presetId === 'local-lofi') {
      setTracks(LOCAL_TRACKS)
      return
    }
    if (presetId === 'global-radio') {
      setTracks(RADIO_TRACKS)
      return
    }

    const preset = SOURCE_PRESETS.find((p) => p.id === presetId)
    const server = customServer || preset?.server || 'netease'
    const playlistId = customPlaylistId || preset?.playlistId || '71385702'

    setLoadingSource(true)
    try {
      const list = await fetchMetingPlaylist(server, playlistId)
      setTracks(list)
    } catch {
      setErrorMsg('当前在线音源暂不可用，已切换本地轻音乐兜底')
      setTracks(LOCAL_TRACKS)
    } finally {
      setLoadingSource(false)
    }
  }

  useEffect(() => {
    try {
      const savedVol = Number(localStorage.getItem(VOLUME_KEY))
      if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) {
        setVolume(savedVol)
      }
      const savedFavs = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]')
      if (Array.isArray(savedFavs)) setFavorites(savedFavs)
      const savedCustom = JSON.parse(
        localStorage.getItem(CUSTOM_TRACKS_KEY) || '[]',
      )
      if (Array.isArray(savedCustom)) setCustomTracks(savedCustom)

      const savedSrc = JSON.parse(localStorage.getItem(SOURCE_KEY) || 'null')
      if (savedSrc?.presetId) {
        void loadPresetSource(
          savedSrc.presetId,
          savedSrc.customServer,
          savedSrc.customPlaylistId,
        )
        return
      }
    } catch {}
    void loadPresetSource('netease-acg')
  }, [])

  // Fetch synced LRC lyrics whenever currentTrack changes
  useEffect(() => {
    let active = true
    setLyrics([])
    if (!currentTrack?.lrc) return
    fetch(currentTrack.lrc)
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (!active || !text) return
        setLyrics(parseLrc(text))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [currentTrack?.id, currentTrack?.lrc])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  const actionsRef = useRef({ togglePlay: () => {}, playNext: () => {} })

  useEffect(() => {
    const onToggle = () => actionsRef.current.togglePlay()
    const onNext = () => actionsRef.current.playNext()
    const onVinylOpen = () => setVinylOpen((v) => !v)
    const onKeyDown = (e: KeyboardEvent) => {
      if (vinylOpen && e.key === 'Escape') {
        e.preventDefault()
        setVinylOpen(false)
        return
      }
      const target = e.target as HTMLElement | null
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (
        !isInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'v'
      ) {
        e.preventDefault()
        setVinylOpen((v) => !v)
      }
    }
    window.addEventListener('ayin:music-toggle', onToggle)
    window.addEventListener('ayin:music-next', onNext)
    window.addEventListener('ayin:vinyl-open', onVinylOpen)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ayin:music-toggle', onToggle)
      window.removeEventListener('ayin:music-next', onNext)
      window.removeEventListener('ayin:vinyl-open', onVinylOpen)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [vinylOpen])

  const playAt = async (index: number) => {
    const audio = audioRef.current
    if (!audio || allTracks.length === 0) return
    const wrapped = (index + allTracks.length) % allTracks.length
    const target = allTracks[wrapped]
    setCurrentIndex(wrapped)
    setErrorMsg('')
    const resolvedUrl = new URL(target.url, window.location.href).href
    if (audio.src !== resolvedUrl) {
      audio.src = target.url
      audio.load()
    }
    try {
      await audio.play()
      errorSkipCountRef.current = 0
      setIsPlaying(true)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setIsPlaying(false)
      if (errorSkipCountRef.current < 4 && allTracks.length > 1) {
        errorSkipCountRef.current += 1
        setErrorMsg(`「${target.title}」受版权/VIP限制，自动跳下一首...`)
        window.setTimeout(() => {
          void playAt(wrapped + 1)
        }, 550)
      } else {
        setErrorMsg('无法播放当前音频，请切歌或更换音源')
      }
    }
  }

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return
    if (audio.paused) {
      errorSkipCountRef.current = 0
      void playAt(currentIndex)
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }

  const playNext = (manual = false) => {
    if (allTracks.length === 0) return
    if (!manual && playMode === 'single') {
      const audio = audioRef.current
      if (audio) {
        audio.currentTime = 0
        void audio.play()
      }
      return
    }
    if (playMode === 'shuffle' && allTracks.length > 1) {
      let next = currentIndex
      while (next === currentIndex) {
        next = Math.floor(Math.random() * allTracks.length)
      }
      void playAt(next)
      return
    }
    void playAt(currentIndex + 1)
  }

  const playPrev = () => {
    errorSkipCountRef.current = 0
    void playAt(currentIndex - 1)
  }

  actionsRef.current = {
    togglePlay,
    playNext: () => {
      errorSkipCountRef.current = 0
      playNext(true)
    },
  }

  const handleSeek = (val: number) => {
    const audio = audioRef.current
    if (!audio || !duration || currentTrack?.isLive) return
    const t = (val / 1000) * duration
    audio.currentTime = t
    setCurrentTime(t)
  }

  const handleVolumeChange = (val: number) => {
    setVolume(val)
    try {
      localStorage.setItem(VOLUME_KEY, String(val))
    } catch {}
  }

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id]
    setFavorites(next)
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
    } catch {}
  }

  const cycleMode = () => {
    setPlayMode((m) =>
      m === 'list' ? 'single' : m === 'single' ? 'shuffle' : 'list',
    )
  }

  const handleImportPlaylist = async (e: FormEvent) => {
    e.preventDefault()
    const id = extractPlaylistId(importIdInput)
    if (!id) return
    await loadPresetSource(`custom-${importServer}-${id}`, importServer, id)
    setImportIdInput('')
    setImportMode('none')
  }

  const handleAddCustomTrack = (e: FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    const url = newUrl.trim()
    if (!title || !url) return
    const item: MusicTrack = {
      id: `custom-${Date.now()}`,
      title,
      artist: newArtist.trim() || '自定义直链',
      url,
      cover: '/wallpapers/thumb-4.jpg',
    }
    const nextCustom = [...customTracks, item]
    setCustomTracks(nextCustom)
    try {
      localStorage.setItem(CUSTOM_TRACKS_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewTitle('')
    setNewArtist('')
    setNewUrl('')
    setImportMode('none')
    setCurrentIndex(tracks.length + nextCustom.length - 1)
  }

  const seekValue =
    duration > 0 && !currentTrack?.isLive
      ? Math.round((currentTime / duration) * 1000)
      : 0

  return (
    <div
      className="fixed bottom-[4.85rem] left-3 z-40 select-none md:bottom-4 md:left-4"
      aria-label="全局多音源音乐播放器"
    >
      <audio
        ref={audioRef}
        src={currentTrack?.url}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => playNext(false)}
        onError={() => {
          if (!isPlaying) return
          setIsPlaying(false)
          if (errorSkipCountRef.current < 4 && allTracks.length > 1) {
            errorSkipCountRef.current += 1
            setErrorMsg('当前歌曲无法播放，自动跳过下一首...')
            window.setTimeout(() => void playAt(currentIndex + 1), 600)
          } else {
            setErrorMsg('无法播放当前音频，请切歌或更换音源')
          }
        }}
      />

      {/* Synced Floating Lyric Line when Playing */}
      {!collapsed && !drawerOpen && showLyrics && isPlaying && currentLyricLine && (
        <div className="mb-1.5 max-w-[270px] truncate rounded-full border border-zinc-200/80 bg-white/88 px-3 py-1 text-[11px] font-medium text-zinc-700 shadow-sm backdrop-blur-md dark:border-zinc-700/80 dark:bg-zinc-900/88 dark:text-zinc-200">
          ♪ {currentLyricLine}
        </div>
      )}

      {/* Expandable Multi-Source Playlist Drawer */}
      {!collapsed && drawerOpen && (
        <div className="mb-2.5 w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border border-zinc-200/85 bg-white/95 p-3.5 shadow-[0_16px_42px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-zinc-700/85 dark:bg-zinc-900/95">
          {/* Header */}
          <div className="mb-2 flex items-center justify-between border-b border-zinc-100 pb-2 dark:border-zinc-800">
            <div className="flex items-center gap-1.5">
              <strong className="text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                多音源音乐台
              </strong>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 tabular-nums dark:bg-zinc-800 dark:text-zinc-400">
                {loadingSource ? '加载中...' : `${allTracks.length} 首`}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  setVinylOpen(true)
                }}
                title="进入黑胶沉浸听歌室 (V)"
                className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 transition hover:bg-accent/15 hover:text-accent dark:bg-zinc-800 dark:text-zinc-300"
              >
                <IconDisc className="size-3" />
                <span>黑胶</span>
              </button>
              <button
                type="button"
                onClick={() => setShowLyrics((v) => !v)}
                className={clsx(
                  'rounded-md px-1.5 py-0.5 text-[10px] transition',
                  showLyrics
                    ? 'bg-accent/15 text-accent'
                    : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800',
                )}
              >
                词
              </button>
              <button
                type="button"
                onClick={cycleMode}
                className="rounded-md px-1.5 py-0.5 text-[10px] text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                {playMode === 'list'
                  ? '循环'
                  : playMode === 'single'
                    ? '单曲'
                    : '随机'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setImportMode((m) => (m === 'playlist' ? 'none' : 'playlist'))
                }
                className="rounded-md bg-accent/12 px-1.5 py-0.5 text-[10px] font-medium text-accent hover:bg-accent/20"
              >
                + 导歌单
              </button>
              <button
                type="button"
                onClick={() =>
                  setImportMode((m) => (m === 'url' ? 'none' : 'url'))
                }
                className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
              >
                + 直链
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="收起歌单"
                className="px-1 text-sm text-zinc-400 hover:text-zinc-600"
              >
                ×
              </button>
            </div>
          </div>

          {/* One-Click Multi-Source Switcher Pills */}
          <div className="mb-2.5 flex flex-wrap gap-1">
            {SOURCE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => void loadPresetSource(preset.id)}
                className={clsx(
                  'rounded-full border px-2 py-0.5 text-[10px] font-medium transition',
                  activeSourceId === preset.id
                    ? 'border-accent bg-accent text-white'
                    : 'border-zinc-200/80 bg-zinc-50 text-zinc-600 hover:border-accent/50 hover:text-accent dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Import NetEase / QQ / Kugou / Kuwo Playlist Form */}
          {importMode === 'playlist' && (
            <form
              onSubmit={handleImportPlaylist}
              className="mb-2.5 space-y-1.5 rounded-xl border border-accent/30 bg-accent/5 p-2.5"
            >
              <div className="flex gap-1.5">
                <select
                  value={importServer}
                  onChange={(e) =>
                    setImportServer(e.target.value as MetingServer)
                  }
                  aria-label="选择音乐平台"
                  className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="netease">网易云音乐</option>
                  <option value="tencent">QQ 音乐</option>
                  <option value="kugou">酷狗音乐</option>
                  <option value="kuwo">酷我音乐</option>
                </select>
                <input
                  type="text"
                  value={importIdInput}
                  onChange={(e) => setImportIdInput(e.target.value)}
                  placeholder="粘贴歌单 ID 或分享链接"
                  required
                  className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-accent py-1 text-xs font-medium text-white hover:opacity-90"
              >
                一键拉取整张歌单
              </button>
            </form>
          )}

          {/* Direct MP3/Audio URL Form */}
          {importMode === 'url' && (
            <form
              onSubmit={handleAddCustomTrack}
              className="mb-2.5 space-y-1.5 rounded-xl border border-zinc-200 bg-zinc-50/80 p-2.5 dark:border-zinc-700 dark:bg-zinc-800/60"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="歌曲名（必填）"
                required
                className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="text"
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                placeholder="歌手（选填）"
                className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="MP3 / FLAC / 电台直链 URL（必填）"
                required
                className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-accent py-1 text-xs font-medium text-white hover:opacity-90"
              >
                加入歌单
              </button>
            </form>
          )}

          {/* Active Synced Lyric Strip Inside Drawer */}
          {showLyrics && currentLyricLine && (
            <div className="mb-2 truncate rounded-lg bg-accent/10 px-2.5 py-1 text-center text-[11px] font-medium text-accent">
              {currentLyricLine}
            </div>
          )}

          {/* Seek + Volume */}
          <div className="mb-1.5 flex items-center gap-2 text-[10px] text-zinc-400 tabular-nums">
            <span>{currentTrack?.isLive ? 'LIVE' : formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={1000}
              value={seekValue}
              disabled={currentTrack?.isLive}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="播放进度"
              className="h-1 flex-1 cursor-pointer accent-accent disabled:opacity-40"
            />
            <span>{currentTrack?.isLive ? '∞' : formatTime(duration)}</span>
          </div>

          <div className="mb-2 flex items-center gap-2 text-[10px] text-zinc-500 dark:text-zinc-400">
            <span>音量</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
              aria-label="音量"
              className="h-1 flex-1 cursor-pointer accent-accent"
            />
            <span className="w-7 text-right tabular-nums">
              {Math.round(volume * 100)}%
            </span>
          </div>

          {/* Search Within Loaded Playlist */}
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="在当前歌单中搜索歌名 / 歌手..."
            className="mb-2 w-full rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-2.5 py-1 text-xs text-zinc-700 outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200"
          />

          {errorMsg && (
            <p className="mb-2 text-[11px] text-amber-600 dark:text-amber-400">
              {errorMsg}
            </p>
          )}

          {/* Track List */}
          <ul className="max-h-48 space-y-1 overflow-y-auto pr-0.5">
            {filteredTracks.map(({ track, idx }) => {
              const active = idx === currentIndex
              const isFav = favorites.includes(track.id)
              return (
                <li
                  key={track.id}
                  className={clsx(
                    'flex items-center gap-2 rounded-lg px-2 py-1.5 transition',
                    active
                      ? 'bg-accent/12 text-accent'
                      : 'hover:bg-zinc-100/80 dark:hover:bg-zinc-800/70',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      errorSkipCountRef.current = 0
                      if (active && isPlaying) togglePlay()
                      else void playAt(idx)
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <img
                      src={track.cover}
                      alt=""
                      loading="lazy"
                      className="size-7 shrink-0 rounded object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium">
                        {track.title}
                      </span>
                      <span className="block truncate text-[10px] opacity-65">
                        {track.artist}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(track.id)}
                    aria-label="收藏"
                    className={clsx(
                      'text-xs transition',
                      isFav
                        ? 'text-rose-500'
                        : 'text-zinc-300 hover:text-rose-400 dark:text-zinc-600',
                    )}
                  >
                    {isFav ? '♥' : '♡'}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Compact Floating Capsule or Collapsed Disc */}
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="展开音乐播放器"
          aria-label="展开音乐播放器"
          className="relative flex size-11 items-center justify-center overflow-hidden rounded-full border border-zinc-200/80 bg-white/90 shadow-lg backdrop-blur-md transition hover:scale-105 dark:border-zinc-700 dark:bg-zinc-900/90"
        >
          <img
            src={currentTrack?.cover || '/wallpapers/thumb-1.jpg'}
            alt=""
            className={clsx(
              'size-full rounded-full object-cover',
              isPlaying && 'animate-[spin_8s_linear_infinite]',
            )}
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-xs text-white">
            {isPlaying ? '♪' : '▶'}
          </span>
        </button>
      ) : (
        <div className="flex items-center gap-2.5 rounded-full border border-zinc-200/85 bg-white/90 py-1.5 pr-2.5 pl-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-zinc-700/85 dark:bg-zinc-900/90">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            title="展开/收起多音源歌单"
            className="relative size-9 shrink-0 overflow-hidden rounded-full border border-white/60 shadow-sm"
          >
            <img
              src={currentTrack?.cover || '/wallpapers/thumb-1.jpg'}
              alt=""
              className={clsx(
                'size-full object-cover',
                isPlaying && 'animate-[spin_10s_linear_infinite]',
              )}
            />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="max-w-[110px] min-w-0 text-left sm:max-w-[138px]"
          >
            <span className="flex items-center gap-1.5">
              {isPlaying && (
                <span
                  className="inline-flex h-3 shrink-0 items-end gap-[2px] text-accent"
                  aria-hidden="true"
                >
                  <i className="ayin-eq-bar ayin-eq-bar-1" />
                  <i className="ayin-eq-bar ayin-eq-bar-2" />
                  <i className="ayin-eq-bar ayin-eq-bar-3" />
                  <i className="ayin-eq-bar ayin-eq-bar-4" />
                </span>
              )}
              <span className="block truncate text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                {currentTrack?.title || '加载歌单...'}
              </span>
            </span>
            <span className="block truncate text-[10px] text-zinc-500 dark:text-zinc-400">
              {currentTrack?.artist || '多音源'}
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={playPrev}
              aria-label="上一首"
              className="flex size-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? '暂停' : '播放'}
              className="flex size-8 items-center justify-center rounded-full bg-accent text-white shadow-sm transition hover:opacity-90"
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" className="size-4 fill-current">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-4 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                errorSkipCountRef.current = 0
                playNext(true)
              }}
              aria-label="下一首"
              className="flex size-7 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setVinylOpen(true)}
              title="进入黑胶沉浸听歌室 (V)"
              aria-label="进入黑胶沉浸听歌室"
              className="flex size-6 items-center justify-center rounded-full text-zinc-400 transition hover:bg-accent/15 hover:text-accent"
            >
              <IconDisc className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDesktopLyrics((v) => !v)}
              title={desktopLyrics ? '关闭底部桌面悬浮歌词' : '开启底部桌面悬浮歌词'}
              aria-label="切换桌面悬浮歌词"
              className={clsx(
                'flex size-6 items-center justify-center rounded-full text-[10.5px] font-medium transition',
                desktopLyrics
                  ? 'bg-accent/15 text-accent'
                  : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800',
              )}
            >
              词
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false)
                setCollapsed(true)
              }}
              title="最小化播放器"
              aria-label="最小化播放器"
              className="flex size-6 items-center justify-center rounded-full text-xs text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
            >
              −
            </button>
          </div>
        </div>
      )}
      {/* NetEase-style Centered Floating Desktop Lyric Bar */}
      {desktopLyrics && !vinylOpen && isPlaying && currentLyricLine && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-5 left-1/2 z-30 hidden max-w-[min(560px,52vw)] -translate-x-1/2 items-center gap-2 rounded-full border border-zinc-200/75 bg-white/82 px-4 py-1.5 text-xs font-medium text-zinc-700 shadow-lg backdrop-blur-md md:inline-flex dark:border-zinc-700/75 dark:bg-zinc-900/84 dark:text-zinc-100"
        >
          <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" />
          <span className="truncate">{currentLyricLine}</span>
        </div>
      )}

      {/* SPlayer × Apple Music Fullscreen Vinyl Record & Multi-Line Lyrics Studio (V) */}
      {vinylOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="黑胶沉浸听歌室"
          className="fixed inset-0 z-[92] flex flex-col overflow-hidden bg-[#09090b] text-zinc-100"
        >
          {/* Blurred Ambient Album Cover Backdrop */}
          <img
            src={currentTrack?.cover || '/wallpapers/thumb-1.jpg'}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full scale-125 object-cover opacity-35 blur-3xl transition-all duration-700"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/75 via-zinc-950/65 to-black/85" />

          {/* Studio Header */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <IconDisc className="size-4 text-accent" />
              <span className="font-mono text-[11px] font-semibold tracking-widest text-white/85 uppercase">
                Vinyl Studio · 黑胶沉浸听歌室
              </span>
              <span className="hidden rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[10px] text-white/65 sm:inline-block">
                {SOURCE_PRESETS.find((p) => p.id === activeSourceId)?.label ||
                  '自定义歌单'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden font-mono text-[10.5px] text-white/45 sm:inline">
                点击歌词可跳转进度 · V / ESC 退出
              </span>
              <button
                type="button"
                onClick={() => setVinylOpen(false)}
                aria-label="退出黑胶听歌室"
                className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-base text-white/80 transition hover:bg-white/20 hover:text-white"
              >
                ×
              </button>
            </div>
          </div>

          {/* Main 2-Column Studio Body */}
          <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 overflow-y-auto px-6 py-6 lg:grid-cols-12 lg:gap-12">
            {/* Left: Spinning Vinyl Disc + Pivoting Tonearm + Controls */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative mb-7 flex items-center justify-center pt-5">
                {/* Pivoting Metallic Tonearm */}
                <div
                  aria-hidden="true"
                  className={clsx(
                    'pointer-events-none absolute -top-1 right-6 z-20 h-28 w-1.5 origin-top rounded-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-500 shadow-lg transition-transform duration-700 ease-out',
                    isPlaying ? 'rotate-[22deg]' : '-rotate-[10deg]',
                  )}
                >
                  <span className="absolute -top-2 -left-2 size-5 rounded-full border-2 border-zinc-400 bg-zinc-800 shadow" />
                  <span className="absolute -bottom-1 -left-1 h-4 w-3.5 rounded-sm bg-zinc-200 shadow" />
                </div>

                {/* Glossy Vinyl Disc */}
                <div
                  style={{
                    backgroundImage:
                      'repeating-radial-gradient(circle at center, #18181b 0px, #18181b 2px, #27272a 3px, #111113 4px)',
                    animationPlayState: isPlaying ? 'running' : 'paused',
                  }}
                  className="relative flex size-56 animate-[spin_16s_linear_infinite] items-center justify-center rounded-full border-4 border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.7)] sm:size-64"
                >
                  <div className="relative size-28 overflow-hidden rounded-full border-4 border-zinc-900 shadow-inner sm:size-32">
                    <img
                      src={currentTrack?.cover || '/wallpapers/thumb-1.jpg'}
                      alt={currentTrack?.title || '专辑封面'}
                      className="size-full object-cover"
                    />
                    <span className="absolute top-1/2 left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-zinc-950" />
                  </div>
                </div>
              </div>

              {/* Track Title & Artist */}
              <div className="w-full max-w-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="truncate text-xl font-bold tracking-tight text-white">
                    {currentTrack?.title || '加载歌单中...'}
                  </h2>
                  {currentTrack && (
                    <button
                      type="button"
                      onClick={() => toggleFavorite(currentTrack.id)}
                      aria-label="收藏歌曲"
                      className={clsx(
                        'shrink-0 text-base transition',
                        favorites.includes(currentTrack.id)
                          ? 'text-rose-400'
                          : 'text-white/35 hover:text-rose-300',
                      )}
                    >
                      {favorites.includes(currentTrack.id) ? '♥' : '♡'}
                    </button>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-white/60">
                  {currentTrack?.artist || '多音源音乐台'}
                </p>

                {/* Scrubber */}
                <div className="mt-5 flex items-center gap-2.5 font-mono text-[11px] text-white/50 tabular-nums">
                  <span>
                    {currentTrack?.isLive ? 'LIVE' : formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={seekValue}
                    disabled={currentTrack?.isLive}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    aria-label="播放进度"
                    className="h-1 flex-1 cursor-pointer accent-accent disabled:opacity-40"
                  />
                  <span>
                    {currentTrack?.isLive ? '∞' : formatTime(duration)}
                  </span>
                </div>

                {/* Transport Controls */}
                <div className="mt-5 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    onClick={cycleMode}
                    className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-white/70 transition hover:border-accent hover:text-white"
                  >
                    {playMode === 'list'
                      ? '循环'
                      : playMode === 'single'
                        ? '单曲'
                        : '随机'}
                  </button>
                  <button
                    type="button"
                    onClick={playPrev}
                    aria-label="上一首"
                    className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white transition hover:bg-white/18"
                  >
                    <svg viewBox="0 0 24 24" className="size-4 fill-current">
                      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? '暂停' : '播放'}
                    className="flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-[0_0_28px_color-mix(in_srgb,var(--color-accent)_55%,transparent)] transition hover:scale-105"
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 24 24" className="size-6 fill-current">
                        <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="size-6 fill-current">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      errorSkipCountRef.current = 0
                      playNext(true)
                    }}
                    aria-label="下一首"
                    className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white transition hover:bg-white/18"
                  >
                    <svg viewBox="0 0 24 24" className="size-4 fill-current">
                      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDesktopLyrics((v) => !v)}
                    className={clsx(
                      'rounded-full border px-2.5 py-1 text-[11px] transition',
                      desktopLyrics
                        ? 'border-accent bg-accent/20 text-accent'
                        : 'border-white/15 text-white/70 hover:text-white',
                    )}
                  >
                    桌词
                  </button>
                </div>

                {/* Quick Source Presets */}
                <div className="mt-6 flex flex-wrap justify-center gap-1.5">
                  {SOURCE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => void loadPresetSource(preset.id)}
                      className={clsx(
                        'rounded-full border px-2.5 py-1 text-[10.5px] transition',
                        activeSourceId === preset.id
                          ? 'border-accent bg-accent text-white'
                          : 'border-white/12 bg-white/5 text-white/60 hover:border-white/30 hover:text-white',
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Synchronized Multi-Line Click-to-Seek Lyrics */}
            <div className="flex h-full flex-col justify-center lg:col-span-7">
              <div className="max-h-[44vh] space-y-3 overflow-y-auto px-3 py-8 text-center lg:max-h-[64vh] lg:px-6 lg:text-left">
                {lyrics.length > 0 ? (
                  lyrics.map((line, idx) => {
                    const isActive = idx === activeLyricIndex
                    return (
                      <button
                        key={`${line.time}-${idx}`}
                        ref={isActive ? activeLyricRef : null}
                        type="button"
                        onClick={() => {
                          const audio = audioRef.current
                          if (!audio || currentTrack?.isLive) return
                          audio.currentTime = line.time
                          setCurrentTime(line.time)
                          if (audio.paused) void playAt(currentIndex)
                        }}
                        className={clsx(
                          'block w-full rounded-xl px-3 py-1.5 text-center leading-relaxed transition-all duration-300 lg:text-left',
                          isActive
                            ? 'scale-[1.01] bg-white/8 text-lg font-semibold text-white shadow-sm sm:text-xl'
                            : 'text-sm text-white/40 hover:bg-white/5 hover:text-white/80 sm:text-base',
                        )}
                      >
                        {isActive && (
                          <span className="mr-2 inline-block size-2 rounded-full bg-accent align-middle" />
                        )}
                        <span>{line.text}</span>
                      </button>
                    )
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-6 py-14 text-center">
                    <IconDisc className="mb-3 size-8 text-accent/80" />
                    <p className="text-sm font-medium text-white/80">
                      {currentTrack?.isLive
                        ? '正在收听 24 小时全球实时电台'
                        : '当前曲目暂无滚动歌词 · 静心聆听即可'}
                    </p>
                    <p className="mt-1.5 text-xs text-white/45">
                      点击左侧歌单标签切换网易云 / QQ 音乐即可自动同步多行 LRC 歌词
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom 36-Bar Glowing Audio Spectrum Stage */}
          <div className="relative z-10 border-t border-white/8 px-6 py-3">
            <div className="mx-auto flex max-w-4xl items-center gap-4">
              <span className="hidden font-mono text-[10px] tracking-widest text-white/35 uppercase sm:inline">
                {isPlaying ? 'SPECTRUM LIVE' : 'STANDBY'}
              </span>
              <canvas
                ref={spectrumCanvasRef}
                aria-hidden="true"
                className="h-9 w-full flex-1"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
