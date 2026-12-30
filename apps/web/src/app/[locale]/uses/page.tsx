'use client'

import {
  IconCloud,
  IconGitCommit,
  IconHeadphones,
  IconTerminal,
} from '~/components/widgets/ayin/AyinIcons'
import { HoloIdCard } from '~/components/widgets/ayin/HoloIdCard'
import { SiteStatsSection } from '~/components/widgets/ayin/SiteStatsSection'
import { SpotlightCard } from '~/components/widgets/ayin/SpotlightCard'
import { Link } from '~/i18n/navigation'

interface UseItem {
  name: string
  category: string
  description: string
  badge?: string
}

const CLOUD_STACK: UseItem[] = [
  {
    name: 'Vercel Hobby',
    category: '前端托管',
    badge: '¥0 / 月',
    description:
      '承载定制版 Innei/Shiro（Next.js 16 + Tailwind CSS v4），全球边缘节点秒级部署。',
  },
  {
    name: 'Render Web Service + Key Value',
    category: '后端与缓存',
    badge: '¥0 / 月',
    description:
      '新加坡节点运行 Mix Space Core v10 容器与内网兼容 Redis 缓存，配合定时保活全天候在线。',
  },
  {
    name: 'MongoDB Atlas M0',
    category: '云数据库',
    badge: '512MB 免费',
    description:
      'AWS 新加坡托管副本集，稳定保存全部文章、手记、评论与站点配置。',
  },
  {
    name: 'Cloudflare + Spaceship',
    category: '域名与加速',
    badge: '国内直连',
    description:
      'Cloudflare 免费版全链路 HTTPS 代理与 DNS 解析，彻底绕开默认域名在国内的阻断。',
  },
]

const DEV_TOOLS: UseItem[] = [
  {
    name: 'Next.js & React 19',
    category: '主力框架',
    description: '现代 App Router 服务端与客户端混合渲染，极速首屏与流畅过渡。',
  },
  {
    name: 'TypeScript & Tailwind CSS',
    category: '工程体验',
    description: '强类型约束加原子化样式，快速打磨细腻的毛玻璃与暗黑模式细节。',
  },
  {
    name: 'GitHub Actions',
    category: '自动化运维',
    description: '公开仓库永久免费定时任务，自动保活后端并维护每周心跳提交。',
  },
  {
    name: 'Mix Space Core',
    category: '内容后台',
    description: '前后端分离的现代化个人空间后端，支持 Markdown 扩展、手记与实时推送。',
  },
]

const DESK_GEAR: UseItem[] = [
  {
    name: '主力开发终端',
    category: '核心生产力',
    description: '保持简洁桌面与高效快捷键流，专注写代码与记录灵感。',
  },
  {
    name: '降噪耳机 × Lo-Fi 歌单',
    category: '沉浸氛围',
    description: '戴上耳机进入心流，搭配左下角常驻轻音乐播放器刚刚好。',
  },
  {
    name: '数字花园理念',
    category: '写作习惯',
    description: '不追求完美长文，把日常折腾、踩坑笔记和生活碎片都一点点沉淀下来。',
  },
]

