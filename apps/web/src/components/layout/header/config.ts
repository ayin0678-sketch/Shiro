import type { ReactNode } from 'react'
import { createElement as h } from 'react'

import {
  FaSolidCircle,
  FaSolidCircleNotch,
  FaSolidComments,
  FaSolidDotCircle,
  FaSolidFeatherAlt,
  FaSolidHistory,
  FaSolidUserFriends,
  IcTwotoneSignpost,
  IonBook,
  MdiFlask,
  MdiLightbulbOn20,
  RMixPlanet,
} from '~/components/icons/menu-collection'
import {
  IconArchive,
  IconAward,
  IconBookmark,
  IconClock,
  IconCloudRain,
  IconFeather,
  IconFilm,
  IconGamepad,
  IconImage,
  IconLayers,
  IconMail,
  IconMapPin,
  IconNotepad,
  IconPalette,
  IconShare,
  IconShuffle,
  IconTerminal,
  IconTimer,
  IconVolume,
} from '~/components/widgets/ayin/AyinIcons'

export interface IHeaderMenu {
  title: string
  titleKey?: string
  path: string
  type?: string
  icon?: ReactNode
  subMenu?: Omit<IHeaderMenu, 'exclude'>[]
  exclude?: string[]
  search?: Record<string, string>
  dividerBefore?: boolean
  do?: () => void
}

const dispatchEventSafe = (name: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(name))
  }
}

export const headerMenuConfig: IHeaderMenu[] = [
  {
    title: '首页',
    titleKey: 'nav_home',
    path: '/',
    type: 'Home',
    icon: h(FaSolidDotCircle),
    subMenu: [],
  },
  {
    title: '文稿',
    titleKey: 'nav_posts',
    path: '/posts',
    type: 'Post',
    subMenu: [],
    icon: h(IcTwotoneSignpost),
    do() {
      window.__POST_LIST_ANIMATED__ = true
    },
  },
  {
    title: '手记',
    titleKey: 'nav_notes',
    type: 'Note',
    path: '/notes',
    icon: h(FaSolidFeatherAlt),
    exclude: ['/notes/series'],
  },

  {
    title: '时光',
    titleKey: 'nav_timeline',
    icon: h(FaSolidHistory),
    path: '/timeline',
    subMenu: [
      {
        title: '手记',
        titleKey: 'nav_notes',
        icon: h(FaSolidFeatherAlt),
        path: '/timeline?type=note',
      },
      {
        title: '文稿',
        titleKey: 'nav_posts',
        icon: h(IonBook),
        path: '/timeline?type=post',
      },
      {
        title: '回忆',
        titleKey: 'nav_memories',
        icon: h(FaSolidCircle),
        path: '/timeline?memory=1',
      },
      {
        title: '专栏',
        titleKey: 'nav_topics',
        path: '/notes/series',
        icon: h('i', {
          className: 'i-mingcute-align-bottom-fill flex center',
        }),
      },
    ],
  },

  {
    title: '档案馆',
    icon: h(IconArchive),
    path: '/gallery',
    subMenu: [
      {
        title: '此时此刻',
        icon: h(IconClock),
        path: '/now',
      },
      {
        title: '光影画廊',
        icon: h(IconImage),
        path: '/gallery',
      },
      {
        title: '书影音阁',
        icon: h(IconFilm),
        path: '/shelf',
      },
      {
        title: '岁月信箱',
        icon: h(IconMail),
        path: '/letter',
      },
      {
        title: '墨迹留言',
        icon: h(IconFeather),
        path: '/guestbook',
      },
      {
        title: '山海足迹',
        icon: h(IconMapPin),
        path: '/footprints',
      },
      {
        title: '摸鱼游戏',
        icon: h(IconGamepad),
        path: '/arcade',
      },
      {
        title: '成就徽章',
        icon: h(IconAward),
        path: '/achievements',
      },
      {
        title: '灵感书签',
        icon: h(IconBookmark),
        path: '/bookmarks',
      },
      {
        title: '装备架构',
        icon: h(IconLayers),
        path: '/uses',
      },
    ],
  },

  {
    title: '思考',
    titleKey: 'nav_thinking',
    icon: h(MdiLightbulbOn20),
    path: '/thinking',
  },

  {
    title: '更多',
    titleKey: 'nav_more',
    icon: h(FaSolidCircleNotch),
    path: '#',
    subMenu: [
      {
        title: '番茄专注钟',
        icon: h(IconTimer),
        path: '#action-pomodoro',
        do: () => dispatchEventSafe('ayin:pomodoro-toggle'),
      },
      {
        title: '环境白噪音',
        icon: h(IconCloudRain),
        path: '#action-ambient',
        do: () => dispatchEventSafe('ayin:ambient-toggle'),
      },
      {
        title: '外观工坊',
        icon: h(IconPalette),
        path: '#action-studio',
        do: () => dispatchEventSafe('ayin:studio-toggle'),
      },
      {
        title: '随机漫游',
        icon: h(IconShuffle),
        path: '#action-random',
        do: () => dispatchEventSafe('ayin:random-wander'),
      },
      {
        title: '分享海报',
        icon: h(IconShare),
        path: '#action-poster',
        do: () => dispatchEventSafe('ayin:poster-open'),
      },
      {
        title: '触感音效',
        icon: h(IconVolume),
        path: '#action-sound',
        do: () => dispatchEventSafe('ayin:sound-toggle'),
      },
      {
        title: '终端模式',
        icon: h(IconTerminal),
        path: '#action-terminal',
        do: () => dispatchEventSafe('ayin:terminal-toggle'),
      },
      {
        title: '灵感草稿',
        icon: h(IconNotepad),
        path: '#action-scratchpad',
        do: () => dispatchEventSafe('ayin:scratchpad-toggle'),
      },
      {
        title: '友链',
        titleKey: 'nav_friends',
        icon: h(FaSolidUserFriends),
        path: '/friends',
        dividerBefore: true,
      },
      {
        title: '项目',
        titleKey: 'nav_projects',
        icon: h(MdiFlask),
        path: '/projects',
      },
      {
        title: '一言',
        titleKey: 'nav_says',
        path: '/says',
        icon: h(FaSolidComments),
      },
      {
        title: '跃迁',
        titleKey: 'nav_travel',
        icon: h(RMixPlanet),
        path: 'https://travel.moe/go.html',
      },
    ],
  },
]
