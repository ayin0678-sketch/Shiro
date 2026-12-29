'use client'

import clsx from 'clsx'
import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconMapPin, IconSparkles } from './AyinIcons'
import { SpotlightCard } from './SpotlightCard'

interface CityFootprint {
  id: string
  name: string
  en: string
  region: string
  // Normalized map coords in SVG viewBox 0..800 x 0..380 (Equirectangular-inspired Eurasia/Global projection)
  x: number
  y: number
  visited: boolean
  date: string
  note: string
  custom?: boolean
}

const STORAGE_KEY = 'ayin-footprints-cities-v1'

const DEFAULT_CITIES: CityFootprint[] = [
  {
    id: 'shanghai',
    name: '上海',
    en: 'SHANGHAI',
    region: '中国 · 华东',
    x: 612,
    y: 196,
    visited: true,
    date: '2026',
    note: '梧桐树影、深夜便利店灯光与黄浦江晚风，这座博客的默认时区与坐标原点。',
  },
  {
    id: 'hangzhou',
    name: '杭州',
    en: 'HANGZHOU',
    region: '中国 · 浙江',
    x: 604,
    y: 204,
    visited: true,
    date: '2025',
    note: '西湖边清晨的薄雾和环湖骑行，是最适合放空写手记的慢节奏城市。',
  },
  {
    id: 'beijing',
    name: '北京',
    en: 'BEIJING',
    region: '中国 · 华北',
    x: 598,
    y: 158,
    visited: true,
    date: '2025',
    note: '秋天的银杏大道与清冽空气，胡同里藏着意想不到的安静咖啡馆。',
  },
  {
    id: 'chengdu',
    name: '成都',
    en: 'CHENGDU',
    region: '中国 · 四川',
    x: 552,
    y: 198,
    visited: true,
    date: '2024',
    note: '午后茶馆、微辣的烟火气与怎么也逛不完的书店小巷。',
  },
  {
    id: 'dali',
    name: '大理',
    en: 'DALI',
    region: '中国 · 云南',
    x: 538,
    y: 222,
    visited: false,
    date: '心愿清单',
    note: '想在洱海边租一辆小电驴，看一场没有遮挡的橘色日落。',
  },
  {
    id: 'tokyo',
    name: '东京',
    en: 'TOKYO',
    region: '日本 · 关东',
    x: 668,
    y: 178,
    visited: false,
    date: '心愿清单',
    note: '想去下北泽的 Livehouse、镰仓海边电车和秋叶原的深夜书店走一走。',
  },
  {
    id: 'singapore',
    name: '新加坡',
    en: 'SINGAPORE',
    region: '东南亚 · 边缘云节点',
    x: 568,
    y: 288,
    visited: false,
    date: '云端节点',
    note: '本站 Mix Space 后端与 MongoDB Atlas 数据库正在这座花园城市全天候运行。',
  },
  {
    id: 'reykjavik',
    name: '雷克雅未克',
    en: 'REYKJAVIK',
    region: '冰岛 · 北极圈边缘',
    x: 334,
    y: 88,
    visited: false,
    date: '远方心愿',
    note: '《白日梦想家》的同款公路、黑沙滩与冬夜里舞动的绿色极光。',
  },
]

const PRESET_NEW_CITIES: { name: string; en: string; region: string; x: number; y: number }[] = [
  { name: '广州', en: 'GUANGZHOU', region: '中国 · 华南', x: 586, y: 230 },
  { name: '深圳', en: 'SHENZHEN', region: '中国 · 华南', x: 590, y: 235 },
  { name: '重庆', en: 'CHONGQING', region: '中国 · 西南', x: 564, y: 204 },
  { name: '西安', en: 'XIAN', region: '中国 · 西北', x: 566, y: 180 },
  { name: '京都', en: 'KYOTO', region: '日本 · 关西', x: 656, y: 182 },
  { name: '首尔', en: 'SEOUL', region: '韩国 · 首尔', x: 636, y: 168 },
  { name: '伦敦', en: 'LONDON', region: '英国 · 欧洲', x: 374, y: 122 },
  { name: '旧金山', en: 'SAN FRANCISCO', region: '美国 · 西海岸', x: 138, y: 170 },
]