const CHANGELOG = [
  {
    version: 'v3.8',
    date: '2026.12.30',
    title: '极光胶片壁纸工坊、纪念日倒数墙与移动端桌宠防误触安全区',
    desc: '/tools 新增纯前端日系极光与胶片颗粒壁纸工坊（支持 1080P 电脑/手机竖屏 PNG 导出及一键直设首页壁纸）；/letter 新增纪念日正数/倒数里程碑卡片墙；精修移动端猫耳桌宠漫步安全区，彻底告别与底部音乐胶囊误触重叠。',
  },
  {
    version: 'v3.7',
    date: '2026.12.30',
    title: '禅意云端自习室 /focus、水墨涟漪许愿池、禅意打字机、金句剪报本与手机端底部导航坞',
    desc: '新增专属沉浸自习室 /focus（25/45/60m 计时+今日专注统计+三套氛围背景+自习清单）；/guestbook 新增物理扩散水墨涟漪与锦鲤许愿池；/arcade 上线 Monkeytype 风格禅意打字机（WPM+机械轴键声）；划词浮窗打通按 N 键查看的阅读金句剪报本并支持导出 .md；新增仅移动端显示的原生感毛玻璃底部导航坞。',
  },
  {
    version: 'v3.6',
    date: '2026.12.30',
    title: '物理音效决策转盘、16×16 像素画工坊、轻语弹幕轨、人生愿望清单与公开数据看板',
    desc: '/tools 新增带 Web Audio 拨片音效的决策转盘；/arcade 新增支持镜像画笔与高清 PNG 导出的 16×16 像素画工坊并消除 2048 刷新水合警告；/guestbook 上线可开关轻语弹幕轨；/now 新增分类人生愿望清单；本页新增实时连接 Mix Space 的数字花园公开数据看板。',
  },
  {
    version: 'v3.5',
    date: '2026.12.30',
    title: '立体书脊书架、赛博木鱼与 13 键八音盒、全站天象粒子与自由便签软木板',
    desc: '/shelf 上线悬停轻抽的立体书脊书架视图；/arcade 新增极简赛博木鱼（Web Audio 敲击声+功德飘字）与可键盘弹奏 13 键八音盒；外观工坊接入樱瓣/细雨/飘雪/流星氛围天象引擎并支持同步本地实时天气；/guestbook 新增自由拖拽便签贴纸软木板。',
  },
  {
    version: 'v3.4',
    date: '2026.12.30',
    title: '融合 makicat-blog × spring_blogs：折纸飞机、翻页画册五色板、游戏 UID、3D 翻转名片与页脚探头',
    desc: '首页新增可点击接住的折纸飞机彩蛋与 23:00–05:00 深夜关怀徽章；/gallery 上线网格/拍立得/实体双页翻页画册三视图与灯箱实时五色板取色；/shelf 新增二游 04:00 日常/周本倒计时与一键复制游戏 UID 名片；/uses 3D 全息名片升级正反 180° 翻转；滚至页脚底端触发猫耳桌宠边缘探头彩蛋。',
  },
  {
    version: 'v3.3',
    date: '2026.12.30',
    title: '明暗圆形涟漪转场、黑胶 36 段音频频谱、场景感知桌宠与 IndieWeb 88×31 徽章墙',
    desc: '借鉴 Antfu × Emil Kowalski 打造按 D 键/右键/工坊触发的 View Transition 圆形扩散明暗切肤；黑胶听歌室底部加入 36 段主题色实时音频频谱舞台；猫耳桌宠升级场景感知对话与文章完读打气奖励；/bookmarks 新增 IndieWeb 88×31 复古像素徽章墙与一键友链代码复制。',
  },
  {
    version: 'v3.2',
    date: '2026.12.30',
    title: 'SPlayer 沉浸黑胶听歌室、独立博客电波 /radar、定制高清头像与页脚焕新',
    desc: '按 V 或点击胶囊黑胶图标进入全屏动态模糊黑胶听歌室（旋转唱片、联动唱针与可点击跳转的多行滚动 LRC 歌词）；新增 /radar 独立博客 RSS 聚合早报与老友归来轻问候胶囊；同步上线定制二次元清透头像并重构专属底部页脚导航。',
  },
  {
    version: 'v3.1',
    date: '2026.12.30',
    title: 'Quartz 星图导航、随身工具箱、流光微边框与全网聚合快搜',
    desc: '上线 /graph 物理弹簧星座知识图谱与 /tools 零广告随身工具箱；首页加入 Solitude 即刻手记轮播条、Magic UI 1px 主题色流光边框与悬停字符解码；Ctrl+J 接入全网多引擎快搜，分享面板支持手机扫码续读 QR。',
  },
  {
    version: 'v3.0',
    date: '2026.12.30',
    title: 'v3.0 里程碑：StandBy 翻页屏保、桌宠亲密度养成与全站数据备份',
    desc: '按 F 进入 Apple StandBy / Fliqlo 极简全屏翻页时钟屏保；猫耳桌宠上线亲密度等级、摸摸头与喂小鱼干互动；外观工坊新增昼夜自动明暗与全站个人数据一键 JSON 备份恢复。',
  },
  {
    version: 'v2.9',
    date: '2026.12.29',
    title: '极简摸鱼游戏厅 /arcade、桌面悬浮歌词条与侧边灵感草稿纸',
    desc: '上线 /arcade（2048 合成 & 星光贪吃蛇）、给多音源音乐胶囊增加网易云同款底部悬浮桌面歌词开关、新增按 N 呼出的侧边 Markdown 灵感草稿纸。',
  },
  {
    version: 'v2.8',
    date: '2026.12.29',
    title: '今日御神签、快捷键总览、阅读进度环与 4-2-4 呼吸放松',
    desc: '上线日系赛博「今日御神签」并打通海报生成、按 ? 呼出快捷键速查与 Konami 烟花彩蛋、新增左下角圆形阅读进度回顶环、点击微光涟漪及番茄钟呼吸放松模式。',
  },
  {
    version: 'v2.7',
    date: '2026.12.29',
    title: '二次元经典主题大融合（Fuwari / Sakurairo / AnZhiYu / Mizuki）',
    desc: '引入 Fuwari 360° OKLCH 自由色相环、樱花浮梦与星夜幻境氛围、AnZhiYu 极简毛玻璃自定义右键菜单、首页聚焦三联二次元橱窗及实时 Hitokoto 动漫一言。',
  },
  {
    version: 'v2.6',
    date: '2026.12.29',
    title: '交互式终端 CLI、山海足迹地图、划词金句与 3D 镭射名片',
    desc: '按 ~ 键呼出全栈交互命令行，新增 /footprints 足迹航线图、划词引用/锚点/金句海报浮窗，以及本页顶部的 3D 全息数字名片。',
  },
  {
    version: 'v2.5',
    date: '2026.12.29',
    title: '外观与阅读工坊、无干扰禅模式与 /now 此时此刻',
    desc: '支持 5 款实时全站主题强调色与卡片光晕联动、4 套气质风格直选、无干扰禅阅读模式及可编辑 /now 生活近况专页。',
  },
  {
    version: 'v2.4',
    date: '2026.12.29',
    title: '触感微音效、灵感书签库与建站日志',
    desc: '引入纯 Web Audio 有机随机音高点击反馈、新增 /bookmarks 灵感导航库，并在本页沉淀完整建站演变时间线。',
  },
  {
    version: 'v2.3',
    date: '2026.12.29',
    title: '手绘墨迹签名墙、分享海报与图床画廊直连',
    desc: '上线 /guestbook 纸张画板、文章侧边连击点赞 + 高清 PNG 分享海报生成器，/gallery 支持贴入 img.ayin123.online 外链并一键设为首页壁纸。',
  },
  {
    version: 'v2.2',
    date: '2026.12.29',
    title: '全站单色矢量设计系统大一统',
    desc: '自研统一 1.8px 描边单色 SVG 图标库彻底清零混搭 Emoji，新增 antfu.me 风格水墨枝桠画布与 API 实时延迟状态条。',
  },
  {
    version: 'v2.0',
    date: '2026.12.29',
    title: '顶部导航「档案馆」+ 书影音阁 + 纯合成白噪音',
    desc: '重构顶部毛玻璃下拉导航，上线 /shelf、/letter、/achievements 独立生活档案馆与零音频文件体积的环境白噪音混音台。',
  },
  {
    version: 'v1.5',
    date: '2026.12.28',
    title: '多音源实时歌词播放器 & 26,268 图床零丢失迁徙',
    desc: '接入网易云 / QQ 音乐 / 24h 国际电台与 LRC 歌词同步，同步将旧服务器 26,268 张图片完整迁移至 Cloudflare R2 + D1。',
  },
  {
    version: 'v1.0',
    date: '2026.12.28',
    title: '零成本全栈云端启航',
    desc: '完成 Vercel + Render + MongoDB Atlas M0 + Cloudflare 代理直连部署，并配置 GitHub Actions 5 分钟全天候保活。',
  },
]

