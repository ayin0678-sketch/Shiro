'use client'

import clsx from 'clsx'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'

import { Link } from '~/i18n/navigation'

import { IconCopy, IconTerminal } from './AyinIcons'
import { DecisionWheelTool } from './DecisionWheelTool'
import { SpotlightCard } from './SpotlightCard'
import { WallpaperStudioTool } from './WallpaperStudioTool'

type ToolTab = 'qr' | 'color' | 'time' | 'json' | 'count' | 'wheel' | 'wallpaper'

function hexToRgbHsl(hexRaw: string) {
  const clean = hexRaw.replace('#', '').trim()
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
    else if (max === gn) h = (bn - rn) / d + 2
    else h = (rn - gn) / d + 4
    h /= 6
  }
  return {
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  }
}

export const UtilityToolsClient = () => {
  const [tab, setTab] = useState<ToolTab>('qr')

  // 1. QR
  const [qrText, setQrText] = useState('https://www.ayin123.online/')
  const [qrColor, setQrColor] = useState('#18181b')

  // 2. Color
  const [hex, setHex] = useState('#33a6b8')

  // 3. Timestamp
  const [nowSec, setNowSec] = useState<number | null>(null)
  const [tsInput, setTsInput] = useState('')

  // 4. JSON
  const [jsonText, setJsonText] = useState(
    '{"site":"ayin123.online","cost":"¥0/mo","stack":["Next.js","Mix Space","Cloudflare R2"]}',
  )
  const [jsonErr, setJsonErr] = useState('')

  // 5. Word Count
  const [sampleText, setSampleText] = useState('')

  useEffect(() => {
    const update = () => setNowSec(Math.floor(Date.now() / 1000))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const copyText = (val: string, label = '已复制到剪贴板') => {
    void navigator.clipboard
      ?.writeText(val)
      .then(() =>
        window.dispatchEvent(new CustomEvent('ayin:toast', { detail: label })),
      )
      .catch(() => {})
  }

  const parsedColor = hexToRgbHsl(hex)

  const parsedTsDate = (() => {
    const n = Number(tsInput.trim())
    if (!tsInput.trim() || !Number.isFinite(n)) return ''
    const ms = tsInput.trim().length <= 10 ? n * 1000 : n
    const d = new Date(ms)
    return Number.isNaN(d.getTime()) ? '时间戳格式无效' : d.toLocaleString('zh-CN')
  })()

  const formatJson = (pretty: boolean) => {
    try {
      const obj = JSON.parse(jsonText)
      setJsonText(pretty ? JSON.stringify(obj, null, 2) : JSON.stringify(obj))
      setJsonErr('')
    } catch (err) {
      setJsonErr(err instanceof Error ? err.message : 'JSON 解析失败')
    }
  }

  const cnChars = (sampleText.match(/[\u4e00-\u9fa5]/g) || []).length
  const enWords = (sampleText.match(/[A-Za-z0-9_]+/g) || []).length
  const readMins = Math.max(1, Math.ceil((cnChars + enWords) / 300))

  const TABS: { id: ToolTab; label: string }[] = [
    { id: 'qr', label: '二维码生成' },
    { id: 'color', label: '色彩换算' },
    { id: 'time', label: '时间戳' },
    { id: 'json', label: 'JSON 格式化' },
    { id: 'count', label: '字数与阅读时长' },
    { id: 'wheel', label: '决策转盘' },
    { id: 'wallpaper', label: '壁纸工坊' },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 lg:px-8">
      <header className="mb-8 border-b border-zinc-200/75 pb-6 dark:border-zinc-800">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
          <IconTerminal className="size-3.5 text-accent" />
          <span>UTILITY BOX · 随身工具箱</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          零广告极简日常效率工具
        </h1>
        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          全部在本地浏览器运行，无任何上报或广告弹窗，写代码与写文章时顺手即用。
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={clsx(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                tab === t.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-zinc-200/80 bg-white/75 text-zinc-600 hover:border-accent/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <SpotlightCard className="p-6">
        {tab === 'qr' && (
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300">
                输入网址或任意文本
              </label>
              <textarea
                rows={4}
                value={qrText}
                onChange={(e) => setQrText(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
              />
              <div className="flex items-center gap-3 text-xs">
                <span className="text-zinc-400">码点颜色</span>
                {['#18181b', '#33a6b8', '#ec4899', '#8b5cf6'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setQrColor(c)}
                    className={clsx(
                      'size-6 rounded-full',
                      qrColor === c && 'ring-2 ring-accent ring-offset-2',
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-100 bg-white p-6 md:col-span-5 dark:border-zinc-800">
              <QRCodeSVG
                value={qrText || 'https://www.ayin123.online/'}
                size={180}
                fgColor={qrColor}
                bgColor="#ffffff"
                level="M"
              />
              <span className="mt-3 font-mono text-[10px] text-zinc-400">
                矢量高清 · 微信 / 手机相机直扫
              </span>
            </div>
          </div>
        )}

        {tab === 'color' && (
          <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="flex flex-col items-center gap-3 sm:col-span-4">
              <div
                className="size-28 rounded-2xl border border-zinc-200/80 shadow-inner dark:border-zinc-700"
                style={{ backgroundColor: parsedColor ? hex : '#33a6b8' }}
              />
              <input
                type="color"
                value={parsedColor ? hex : '#33a6b8'}
                onChange={(e) => setHex(e.target.value)}
                className="h-8 w-28 cursor-pointer rounded-lg border-0 bg-transparent"
              />
            </div>
            <div className="space-y-2.5 sm:col-span-8">
              <div>
                <label className="text-[11px] text-zinc-400">HEX</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={hex}
                    onChange={(e) => setHex(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(hex)}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 text-xs hover:border-accent hover:text-accent dark:border-zinc-700"
                  >
                    <IconCopy className="size-3.5" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              {parsedColor && (
                <>
                  <div className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/75 px-3.5 py-2.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-800/40">
                    <span>{parsedColor.rgb}</span>
                    <button
                      type="button"
                      onClick={() => copyText(parsedColor.rgb)}
                      className="text-accent hover:underline"
                    >
                      复制 RGB
                    </button>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/75 px-3.5 py-2.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-800/40">
                    <span>{parsedColor.hsl}</span>
                    <button
                      type="button"
                      onClick={() => copyText(parsedColor.hsl)}
                      className="text-accent hover:underline"
                    >
                      复制 HSL
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === 'time' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50/75 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/40">
              <div>
                <div className="text-[11px] text-zinc-400">当前 Unix 秒级时间戳</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-accent tabular-nums">
                  {nowSec ?? '--'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (nowSec) {
                    setTsInput(String(nowSec))
                    copyText(String(nowSec), '已复制当前时间戳')
                  }
                }}
                className="rounded-xl bg-accent px-3.5 py-2 text-xs font-medium text-white hover:opacity-90"
              >
                复制并填入
              </button>
            </div>
            <div>
              <label className="text-xs text-zinc-500">
                输入 10 位或 13 位时间戳转换为北京时间
              </label>
              <input
                type="text"
                value={tsInput}
                onChange={(e) => setTsInput(e.target.value)}
                placeholder="例如 1798560000"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 font-mono text-xs outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
              />
              {parsedTsDate && (
                <div className="mt-2 font-mono text-xs text-accent">
                  转换结果：{parsedTsDate}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'json' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => formatJson(true)}
                className="rounded-xl bg-accent px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                美化格式化
              </button>
              <button
                type="button"
                onClick={() => formatJson(false)}
                className="rounded-xl border border-zinc-200 px-3.5 py-1.5 text-xs text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
              >
                压缩成一行
              </button>
              <button
                type="button"
                onClick={() => copyText(jsonText, '已复制 JSON')}
                className="rounded-xl border border-zinc-200 px-3.5 py-1.5 text-xs text-zinc-600 hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
              >
                复制结果
              </button>
            </div>
            {jsonErr && (
              <p className="font-mono text-xs text-rose-500">{jsonErr}</p>
            )}
            <textarea
              rows={9}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs leading-relaxed outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        )}

        {tab === 'count' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/75 py-3 dark:border-zinc-800 dark:bg-zinc-800/40">
                <div className="font-mono text-xl font-bold text-accent tabular-nums">
                  {cnChars}
                </div>
                <div className="text-[11px] text-zinc-400">中文字数</div>
              </div>
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/75 py-3 dark:border-zinc-800 dark:bg-zinc-800/40">
                <div className="font-mono text-xl font-bold text-zinc-800 tabular-nums dark:text-zinc-100">
                  {enWords}
                </div>
                <div className="text-[11px] text-zinc-400">英文/数字词</div>
              </div>
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/75 py-3 dark:border-zinc-800 dark:bg-zinc-800/40">
                <div className="font-mono text-xl font-bold text-zinc-800 tabular-nums dark:text-zinc-100">
                  {sampleText.trim() ? `${readMins} min` : '0 min'}
                </div>
                <div className="text-[11px] text-zinc-400">预计阅读</div>
              </div>
            </div>
            <textarea
              rows={7}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              placeholder="在此粘贴文章或 Markdown 正文，即时统计字数与阅读时长..."
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed outline-none focus:border-accent dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        )}

        {tab === 'wheel' && <DecisionWheelTool />}
        {tab === 'wallpaper' && <WallpaperStudioTool />}
      </SpotlightCard>

      <div className="mt-12 flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/graph" className="transition hover:text-accent">
          ← 数字花园星图
        </Link>
        <Link href="/" className="transition hover:text-accent">
          回到首页 →
        </Link>
      </div>
    </div>
  )
}
