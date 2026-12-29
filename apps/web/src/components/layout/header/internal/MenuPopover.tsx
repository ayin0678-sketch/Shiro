'use client'

import { useLocale, useTranslations } from 'next-intl'
import * as React from 'react'
import { memo } from 'react'

import { FloatPopover } from '~/components/ui/float-popover'
import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/helper'

import type { IHeaderMenu } from '../config'

export const MenuPopover: Component<{
  subMenu: IHeaderMenu['subMenu']
}> = memo(({ children, subMenu }) => {
  if (!subMenu) return children

  return (
    <FloatPopover
      strategy="fixed"
      placement="bottom"
      offset={10}
      headless
      popoverWrapperClassNames="z-[19] relative"
      popoverClassNames={clsxm([
        'select-none rounded-xl bg-white/75 outline-hidden dark:bg-neutral-900/75',
        'border border-zinc-900/5 shadow-lg shadow-zinc-800/5 backdrop-blur-md',
        'dark:border-zinc-100/10 dark:from-zinc-900/70 dark:to-zinc-800/90',
        'relative flex min-w-[152px] flex-col overflow-hidden',
        'focus-visible:ring-0!',
      ])}
      triggerElement={<>{children}</>}
    >
      {subMenu.length > 0 &&
        subMenu.map((m) => <Item key={`${m.path}-${m.title}`} {...m} />)}
    </FloatPopover>
  )
})
MenuPopover.displayName = 'MenuPopover'

const Item = memo(function Item(props: IHeaderMenu) {
  const { title, titleKey, path, icon, do: onAction } = props
  const t = useTranslations('common')

  const displayTitle = titleKey ? t(titleKey as any) : title

  const lang = useLocale()
  const centered = lang === 'zh' || icon!

  const itemClass = clsxm(
    'relative flex w-full items-center whitespace-nowrap px-4 py-2.5 text-sm duration-200 hover:bg-accent/8 hover:text-accent',
    centered ? 'justify-start gap-2.5' : 'justify-start gap-3',
  )

  if (path.startsWith('#') && onAction) {
    return (
      <button
        type="button"
        onClick={() => onAction()}
        className={itemClass}
        role="menuitem"
      >
        {!!icon && <span className="flex w-4 shrink-0 justify-center">{icon}</span>}
        <span>{displayTitle}</span>
      </button>
    )
  }

  if (path.startsWith('http')) {
    return (
      <a
        href={path}
        target="_blank"
        rel="noreferrer"
        className={itemClass}
        role="menuitem"
      >
        {!!icon && <span className="flex w-4 shrink-0 justify-center">{icon}</span>}
        <span>{displayTitle}</span>
      </a>
    )
  }

  return (
    <Link
      href={`${path}`}
      onClick={onAction}
      className={itemClass}
      role="menuitem"
    >
      {!!icon && <span className="flex w-4 shrink-0 justify-center">{icon}</span>}
      <span>{displayTitle}</span>
    </Link>
  )
})
