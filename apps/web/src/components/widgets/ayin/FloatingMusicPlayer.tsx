'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

export interface MusicTrack {
  id: string
  title: string
  artist: string
  url: string
  cover: string
}

const DEFAULT_TRACKS: MusicTrack[] = [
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

type PlayMode = 'list' | 'single' | 'shuffle'

const CUSTOM_TRACKS_KEY = 'ayin-music-custom-tracks'
const FAVORITES_KEY = 'ayin-music-favorites'
const VOLUME_KEY = 'ayin-music-volume'

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export const FloatingMusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [tracks, setTracks] = useState<MusicTrack[]>(DEFAULT_TRACKS)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playMode, setPlayMode] = useState<PlayMode>('list')
  const [volume, setVolume] = useState(0.45)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')
  const [addingTrack, setAddingTrack] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newArtist, setNewArtist] = useState('')
  const [newUrl, setNewUrl] = useState('')

  const currentTrack = tracks[currentIndex] || tracks[0]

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
      if (Array.isArray(savedCustom) && savedCustom.length > 0) {
        setTracks([...DEFAULT_TRACKS, ...savedCustom])
      }
    } catch {}
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  const actionsRef = useRef({ togglePlay: () => {}, playNext: () => {} })

  useEffect(() => {
    const onToggle = () => actionsRef.current.togglePlay()
    const onNext = () => actionsRef.current.playNext()
    window.addEventListener('ayin:music-toggle', onToggle)
    window.addEventListener('ayin:music-next', onNext)
    return () => {
      window.removeEventListener('ayin:music-toggle', onToggle)
      window.removeEventListener('ayin:music-next', onNext)
    }
  }, [])

  const playAt = async (index: number) => {
    const audio = audioRef.current
    if (!audio || tracks.length === 0) return
    const wrapped = (index + tracks.length) % tracks.length
    const target = tracks[wrapped]
    setCurrentIndex(wrapped)
    setErrorMsg('')
    if (audio.src !== new URL(target.url, window.location.href).href) {
      audio.src = target.url
      audio.load()
    }
    try {
      await audio.play()
      setIsPlaying(true)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setErrorMsg('音频加载失败，请检查链接或格式')
      setIsPlaying(false)
    }
  }

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return
    if (audio.paused) {
      void playAt(currentIndex)
    } else {
      audio.pause()
      setIsPlaying(false)
    }
  }

  const playNext = (manual = false) => {
    if (tracks.length === 0) return
    if (!manual && playMode === 'single') {
      const audio = audioRef.current
      if (audio) {
        audio.currentTime = 0
        void audio.play()
      }
      return
    }
    if (playMode === 'shuffle' && tracks.length > 1) {
      let next = currentIndex
      while (next === currentIndex) {
        next = Math.floor(Math.random() * tracks.length)
      }
      void playAt(next)
      return
    }
    void playAt(currentIndex + 1)
  }

  const playPrev = () => {
    void playAt(currentIndex - 1)
  }

  actionsRef.current = {
    togglePlay,
    playNext: () => playNext(true),
  }

  const handleSeek = (val: number) => {
    const audio = audioRef.current
    if (!audio || !duration) return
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

  const handleAddCustomTrack = (e: FormEvent) => {
    e.preventDefault()
    const title = newTitle.trim()
    const url = newUrl.trim()
    if (!title || !url) return
    const item: MusicTrack = {
      id: `custom-${Date.now()}`,
      title,
      artist: newArtist.trim() || '自定义歌单',
      url,
      cover: '/wallpapers/thumb-4.jpg',
    }
    const nextCustom = [
      ...tracks.filter((t) => t.id.startsWith('custom-')),
      item,
    ]
    const nextAll = [...DEFAULT_TRACKS, ...nextCustom]
    setTracks(nextAll)
    try {
      localStorage.setItem(CUSTOM_TRACKS_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewTitle('')
    setNewArtist('')
    setNewUrl('')
    setAddingTrack(false)
    setCurrentIndex(nextAll.length - 1)
  }

  const seekValue = duration > 0 ? Math.round((currentTime / duration) * 1000) : 0

  return (
    <div
      className="fixed bottom-4 left-4 z-40 select-none"
      aria-label="全局音乐播放器"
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
          setIsPlaying(false)
          setErrorMsg('无法播放当前音频')
        }}
      />

      {/* Expandable Playlist Drawer */}
      {!collapsed && drawerOpen && (
        <div className="mb-2.5 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200/80 bg-white/92 p-3.5 shadow-[0_14px_38px_rgba(30,41,59,0.16)] backdrop-blur-xl dark:border-zinc-700/80 dark:bg-zinc-900/92">
          <div className="mb-2 flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-zinc-800">
            <div className="flex items-center gap-1.5">
              <strong className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                我的歌单
              </strong>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-zinc-800 dark:text-zinc-400">
                {tracks.length} 首
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={cycleMode}
                title={
                  playMode === 'list'
                    ? '列表循环'
                    : playMode === 'single'
                      ? '单曲循环'
                      : '随机播放'
                }
                className="rounded-md px-1.5 py-0.5 text-[10px] text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                {playMode === 'list'
                  ? '循环'
                  : playMode === 'single'
                    ? '单曲'
                    : '随机'}
              </button>
              <button
                type="button"
                onClick={() => setAddingTrack((v) => !v)}
                className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] text-blue-600 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
              >
                + 添歌
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="收起歌单"
                className="px-1 text-sm text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
          </div>

          {addingTrack && (
            <form
              onSubmit={handleAddCustomTrack}
              className="mb-2.5 space-y-1.5 rounded-xl border border-blue-200/80 bg-blue-50/50 p-2.5 dark:border-blue-900/60 dark:bg-blue-950/30"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="歌曲名（必填）"
                required
                className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="text"
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                placeholder="歌手（选填）"
                className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="MP3 / 音频直链 URL（必填）"
                required
                className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-blue-500 py-1 text-xs font-medium text-white hover:bg-blue-600"
              >
                加入歌单
              </button>
            </form>
          )}

          {/* Seek + Time */}
          <div className="mb-2 flex items-center gap-2 text-[10px] text-slate-400 tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={1000}
              value={seekValue}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="播放进度"
              className="h-1 flex-1 cursor-pointer accent-blue-500"
            />
            <span>{formatTime(duration)}</span>
          </div>

          {/* Volume */}
          <div className="mb-2.5 flex items-center gap-2 text-[10px] text-slate-500 dark:text-zinc-400">
            <span>音量</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => handleVolumeChange(Number(e.target.value) / 100)}
              aria-label="音量"
              className="h-1 flex-1 cursor-pointer accent-blue-500"
            />
            <span className="w-7 text-right tabular-nums">
              {Math.round(volume * 100)}%
            </span>
          </div>

          {errorMsg && (
            <p className="mb-2 text-[11px] text-rose-500">{errorMsg}</p>
          )}

          {/* Track List */}
          <ul className="max-h-44 space-y-1 overflow-y-auto pr-0.5">
            {tracks.map((track, idx) => {
              const active = idx === currentIndex
              const isFav = favorites.includes(track.id)
              return (
                <li
                  key={track.id}
                  className={clsx(
                    'flex items-center gap-2 rounded-lg px-2 py-1.5 transition',
                    active
                      ? 'bg-blue-50/90 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/70',
                  )}
                >
                  <button
                    type="button"
                    onClick={() =>
                      active && isPlaying ? togglePlay() : void playAt(idx)
                    }
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <img
                      src={track.cover}
                      alt=""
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
                        : 'text-slate-300 hover:text-rose-400 dark:text-zinc-600',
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
          className="relative flex size-11 items-center justify-center overflow-hidden rounded-full border border-slate-200/80 bg-white/90 shadow-lg backdrop-blur-md transition hover:scale-105 dark:border-zinc-700 dark:bg-zinc-900/90"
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
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/88 py-1.5 pr-2.5 pl-1.5 shadow-[0_8px_28px_rgba(30,41,59,0.12)] backdrop-blur-xl dark:border-zinc-700/80 dark:bg-zinc-900/88">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            title="展开/收起歌单"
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
            className="max-w-[96px] min-w-0 text-left sm:max-w-[120px]"
          >
            <span className="block truncate text-xs font-semibold text-slate-800 dark:text-zinc-100">
              {currentTrack?.title || '未选歌曲'}
            </span>
            <span className="block truncate text-[10px] text-slate-500 dark:text-zinc-400">
              {currentTrack?.artist || '点击选歌'}
            </span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={playPrev}
              aria-label="上一首"
              className="flex size-7 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? '暂停' : '播放'}
              className="flex size-8 items-center justify-center rounded-full bg-blue-500 text-white shadow-sm transition hover:bg-blue-600"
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
              onClick={() => playNext(true)}
              aria-label="下一首"
              className="flex size-7 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg viewBox="0 0 24 24" className="size-3.5 fill-current">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false)
                setCollapsed(true)
              }}
              title="最小化播放器"
              aria-label="最小化播放器"
              className="flex size-6 items-center justify-center rounded-full text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800"
            >
              −
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
