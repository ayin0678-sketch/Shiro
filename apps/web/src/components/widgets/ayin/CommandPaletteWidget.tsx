'use client'

import clsx from 'clsx'
import { useTheme } from 'next-themes'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { usePathname, useRouter } from '~/i18n/navigation'

import {
  IconAward,
  IconBookmark,
  IconClock,
  IconCloudRain,
  IconContrast,
  IconDisc,
  IconExternal,
  IconEyeOff,
  IconFeather,
  IconFilm,
  IconGamepad,
  IconHeart,
  IconHome,
  IconImage,
  IconLayers,
  IconLink,
  IconMail,
  IconMapPin,
  IconMoon,
  IconMusic,
  IconNotepad,
  IconPalette,
  IconPaw,
  IconPen,
  IconRefresh,
  IconRss,
  IconShare,
  IconShuffle,
  IconSkipNext,
  IconSparkles,
  IconSun,
  IconTarget,
  IconTerminal,
  IconTextSize,
  IconTimer,
  IconType,
  IconVolume,
  IconZap,
} from './AyinIcons'

type SiteStyle = 'shiro' | 'paper' | 'ink' | 'swiss'

const STYLE_ORDER: SiteStyle[] = ['shiro', 'paper', 'ink', 'swiss']
const STYLE_LABELS: Record<SiteStyle, string> = {
  shiro: 'Shiro 清透',
  paper: '暖纸手账',
  ink: '水墨枝桠',
  swiss: '瑞士极简',
}

interface CommandItem {
  id: string
  group: '页面导航' | '视觉与主题' | '音乐与桌宠'
  title: string
  subtitle: string
  keywords: string
  icon: ReactNode
  run: () => void
}