export default function UsesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 lg:px-8">
      {/* Header + 3D Holographic Digital Garden Pass */}
      <header className="mb-12 flex flex-col justify-between gap-8 border-b border-zinc-200/75 pb-8 lg:flex-row lg:items-center dark:border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3 py-1 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-300">
            <span className="size-1.5 rounded-full bg-accent" />
            <span>USES & COLOPHON · 装备与架构清单</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            我的数字工具箱与本站架构
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            记录平时高频使用的开发工具、效率理念，以及这座博客如何以{' '}
            <strong className="font-semibold text-accent">
              0 元/月服务器成本
            </strong>{' '}
            稳定运行在云端并实现国内直连。
          </p>
        </div>

        <div className="flex shrink-0 justify-center lg:justify-end">
          <HoloIdCard />
        </div>
      </header>

      {/* Section 0: Live Transparent Site Stats Dashboard */}
      <SiteStatsSection />

      {/* Section 1: Zero-Cost Cloud Stack */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            <IconCloud className="size-5 text-accent" />
            <span>本站零成本云端架构</span>
          </h2>
          <span className="text-xs text-zinc-400">全节点部署于新加坡 / 全球边缘</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CLOUD_STACK.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.name}
                  </h3>
                </div>
                {item.badge && (
                  <span className="shrink-0 rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 2: Dev & Workflow */}
      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          <IconTerminal className="size-5 text-accent" />
          <span>技术栈与软件</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {DEV_TOOLS.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <span className="text-[11px] font-medium text-accent">
                {item.category}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 3: Desk & Vibe */}
      <section className="mb-12">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          <IconHeadphones className="size-5 text-accent" />
          <span>桌面与创作状态</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {DESK_GEAR.map((item) => (
            <SpotlightCard key={item.name} className="p-5">
              <span className="text-[11px] font-medium text-zinc-400">
                {item.category}
              </span>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {item.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Section 4: Site Evolution Changelog & Colophon */}
      <section id="changelog" className="mb-12 scroll-mt-24">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            <IconGitCommit className="size-5 text-accent" />
            <span>建站演变日志 · Changelog</span>
          </h2>
          <span className="font-mono text-[11px] text-zinc-400">
            v1.0 → v3.8
          </span>
        </div>

        <SpotlightCard className="p-5">
          <ol className="relative space-y-5 border-l border-zinc-200 pl-5 dark:border-zinc-800">
            {CHANGELOG.map((item) => (
              <li key={item.version} className="relative">
                <span className="absolute top-1.5 -left-[25px] size-2 rounded-full bg-accent ring-4 ring-white dark:ring-zinc-900" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-accent/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
                    {item.version}
                  </span>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h3>
                  <span className="ml-auto font-mono text-[11px] text-zinc-400">
                    {item.date}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>

          {/* Minimalist Colophon Swatches */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-zinc-200 pt-4 text-[11px] text-zinc-400 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase">Colophon</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 px-2 py-0.5 dark:border-zinc-700">
                <i className="size-2 rounded-full bg-[#39C5BB]" />
                <span>#39C5BB 初音青</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200/80 px-2 py-0.5 dark:border-zinc-700">
                <i className="size-2 rounded-full bg-[#faf7f2] ring-1 ring-zinc-300" />
                <span>#FAF7F2 暖纸</span>
              </span>
            </div>
            <span className="font-mono text-[10px]">
              1.8px Monochrome SVG · 0 KB DB Overhead
            </span>
          </div>
        </SpotlightCard>
      </section>

      <div className="flex items-center justify-between border-t border-zinc-200/70 pt-6 text-xs text-zinc-400 dark:border-zinc-800">
        <Link href="/" className="transition hover:text-accent">
          ← 返回首页
        </Link>
        <Link href="/bookmarks" className="transition hover:text-accent">
          逛逛灵感书签库 →
        </Link>
      </div>
    </div>
  )
}
