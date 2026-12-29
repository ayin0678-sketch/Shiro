export const defaultLinkSections: LinkSection[] = [
  {
    name: '档案馆',
    links: [
      { name: '光影画廊', href: '/gallery' },
      { name: '书影音阁', href: '/shelf' },
      { name: '岁月信箱', href: '/letter' },
      { name: '墨迹留言', href: '/guestbook' },
    ],
  },
  {
    name: '探索',
    links: [
      { name: '成就徽章', href: '/achievements' },
      { name: '装备架构', href: '/uses' },
      { name: '时间线', href: '/timeline' },
      { name: '友链', href: '/friends' },
    ],
  },
  {
    name: '云端服务',
    links: [
      { name: '私人图床', href: 'https://img.ayin123.online/', external: true },
      { name: 'GitHub', href: 'https://github.com/ayin0678-sketch', external: true },
      { name: '后台管理', href: 'https://api.ayin123.online/proxy/qaqdmin', external: true },
    ],
  },
]

export interface FooterConfig {
  linkSections: LinkSection[]
  otherInfo: OtherInfo
}