export const CommandPaletteWidget = () => {
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [toastMsg, setToastMsg] = useState('')
  const [readerFont, setReaderFont] = useState<'sans' | 'serif'>('sans')
  const [readerSize, setReaderSize] = useState<'md' | 'lg' | 'xl'>('md')
  const [siteStyle, setSiteStyle] = useState<SiteStyle>('shiro')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const showToast = (msg: string) => {
    setToastMsg(msg)
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev))
    }, 2200)
  }

  useEffect(() => {
    try {
      const f = localStorage.getItem('ayin-reader-font')
      if (f === 'serif' || f === 'sans') {
        setReaderFont(f)
        document.documentElement.setAttribute('data-ayin-font', f)
      }
      const s = localStorage.getItem('ayin-reader-fontsize')
      if (s === 'md' || s === 'lg' || s === 'xl') {
        setReaderSize(s)
        document.documentElement.setAttribute('data-ayin-fontsize', s)
      }
      const st = localStorage.getItem('ayin-site-style') as SiteStyle | null
      if (st && STYLE_ORDER.includes(st)) {
        setSiteStyle(st)
        document.documentElement.setAttribute('data-ayin-style', st)
      }
    } catch {}
  }, [])

  useEffect(() => {
    const onStyleCycle = () => {
      setSiteStyle((prev) => {
        const next =
          STYLE_ORDER[(STYLE_ORDER.indexOf(prev) + 1) % STYLE_ORDER.length]
        document.documentElement.setAttribute('data-ayin-style', next)
        try {
          localStorage.setItem('ayin-site-style', next)
        } catch {}
        showToast(`全站风格已切换 · ${STYLE_LABELS[next]}`)
        return next
      })
    }

    const onRandomWander = () => {
      const routes = [
        '/posts',
        '/notes',
        '/now',
        '/gallery',
        '/shelf',
        '/letter',
        '/guestbook',
        '/footprints',
        '/arcade',
        '/graph',
        '/tools',
        '/radar',
        '/focus',
        '/bookmarks',
        '/achievements',
        '/uses',
        '/timeline',
        '/friends',
      ]
      const pool = routes.filter((r) => r !== pathname)
      const target = pool[Math.floor(Math.random() * pool.length)] || '/gallery'
      showToast('正在随机漫游...')
      router.push(target)
    }

    const onToast = (e: Event) => {
      const msg = String((e as CustomEvent).detail || '').trim()
      if (msg) showToast(msg)
    }

    window.addEventListener('ayin:style-cycle', onStyleCycle)
    window.addEventListener('ayin:random-wander', onRandomWander)
    window.addEventListener('ayin:toast', onToast)
    return () => {
      window.removeEventListener('ayin:style-cycle', onStyleCycle)
      window.removeEventListener('ayin:random-wander', onRandomWander)
      window.removeEventListener('ayin:toast', onToast)
    }
  }, [pathname, router])

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: 'nav-home',
        group: '页面导航',
        title: '回到首页',
        subtitle: '主页壁纸与现代 Bento 仪表盘',
        keywords: 'home index 首页 主页',
        icon: <IconHome className="size-4" />,
        run: () => router.push('/'),
      },
      {
        id: 'nav-posts',
        group: '页面导航',
        title: '文稿列表',
        subtitle: '浏览全部技术与生活长文',
        keywords: 'posts articles 文稿 文章',
        icon: <IconPen className="size-4" />,
        run: () => router.push('/posts'),
      },
      {
        id: 'nav-notes',
        group: '页面导航',
        title: '手记随笔',
        subtitle: '日常碎碎念与生活日记',
        keywords: 'notes diary 手记 日记',
        icon: <IconSparkles className="size-4" />,
        run: () => router.push('/notes'),
      },
      {
        id: 'nav-now',
        group: '页面导航',
        title: '此时此刻（/now）',
        subtitle: '最近在做、正在读、追番与近期小目标清单',
        keywords: 'now status current focus 此时此刻 近况 状态',
        icon: <IconClock className="size-4" />,
        run: () => router.push('/now'),
      },
      {
        id: 'nav-gallery',
        group: '页面导航',
        title: '光影画廊',
        subtitle: '壁纸灵感墙 · 点击放大或一键设为首页壁纸',
        keywords: 'gallery photos wallpapers 画廊 相册 壁纸',
        icon: <IconImage className="size-4" />,
        run: () => router.push('/gallery'),
      },
      {
        id: 'nav-shelf',
        group: '页面导航',
        title: '书影音阁（Media Shelf）',
        subtitle: '番剧、电影与书架档案 · 支持随机盲盒与本地记录',
        keywords: 'shelf anime movie book bangumi 书影音 番剧 电影 书架',
        icon: <IconFilm className="size-4" />,
        run: () => router.push('/shelf'),
      },
      {
        id: 'nav-letter',
        group: '页面导航',
        title: '岁月信箱 · 时间胶囊',
        subtitle: '3D 火漆信封与倒计时解封 · 写给未来的自己',
        keywords: 'letter capsule time mail 岁月 信箱 时间胶囊 信件',
        icon: <IconMail className="size-4" />,
        run: () => router.push('/letter'),
      },
      {
        id: 'nav-guestbook',
        group: '页面导航',
        title: '墨迹签名板 · 手绘留言墙',
        subtitle: '留下一笔手绘涂鸦或路过短笺',
        keywords: 'guestbook draw sign sketch 留言 签名 涂鸦 墨迹',
        icon: <IconFeather className="size-4" />,
        run: () => router.push('/guestbook'),
      },
      {
        id: 'nav-footprints',
        group: '页面导航',
        title: '山海足迹地图（Footprints）',
        subtitle: '走过的城市坐标、航线轨迹与远方心愿清单',
        keywords: 'footprints map travel city 足迹 地图 旅行 城市',
        icon: <IconMapPin className="size-4" />,
        run: () => router.push('/footprints'),
      },
      {
        id: 'nav-arcade',
        group: '页面导航',
        title: '极简摸鱼游戏厅（Arcade）',
        subtitle: '内置 2048 数字合成与星光贪吃蛇 · 同步主题色',
        keywords: 'arcade game 2048 snake play 游戏 摸鱼 贪吃蛇',
        icon: <IconGamepad className="size-4" />,
        run: () => router.push('/arcade'),
      },
      {
        id: 'nav-graph',
        group: '页面导航',
        title: '数字花园星图（Knowledge Graph）',
        subtitle: '交互式物理弹簧星座导航 · 拖拽与点击跃迁',
        keywords: 'graph obsidian quartz map 星图 图谱 关系 导航',
        icon: <IconSparkles className="size-4" />,
        run: () => router.push('/graph'),
      },
      {
        id: 'nav-tools',
        group: '页面导航',
        title: '极简随身工具箱（Tools）',
        subtitle: '零广告二维码、色彩换算、时间戳、JSON 与字数统计',
        keywords: 'tools qr json timestamp color 工具 二维码 颜色 时间戳',
        icon: <IconTerminal className="size-4" />,
        run: () => router.push('/tools'),
      },
      {
        id: 'nav-radar',
        group: '页面导航',
        title: '独立博客电波（RSS Radar）',
        subtitle: '友链朋友圈实时 RSS 早报 · 支持添加自定义 RSS 订阅',
        keywords: 'radar rss feed indieweb friends 电波 订阅 友链 朋友圈',
        icon: <IconRss className="size-4" />,
        run: () => router.push('/radar'),
      },
      {
        id: 'nav-focus',
        group: '页面导航',
        title: '禅意云端自习室（/focus）',
        subtitle: '大字号专注计时器、氛围背景、白噪音联动与自习任务清单',
        keywords: 'focus study room pomodoro timer 自习室 专注 番茄钟 心流',
        icon: <IconTimer className="size-4" />,
        run: () => router.push('/focus'),
      },
      {
        id: 'nav-achievements',
        group: '页面导航',
        title: '成就徽章馆',
        subtitle: '零成本建站、图床迁徙与数字花园里程碑证书',
        keywords: 'achievements badges medals 成就 徽章 里程碑',
        icon: <IconAward className="size-4" />,
        run: () => router.push('/achievements'),
      },
      {
        id: 'nav-bookmarks',
        group: '页面导航',
        title: '灵感书签库（Bookmarks）',
        subtitle: '精选独立博客、设计工程参考与零成本云端导航',
        keywords: 'bookmarks links tools 书签 导航 工具 收藏',
        icon: <IconBookmark className="size-4" />,
        run: () => router.push('/bookmarks'),
      },
      {
        id: 'nav-uses',
        group: '页面导航',
        title: '装备与技术栈（Uses）',
        subtitle: '常用软硬件工具与本站 0 元云架构清单',
        keywords: 'uses gear setup stack 装备 清单 好物',
        icon: <IconLayers className="size-4" />,
        run: () => router.push('/uses'),
      },
      {
        id: 'nav-timeline',
        group: '页面导航',
        title: '时光时间线',
        subtitle: '按年份回顾所有文章与手记',
        keywords: 'timeline history 时间线 归档',
        icon: <IconClock className="size-4" />,
        run: () => router.push('/timeline'),
      },
      {
        id: 'nav-friends',
        group: '页面导航',
        title: '友人帐',
        subtitle: '看看有趣的朋友们',
        keywords: 'friends links 友链 朋友',
        icon: <IconHeart className="size-4" />,
        run: () => router.push('/friends'),
      },
      {
        id: 'random-wander',
        group: '页面导航',
        title: '手气不错：随机漫游站内页面',
        subtitle: '在文章、画廊、书影音、岁月信箱与成就馆之间随机传送',
        keywords: 'random lucky wander 随机 漫游 探索',
        icon: <IconShuffle className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:random-wander')),
      },
      {
        id: 'share-poster',
        group: '页面导航',
        title: '生成当前页面杂志风分享海报',
        subtitle: '一键导出高清 PNG 分享卡片（支持白/暖纸/暗夜三主题）',
        keywords: 'poster share card image 海报 分享 卡片 导出',
        icon: <IconShare className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:poster-open')),
      },
      {
        id: 'copy-url',
        group: '页面导航',
        title: '复制当前页面分享链接',
        subtitle: '一键复制地址栏 URL 分享给朋友',
        keywords: 'copy share link url 复制 分享 链接',
        icon: <IconLink className="size-4" />,
        run: () => {
          void navigator.clipboard
            ?.writeText(window.location.href)
            .then(() => showToast('已复制当前页面链接'))
            .catch(() => {})
        },
      },
      {
        id: 'nav-admin',
        group: '页面导航',
        title: '打开 Mix Space 后台',
        subtitle: '前往 api.ayin123.online 管理文章与配置',
        keywords: 'admin dashboard 后台 管理',
        icon: <IconExternal className="size-4" />,
        run: () =>
          window.open(
            'https://api.ayin123.online/proxy/qaqdmin',
            '_blank',
            'noopener,noreferrer',
          ),
      },
      {
        id: 'theme-toggle',
        group: '视觉与主题',
        title:
          resolvedTheme === 'dark'
            ? '切换到浅色纸张模式（涟漪 · D）'
            : '切换到深色暗夜模式（涟漪 · D）',
        subtitle: '圆形扩散 View Transition 丝滑切换全站明暗主题',
        keywords: 'theme dark light ripple 主题 深色 浅色 暗黑 涟漪',
        icon:
          resolvedTheme === 'dark' ? (
            <IconSun className="size-4" />
          ) : (
            <IconMoon className="size-4" />
          ),
        run: () => window.dispatchEvent(new CustomEvent('ayin:theme-ripple')),
      },
      {
        id: 'standby-clock',
        group: '视觉与主题',
        title: '桌搭屏保：进入「全屏翻页时钟 StandBy」(F)',
        subtitle: 'OLED 暗夜 / 暖纸浅色 · 实时天气与音乐播控',
        keywords: 'standby flip clock screensaver 屏保 时钟 翻页 桌搭',
        icon: <IconClock className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:standby-toggle')),
      },
      {
        id: 'theme-studio',
        group: '视觉与主题',
        title: '打开「外观与阅读工坊」',
        subtitle: '5 款主题强调色 · 4 套风格 · 字号字体 · 禅阅读模式',
        keywords: 'studio accent color theme customizer 外观 工坊 主题色 配色 禅模式',
        icon: <IconPalette className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:studio-toggle')),
      },
      {
        id: 'zen-reading',
        group: '视觉与主题',
        title: '专注阅读：开启 / 退出「禅模式 (Zen)」',
        subtitle: '隐藏导航栏与悬浮装饰，享受纯粹沉浸阅读',
        keywords: 'zen focus reading minimal 禅 专注 沉浸 隐藏',
        icon: <IconEyeOff className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:zen-toggle')),
      },
      {
        id: 'site-style',
        group: '视觉与主题',
        title: `全站气质风格：当前「${STYLE_LABELS[siteStyle]}」（点击切换）`,
        subtitle: '在 Shiro 清透 / 暖纸手账 / 水墨枝桠 / 瑞士极简间无缝切换',
        keywords: 'style paper swiss ink plum 风格 暖纸 手账 水墨 瑞士 换肤',
        icon: <IconPalette className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:style-cycle')),
      },
      {
        id: 'wallpaper-next',
        group: '视觉与主题',
        title: '切换下一张首页壁纸',
        subtitle: '在 4 张二次元风景壁纸间即时轮换',
        keywords: 'wallpaper next 壁纸 换图',
        icon: <IconRefresh className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:wallpaper-next')),
      },
      {
        id: 'wallpaper-toggle',
        group: '视觉与主题',
        title: '切换「氛围壁纸 ↔ 极简纸张风」',
        subtitle: '一键隐藏或恢复首页全宽壁纸背景',
        keywords: 'wallpaper paper minimal 极简 纯白 纸张',
        icon: <IconContrast className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:wallpaper-toggle')),
      },
      {
        id: 'reader-font',
        group: '视觉与主题',
        title:
          readerFont === 'sans'
            ? '阅读排版：切换为「衬线书卷体 (Serif)」'
            : '阅读排版：切换为「现代黑体 (Sans)」',
        subtitle: '类余白杂志阅读体验 · 实时改变文章字体风格',
        keywords: 'font serif sans typography 字体 衬线 黑体 排版 阅读',
        icon: <IconType className="size-4" />,
        run: () => {
          const next = readerFont === 'sans' ? 'serif' : 'sans'
          setReaderFont(next)
          document.documentElement.setAttribute('data-ayin-font', next)
          try {
            localStorage.setItem('ayin-reader-font', next)
          } catch {}
        },
      },
      {
        id: 'reader-size',
        group: '视觉与主题',
        title: `阅读字号：当前「${readerSize === 'md' ? '标准' : readerSize === 'lg' ? '舒适偏大' : '护眼大号'}」（点击切换）`,
        subtitle: '在标准 / 舒适偏大 / 护眼大号三档之间循环切换',
        keywords: 'size fontsize reading 字号 大小 护眼 排版',
        icon: <IconTextSize className="size-4" />,
        run: () => {
          const next: 'md' | 'lg' | 'xl' =
            readerSize === 'md' ? 'lg' : readerSize === 'lg' ? 'xl' : 'md'
          setReaderSize(next)
          document.documentElement.setAttribute('data-ayin-fontsize', next)
          try {
            localStorage.setItem('ayin-reader-fontsize', next)
          } catch {}
        },
      },
      {
        id: 'focus-pomodoro',
        group: '音乐与桌宠',
        title: '专注工具：打开 / 关闭「番茄专注钟」',
        subtitle: '25分钟专注 / 5分钟小憩 · 搭配轻音乐沉浸创作',
        keywords: 'pomodoro timer focus 番茄 专注 计时器',
        icon: <IconTimer className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:pomodoro-toggle')),
      },
      {
        id: 'ambient-mixer',
        group: '音乐与桌宠',
        title: '伴读声景：打开 / 关闭「环境白噪音混音台」',
        subtitle: '细雨 / 海风 / 暖棕专注 / 壁炉微声 · 零外链纯合成',
        keywords: 'ambient rain noise sound 白噪音 雨声 助眠 专注',
        icon: <IconCloudRain className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:ambient-toggle')),
      },
      {
        id: 'scratchpad-open',
        group: '音乐与桌宠',
        title: '灵感草稿纸：打开 / 关闭侧边便签 (N)',
        subtitle: '随时记录文章灵感、代码片段并一键导出 .md',
        keywords: 'scratchpad draft memo note markdown 草稿 便签 笔记 灵感',
        icon: <IconNotepad className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:scratchpad-toggle')),
      },
      {
        id: 'omikuji-draw',
        group: '音乐与桌宠',
        title: '今日御神签 · 赛博抽签 (O)',
        subtitle: '抽取今日专属二次元签诗与宜忌，支持生成运势海报',
        keywords: 'omikuji fortune luck draw 御神签 运势 抽签 签筒',
        icon: <IconSparkles className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:omikuji-open')),
      },
      {
        id: 'shortcuts-help',
        group: '页面导航',
        title: '全站快捷键总览 (?)',
        subtitle: '查看 Ctrl+J / ~ / O / G+T / Konami 隐藏彩蛋速查表',
        keywords: 'shortcuts keys help hotkeys 快捷键 帮助 彩蛋',
        icon: <IconSparkles className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:shortcuts-open')),
      },
      {
        id: 'click-sparkle',
        group: '视觉与主题',
        title: '交互微光：开关「点击主题色星光涟漪」',
        subtitle: '点击页面时绽放极轻量的当前主题色微光粒子',
        keywords: 'sparkle click ripple particle 微光 点击 特效 粒子',
        icon: <IconSparkles className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:sparkle-toggle')),
      },
      {
        id: 'open-terminal',
        group: '音乐与桌宠',
        title: '极客彩蛋：打开「交互式终端 CLI」(~)',
        subtitle: '输入 neofetch / ls / cd / accent / pet 用命令行逛博客',
        keywords: 'terminal cli shell zsh neofetch 终端 命令行 极客',
        icon: <IconTerminal className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:terminal-toggle')),
      },
      {
        id: 'tactile-sound',
        group: '音乐与桌宠',
        title: '交互触感：开关「有机微音效」',
        subtitle: '纯 Web Audio 合成轻盈按键微响（默认关闭，随时开关）',
        keywords: 'sound click tactile audio 音效 触感 点击 声音',
        icon: <IconVolume className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:sound-toggle')),
      },
      {
        id: 'music-vinyl',
        group: '音乐与桌宠',
        title: '音乐：进入「黑胶沉浸听歌室」(V)',
        subtitle: '全屏旋转黑胶、唱针与多行可点击跳转滚动 LRC 歌词',
        keywords: 'vinyl lyrics studio player 黑胶 歌词 听歌室 沉浸',
        icon: <IconDisc className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:vinyl-open')),
      },
      {
        id: 'music-toggle',
        group: '音乐与桌宠',
        title: '音乐：播放 / 暂停',
        subtitle: '控制左下角悬浮音乐播放器',
        keywords: 'music play pause 音乐 播放 暂停',
        icon: <IconMusic className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:music-toggle')),
      },
      {
        id: 'music-next',
        group: '音乐与桌宠',
        title: '音乐：切换下一首',
        subtitle: '切到歌单里的下一首轻音乐',
        keywords: 'music next 切歌 下一首',
        icon: <IconSkipNext className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:music-next')),
      },
      {
        id: 'pet-run',
        group: '音乐与桌宠',
        title: '桌宠：切换「小跑冲刺」姿态',
        subtitle: '让猫耳桌宠元气冲刺跑起来',
        keywords: 'pet run 桌宠 小跑 奔跑',
        icon: <IconZap className="size-4" />,
        run: () =>
          window.dispatchEvent(
            new CustomEvent('ayin:pet-motion', { detail: 'run' }),
          ),
      },
      {
        id: 'pet-sleep',
        group: '音乐与桌宠',
        title: '桌宠：切换「坐地休息」姿态',
        subtitle: '让猫耳桌宠乖巧坐下打个盹',
        keywords: 'pet sleep rest 桌宠 休息 睡觉',
        icon: <IconPaw className="size-4" />,
        run: () =>
          window.dispatchEvent(
            new CustomEvent('ayin:pet-motion', { detail: 'sleep' }),
          ),
      },
      {
        id: 'pet-follow',
        group: '音乐与桌宠',
        title: '桌宠：开关「跟随鼠标跑动」',
        subtitle: '让猫耳桌宠全屏追着你的光标玩',
        keywords: 'pet follow mouse 桌宠 跟随 鼠标',
        icon: <IconTarget className="size-4" />,
        run: () => window.dispatchEvent(new CustomEvent('ayin:pet-follow')),
      },
      {
        id: 'pet-hide',
        group: '音乐与桌宠',
        title: '桌宠：收起 / 唤出',
        subtitle: '在桌面角色与小圆球之间切换',
        keywords: 'pet hide show 桌宠 收起 隐藏 唤出',
        icon: <IconEyeOff className="size-4" />,
        run: () =>
          window.dispatchEvent(new CustomEvent('ayin:pet-toggle-hide')),
      },
    ],
    [readerFont, readerSize, resolvedTheme, router, siteStyle],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q),
    )
  }, [commands, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query, open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setOpen((v) => !v)
        return
      }
      if (!open) return
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) =>
          filtered.length ? (i + 1) % filtered.length : 0,
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        )
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].run()
        setOpen(false)
        setQuery('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, filtered, selectedIndex])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const groups = ['页面导航', '视觉与主题', '音乐与桌宠'] as const
  const trimmedQuery = query.trim()

  const webEngines = [
    {
      name: 'GitHub',
      url: (q: string) =>
        `https://github.com/search?q=${encodeURIComponent(q)}`,
    },
    {
      name: 'Bilibili',
      url: (q: string) =>
        `https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`,
    },
    {
      name: 'Google',
      url: (q: string) =>
        `https://www.google.com/search?q=${encodeURIComponent(q)}`,
    },
    {
      name: '必应',
      url: (q: string) =>
        `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
    },
  ]

  return (
    <>
      {toastMsg && (
        <div className="fixed top-20 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-accent/35 bg-white/92 px-4 py-1.5 text-xs font-medium text-zinc-800 shadow-lg backdrop-blur-md dark:bg-zinc-900/92 dark:text-zinc-100">
          {toastMsg}
        </div>
      )}

      {/* Ultra-minimal floating shortcut chip (desktop only; mobile uses MobileBottomDock) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="快捷命令面板 (Ctrl + J)"
        aria-label="打开快捷命令面板"
        className="fixed bottom-[4.35rem] left-4 z-40 hidden h-7 items-center gap-1.5 rounded-full border border-zinc-200/75 bg-white/75 px-2.5 text-[10.5px] font-medium text-zinc-500 shadow-sm backdrop-blur-md transition hover:border-accent/60 hover:bg-white hover:text-accent md:inline-flex dark:border-zinc-700/75 dark:bg-zinc-900/75 dark:text-zinc-400 dark:hover:bg-zinc-900"
      >
        <IconSparkles className="size-3 text-accent" />
        <span className="hidden sm:inline">控制台</span>
        <kbd className="rounded bg-zinc-100/90 px-1 py-0.5 font-mono text-[9.5px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          Ctrl+J
        </kbd>
      </button>

      {/* Command Palette Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-zinc-950/35 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="快捷命令面板"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200/90 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
          >
            {/* Search Header */}
            <div className="flex items-center gap-2.5 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
              <IconSparkles className="size-4 shrink-0 text-accent" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入指令或页面名称...（如：风格、白噪音、画廊、书影音）"
                className="w-full bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
              />
              <kbd className="shrink-0 rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 dark:border-zinc-700">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 && !trimmedQuery ? (
                <div className="py-10 text-center text-xs text-zinc-400">
                  没有找到匹配的指令
                </div>
              ) : (
                <>
                  {groups.map((groupName) => {
                    const groupItems = filtered.filter(
                      (c) => c.group === groupName,
                    )
                    if (groupItems.length === 0) return null
                    return (
                      <div key={groupName} className="mb-2 last:mb-0">
                        <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-zinc-400">
                          {groupName}
                        </div>
                        {groupItems.map((item) => {
                          const globalIdx = filtered.indexOf(item)
                          const isSelected = globalIdx === selectedIndex
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setSelectedIndex(globalIdx)}
                              onClick={() => {
                                item.run()
                                setOpen(false)
                                setQuery('')
                              }}
                              className={clsx(
                                'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition',
                                isSelected
                                  ? 'bg-accent/12 text-accent'
                                  : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-200 dark:hover:bg-zinc-800/70',
                              )}
                            >
                              <span
                                className={clsx(
                                  'flex size-7 shrink-0 items-center justify-center rounded-lg border text-xs',
                                  isSelected
                                    ? 'border-accent/35 bg-accent/10 text-accent'
                                    : 'border-zinc-200/80 bg-white/90 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
                                )}
                              >
                                {item.icon}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-medium">
                                  {item.title}
                                </span>
                                <span className="block truncate text-[11px] opacity-65">
                                  {item.subtitle}
                                </span>
                              </span>
                              {isSelected && (
                                <kbd className="shrink-0 rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] text-accent">
                                  ↵
                                </kbd>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}

                  {/* imsyy/home-inspired Multi-Engine Web Quick Search */}
                  {trimmedQuery && (
                    <div className="mt-2 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                      <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-zinc-400">
                        全网聚合快搜 · “{trimmedQuery}”
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 px-1.5 pt-1 sm:grid-cols-4">
                        {webEngines.map((eng) => (
                          <button
                            key={eng.name}
                            type="button"
                            onClick={() => {
                              window.open(
                                eng.url(trimmedQuery),
                                '_blank',
                                'noopener,noreferrer',
                              )
                              setOpen(false)
                              setQuery('')
                            }}
                            className="flex items-center justify-center gap-1 rounded-xl border border-zinc-200/80 bg-zinc-50/80 py-2 text-xs font-medium text-zinc-600 transition hover:border-accent hover:text-accent dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300"
                          >
                            <span>{eng.name}</span>
                            <IconExternal className="size-3 opacity-60" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/70 px-4 py-2 text-[10px] text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/40">
              <span>↑↓ 选择 · Enter 执行 · Ctrl+K 搜文章</span>
              <span>ayin Command Deck</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