// Minimalist stylized world continent dot-clusters (lightweight, crisp on light/dark)
const CONTINENT_SHAPES = [
  // North America
  'M80,95 Q130,65 210,85 Q245,110 220,165 Q190,205 160,225 Q135,195 100,170 Z',
  // South America
  'M205,235 Q250,235 270,275 Q260,335 225,355 Q205,320 198,275 Z',
  // Europe
  'M355,95 Q410,75 455,95 Q465,135 425,152 Q370,155 352,132 Z',
  // Africa
  'M368,168 Q438,162 475,205 Q470,275 432,325 Q395,295 368,230 Z',
  // Asia
  'M460,90 Q575,68 680,108 Q715,165 655,215 Q605,255 545,250 Q488,225 462,165 Z',
  // Australia
  'M615,285 Q685,275 710,315 Q692,350 635,342 Q608,320 615,285 Z',
]

export const FootprintsMapClient = () => {
  const [cities, setCities] = useState<CityFootprint[]>(DEFAULT_CITIES)
  const [selectedId, setSelectedId] = useState<string>('shanghai')
  const [addOpen, setAddOpen] = useState(false)
  const [presetIdx, setPresetIdx] = useState(0)
  const [newVisited, setNewVisited] = useState(true)
  const [newDate, setNewDate] = useState('2026')
  const [newNote, setNewNote] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCities([...DEFAULT_CITIES, ...parsed])
        }
      }
    } catch {}
  }, [])

  const selected = cities.find((c) => c.id === selectedId) || cities[0]
  const visitedCities = cities.filter((c) => c.visited)
  const origin = cities[0]

  const handleAddCity = (e: FormEvent) => {
    e.preventDefault()
    const preset = PRESET_NEW_CITIES[presetIdx]
    if (!preset) return
    const created: CityFootprint = {
      id: `city-${Date.now()}`,
      name: preset.name,
      en: preset.en,
      region: preset.region,
      x: preset.x,
      y: preset.y,
      visited: newVisited,
      date: newDate.trim() || '2026',
      note: newNote.trim() || `在 ${preset.name} 留下的旅途切片。`,
      custom: true,
    }
    const nextCustom = [...cities.filter((c) => c.custom), created]
    setCities([...DEFAULT_CITIES, ...nextCustom])
    setSelectedId(created.id)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCustom))
    } catch {}
    setNewNote('')
    setAddOpen(false)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>FOOTPRINTS · 山海足迹地图</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            走过的城市与远方心愿
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            已点亮{' '}
            <strong className="font-mono text-accent">
              {visitedCities.length}
            </strong>{' '}
            座城市，收藏{' '}
            <strong className="font-mono text-zinc-700 dark:text-zinc-200">
              {cities.length - visitedCities.length}
            </strong>{' '}
            处心愿坐标。点击地图上的光点查看旅途随记。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen((v) => !v)}
          className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:opacity-90"
        >
          {addOpen ? '收起表单' : '+ 点亮新城市'}
        </button>
      </header>

      {/* Add City Form */}
      {addOpen && (
        <form
          onSubmit={handleAddCity}
          className="ayin-bento-card mb-6 rounded-2xl border border-accent/40 bg-white/92 p-5 shadow-lg dark:bg-zinc-900/92"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={presetIdx}
              onChange={(e) => setPresetIdx(Number(e.target.value))}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              {PRESET_NEW_CITIES.map((c, idx) => (
                <option key={c.name} value={idx}>
                  {c.name} ({c.region})
                </option>
              ))}
            </select>
            <select
              value={newVisited ? 'visited' : 'wish'}
              onChange={(e) => setNewVisited(e.target.value === 'visited')}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="visited">已去过 · 点亮足迹</option>
              <option value="wish">未去过 · 心愿目的地</option>
            </select>
            <input
              type="text"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              placeholder="年份（如 2026）"
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90"
            >
              添加到地图
            </button>
          </div>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="写一句关于这座城市的记忆或向往..."
            className="mt-3 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
          />
        </form>
      )}

      {/* Interactive Minimalist SVG Constellation Map */}
      <SpotlightCard className="mb-6 overflow-hidden p-4 sm:p-6">
        <div className="relative overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50/75 dark:border-zinc-800/90 dark:bg-zinc-950/60">
          <svg
            viewBox="0 0 800 380"
            className="h-auto w-full select-none"
            role="img"
            aria-label="山海足迹交互地图"
          >
            {/* Subtle Coordinate Graticule */}
            {[80, 160, 240, 320].map((y) => (
              <line
                key={`h-${y}`}
                x1="0"
                y1={y}
                x2="800"
                y2={y}
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeDasharray="3 5"
              />
            ))}
            {[160, 320, 480, 640].map((x) => (
              <line
                key={`v-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="380"
                stroke="currentColor"
                strokeOpacity="0.06"
                strokeDasharray="3 5"
              />
            ))}

            {/* Minimalist Stylized Continent Silhouettes */}
            {CONTINENT_SHAPES.map((d, i) => (
              <path
                key={i}
                d={d}
                className="fill-zinc-200/65 stroke-zinc-300/70 dark:fill-zinc-800/75 dark:stroke-zinc-700/60"
                strokeWidth="1"
              />
            ))}

            {/* Curved Flight / Journey Arcs from Home Origin */}
            {cities
              .filter((c) => c.id !== origin.id)
              .map((c) => {
                const mx = (origin.x + c.x) / 2
                const my = Math.min(origin.y, c.y) - 34
                const active = selected?.id === c.id
                return (
                  <path
                    key={`arc-${c.id}`}
                    d={`M ${origin.x} ${origin.y} Q ${mx} ${my} ${c.x} ${c.y}`}
                    fill="none"
                    stroke="var(--color-accent, #39c5bb)"
                    strokeOpacity={active ? 0.85 : c.visited ? 0.35 : 0.18}
                    strokeWidth={active ? 1.8 : 1.1}
                    strokeDasharray={c.visited ? undefined : '4 4'}
                  />
                )
              })}

            {/* Interactive City Beacons */}
            {cities.map((c) => {
              const isSelected = selected?.id === c.id
              return (
                <g
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="13"
                      fill="var(--color-accent, #39c5bb)"
                      fillOpacity="0.22"
                    />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isSelected ? 5.5 : c.visited ? 4.5 : 3.5}
                    fill={
                      c.visited
                        ? 'var(--color-accent, #39c5bb)'
                        : 'currentColor'
                    }
                    className={
                      c.visited ? '' : 'text-zinc-400 dark:text-zinc-500'
                    }
                  />
                  <text
                    x={c.x}
                    y={c.y - 10}
                    textAnchor="middle"
                    className={clsx(
                      'text-[10px] font-medium',
                      isSelected
                        ? 'fill-zinc-900 font-semibold dark:fill-white'
                        : 'fill-zinc-500 dark:fill-zinc-400',
                    )}
                  >
                    {c.name}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Selected City Editorial Journal Strip */}
        {selected && (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-zinc-100 bg-zinc-50/75 p-4 dark:border-zinc-800 dark:bg-zinc-800/40">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <IconMapPin className="size-4 text-accent" />
                <strong className="text-sm text-zinc-900 dark:text-zinc-100">
                  {selected.name}
                </strong>
                <span className="font-mono text-[10px] tracking-widest text-zinc-400">
                  {selected.en}
                </span>
                <span
                  className={clsx(
                    'rounded-md px-1.5 py-0.5 text-[10px] font-medium',
                    selected.visited
                      ? 'bg-accent/15 text-accent'
                      : 'bg-zinc-200/70 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-300',
                  )}
                >
                  {selected.visited ? '已点亮' : '心愿坐标'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                {selected.note}
              </p>
            </div>
            <div className="shrink-0 text-right font-mono text-[11px] text-zinc-400">
              <div>{selected.region}</div>
              <div className="mt-0.5 text-accent">{selected.date}</div>
            </div>
          </div>
        )}
      </SpotlightCard>

      {/* City Chips Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cities.map((c) => {
          const active = selected?.id === c.id
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={clsx(
                'ayin-bento-card flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition',
                active
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-zinc-200/80 bg-white/80 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200',
              )}
            >
              <div>
                <div className="text-xs font-semibold">{c.name}</div>
                <div className="text-[10px] opacity-65">{c.date}</div>
              </div>
              <IconSparkles
                className={clsx(
                  'size-3.5',
                  c.visited ? 'text-accent' : 'opacity-30',
                )}
              />
            </button>
          )
        })}
      </div>

      {/* Footer Nav */}
      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/guestbook" className="transition hover:text-accent">
          ← 墨迹签名板
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
