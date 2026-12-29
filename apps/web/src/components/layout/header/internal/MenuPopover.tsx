'use client'

import { useTranslations } from 'next-intl'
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
        'select-none rounded-xl bg-white/80 py-1 outline-hidden dark:bg-neutral-900/80',
        'border border-zinc-900/8 shadow-lg shadow-zinc-800/8 backdrop-blur-xl',
        'dark:border-zinc-100/10',
        'relative flex min-w-[154px] flex-col overflow-hidden',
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
  const { title, titleKey, path, icon, dividerBefore, do: onAction } = props
  const t = useTranslations('common')

  const displayTitle = titleKey ? t(titleKey as any) : title

  const itemClass = clsxm(
    'group/item relative flex w-full items-center justify-start gap-2.5 whitespace-nowrap px-4 py-2.5 text-[13.5px] text-zinc-700 duration-150 hover:bg-accent/8 hover:text-accent dark:text-zinc-200 dark:hover:text-accent',
  )

  const iconWrap = !!icon && (
    <span className="flex size-4 shrink-0 items-center justify-center text-[15px] text-zinc-500 transition-colors group-hover/item:text-accent dark:text-zinc-400">
      {icon}
    </span>
  )

  const divider = dividerBefore ? (
    <div
      className="mx-3 my-1 h-px bg-zinc-200/75 dark:bg-zinc-800"
      role="separator"
    />
  ) : null

  if (path.startsWith('#') && onAction) {
    return (
      <>
        {divider}
        <button
          type="button"
          onClick={() => onAction()}
          className={itemClass}
          role="menuitem"
        >
          {iconWrap}
          <span>{displayTitle}</span>
        </button>
      </>
    )
  }

  if (path.startsWith('http')) {
    return (
      <>
        {divider}
        <a
          href={path}
          target="_blank"
          rel="noreferrer"
          className={itemClass}
          role="menuitem"
        >
          {iconWrap}
          <span>{displayTitle}</span>
        </a>
      </>
    )
  }

  return (
    <>
      {divider}
      <Link
        href={`${path}`}
        onClick={onAction}
        className={itemClass}
        role="menuitem"
      >
        {iconWrap}
        <span>{displayTitle}</span>
      </Link>
    </>
  )
})
