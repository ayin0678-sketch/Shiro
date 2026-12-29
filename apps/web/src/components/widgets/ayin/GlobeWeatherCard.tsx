'use client'

import type { ComponentType, PointerEvent, SVGProps } from 'react'
import { useEffect, useRef, useState } from 'react'

import {
  IconCloud,
  IconCloudFog,
  IconCloudRain,
  IconCloudSun,
  IconMoon,
  IconSnowflake,
  IconSun,
  IconZap,
} from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

type WeatherIconKey =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm'

const WEATHER_ICONS: Record<
  WeatherIconKey,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  sun: IconSun,
  moon: IconMoon,
  'cloud-sun': IconCloudSun,
  cloud: IconCloud,
  fog: IconCloudFog,
  rain: IconCloudRain,
  snow: IconSnowflake,
  storm: IconZap,
}

interface WeatherState {
  temp: number
  label: string
  iconKey: WeatherIconKey
}

interface DaylightInfo {
  timeStr: string
  status: string
  isDay: boolean
  progress: number // 0..1 along daylight/night arc
}

function parseWeatherCode(
  code: number,
  isDay: number,
): { label: string; iconKey: WeatherIconKey } {
  if (code === 0) return { label: '晴朗', iconKey: isDay ? 'sun' : 'moon' }
  if (code <= 3)
    return { label: '多云', iconKey: isDay ? 'cloud-sun' : 'cloud' }
  if (code <= 48) return { label: '轻雾', iconKey: 'fog' }
  if (code <= 67) return { label: '细雨', iconKey: 'rain' }
  if (code <= 77) return { label: '飘雪', iconKey: 'snow' }
  if (code <= 82) return { label: '阵雨', iconKey: 'rain' }
  return { label: '雷雨', iconKey: 'storm' }
}

function computeBeijingDaylight(): DaylightInfo {
  const now = new Date()
  // Convert to UTC+8 reliably regardless of visitor timezone
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000
  const bj = new Date(utcMs + 8 * 3600000)
  const h = bj.getHours()
  const m = bj.getMinutes()
  const totalHours = h + m / 60
  const isDay = totalHours >= 6 && totalHours < 18
  const progress = isDay
    ? (totalHours - 6) / 12
    : ((totalHours >= 18 ? totalHours - 18 : totalHours + 6) / 12)

  let status = '深夜灵感中'
  if (h >= 6 && h < 9) status = '清晨苏醒'
  else if (h >= 9 && h < 12) status = '上午专注'
  else if (h >= 12 && h < 14) status = '午间小憩'
  else if (h >= 14 && h < 18) status = '午后微风'
  else if (h >= 18 && h < 22) status = '暮色闲暇'
  else if (h >= 22 || h < 2) status = '深夜写代码中'
  else status = '好梦休眠中'

  return {
    timeStr: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    status,
    isDay,
    progress: Math.max(0.04, Math.min(0.96, progress)),
  }
}

// Generate deterministic Fibonacci sphere points for a crisp dotted 3D globe
function buildSpherePoints(count: number) {
  const pts: { x: number; y: number; z: number }[] = []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2
    const radius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = goldenAngle * i
    pts.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    })
  }
  return pts
}

function latLonToVec3(latDeg: number, lonDeg: number) {
  const lat = (latDeg * Math.PI) / 180
  const lon = (lonDeg * Math.PI) / 180
  return {
    x: Math.cos(lat) * Math.cos(lon),
    y: Math.sin(lat),
    z: Math.cos(lat) * Math.sin(lon),
  }
}

const SPHERE_POINTS = buildSpherePoints(460)
// East Asia / China beacon coordinates (~32°N, 118°E)
const HOME_PIN = latLonToVec3(32, 118)

export const GlobeWeatherCard = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rotRef = useRef({ lon: -2.05, lat: 0.34 })
  const velRef = useRef({ vLon: 0.0032, vLat: 0 })
  const dragRef = useRef<{
    id: number
    lastX: number
    lastY: number
  } | null>(null)

  const [weather, setWeather] = useState<WeatherState | null>(null)
  // SSR-safe null initial state to prevent hydration mismatch
  const [daylight, setDaylight] = useState<DaylightInfo | null>(null)

  useEffect(() => {
    setDaylight(computeBeijingDaylight())
    const timer = window.setInterval(() => {
      setDaylight(computeBeijingDaylight())
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let active = true
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&current=temperature_2m,weather_code,is_day&timezone=Asia%2FShanghai',
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.current) return
        const { temperature_2m, weather_code, is_day } = data.current
        const parsed = parseWeatherCode(
          Number(weather_code ?? 0),
          Number(is_day ?? 1),
        )
        setWeather({
          temp: Math.round(Number(temperature_2m)),
          label: parsed.label,
          iconKey: parsed.iconKey,
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const render = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cssW = canvas.clientWidth || 260
      const cssH = canvas.clientHeight || 168
      if (
        canvas.width !== Math.round(cssW * dpr) ||
        canvas.height !== Math.round(cssH * dpr)
      ) {
        canvas.width = Math.round(cssW * dpr)
        canvas.height = Math.round(cssH * dpr)
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)

      if (!dragRef.current && !reduced) {
        rotRef.current.lon += velRef.current.vLon
        velRef.current.vLon += (0.0032 - velRef.current.vLon) * 0.04
        rotRef.current.lat += velRef.current.vLat
        velRef.current.vLat *= 0.92
        rotRef.current.lat = Math.max(-0.9, Math.min(0.9, rotRef.current.lat))
      }

      const isDark =
        document.documentElement.getAttribute('data-theme') === 'dark' ||
        document.documentElement.classList.contains('dark')

      const cx = cssW * 0.5
      const cy = cssH * 0.52
      const r = Math.min(cssW, cssH) * 0.43

      const halo = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, r * 1.18)
      halo.addColorStop(
        0,
        isDark ? 'rgba(57, 197, 187, 0.14)' : 'rgba(57, 197, 187, 0.12)',
      )
      halo.addColorStop(1, 'rgba(57, 197, 187, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = isDark
        ? 'rgba(255, 255, 255, 0.08)'
        : 'rgba(15, 23, 42, 0.08)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.stroke()

      const cosLon = Math.cos(rotRef.current.lon)
      const sinLon = Math.sin(rotRef.current.lon)
      const cosLat = Math.cos(rotRef.current.lat)
      const sinLat = Math.sin(rotRef.current.lat)

      const project = (pt: { x: number; y: number; z: number }) => {
        const x1 = pt.x * cosLon - pt.z * sinLon
        const z1 = pt.x * sinLon + pt.z * cosLon
        const y2 = pt.y * cosLat - z1 * sinLat
        const z2 = pt.y * sinLat + z1 * cosLat
        return {
          sx: cx + x1 * r,
          sy: cy - y2 * r,
          depth: z2,
        }
      }

      for (let i = 0; i < SPHERE_POINTS.length; i += 1) {
        const p = project(SPHERE_POINTS[i])
        if (p.depth < -0.15) continue
        const alpha = Math.max(0.08, Math.min(0.85, (p.depth + 0.2) * 0.72))
        const size = p.depth > 0 ? 1.55 : 1.05
        ctx.fillStyle = isDark
          ? `rgba(212, 224, 238, ${alpha})`
          : `rgba(51, 65, 85, ${alpha * 0.85})`
        ctx.beginPath()
        ctx.arc(p.sx, p.sy, size, 0, Math.PI * 2)
        ctx.fill()
      }

      const pin = project(HOME_PIN)
      if (pin.depth > -0.05) {
        const pulse = (time * 0.0018) % 1
        ctx.strokeStyle = `rgba(57, 197, 187, ${(1 - pulse) * 0.75})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(pin.sx, pin.sy, 4 + pulse * 14, 0, Math.PI * 2)
        ctx.stroke()

        ctx.fillStyle = '#39C5BB'
        ctx.beginPath()
        ctx.arc(pin.sx, pin.sy, 3.6, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(pin.sx, pin.sy, 1.4, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(render)
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.lastX
    const dy = e.clientY - drag.lastY
    drag.lastX = e.clientX
    drag.lastY = e.clientY
    rotRef.current.lon += dx * 0.0085
    rotRef.current.lat = Math.max(
      -0.9,
      Math.min(0.9, rotRef.current.lat + dy * 0.0065),
    )
    velRef.current.vLon = dx * 0.004
    velRef.current.vLat = dy * 0.003
  }

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === e.pointerId) dragRef.current = null
  }

  // Compute point along quadratic Bezier M(10,26) Q(100,-4) (190,26)
  const t = daylight?.progress ?? 0.5
  const arcX = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 100 + t * t * 190
  const arcY = (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * -4 + t * t * 26

  const WeatherIcon = weather ? WEATHER_ICONS[weather.iconKey] : IconCloudSun

  return (
    <SpotlightCard className="h-full p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
            <span className="size-2 rounded-full bg-accent" />
            <span>坐标 · 中国</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
            UTC+8 · 拖拽地球仪自由旋转
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/90 px-2.5 py-1 text-right dark:border-zinc-800 dark:bg-zinc-800/70">
          {weather ? (
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 tabular-nums dark:text-zinc-200">
              <WeatherIcon className="size-3.5 text-accent" />
              <span>{weather.temp}°C</span>
              <span className="text-[10px] font-normal text-zinc-400">
                {weather.label}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-zinc-400">实况天气</span>
          )}
        </div>
      </div>

      <div className="relative mt-1 flex flex-1 items-center justify-center">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="可拖拽互动的 3D 发光地球仪"
          className="h-[164px] w-full cursor-grab touch-none active:cursor-grabbing"
        />
      </div>

      {/* Daylight Solar / Lunar Arc (astro-bento-portfolio fusion) */}
      <div className="mt-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800/90">
        <div className="flex items-center justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-300">
            {daylight?.isDay ? (
              <IconSun className="size-3 text-amber-500" />
            ) : (
              <IconMoon className="size-3 text-accent" />
            )}
            <span>{daylight?.status || '此刻在线'}</span>
          </span>
          <span className="font-mono tabular-nums">
            {daylight ? `BJT ${daylight.timeStr}` : 'UTC+8'}
          </span>
        </div>

        <svg
          viewBox="0 0 200 32"
          className="mt-1 h-7 w-full overflow-visible"
          aria-hidden="true"
        >
          <line
            x1="8"
            y1="26"
            x2="192"
            y2="26"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
          <path
            d="M 10 26 Q 100 -4 190 26"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          {daylight && (
            <g>
              <circle
                cx={arcX}
                cy={arcY}
                r="7"
                fill={daylight.isDay ? '#f59e0b' : '#39C5BB'}
                fillOpacity="0.18"
              />
              <circle
                cx={arcX}
                cy={arcY}
                r="3.5"
                fill={daylight.isDay ? '#f59e0b' : '#39C5BB'}
              />
            </g>
          )}
        </svg>
        <div className="flex justify-between text-[9px] text-zinc-400/80 tabular-nums">
          <span>{daylight?.isDay ? '06:00 日出' : '18:00 入夜'}</span>
          <span>{daylight?.isDay ? '12:00 正午' : '00:00 子夜'}</span>
          <span>{daylight?.isDay ? '18:00 日落' : '06:00 破晓'}</span>
        </div>
      </div>
    </SpotlightCard>
  )
}
