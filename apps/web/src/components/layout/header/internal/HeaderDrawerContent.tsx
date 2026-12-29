'use client'

import { m } from 'motion/react'
import { useTranslations } from 'next-intl'
import { memo, useCallback } from 'react'

import { useSheetContext } from '~/components/ui/sheet/context'
import { reboundPreset } from '~/constants/spring'
import { Link } from '~/i18n/navigation'

import type { IHeaderMenu } from '../config'
import { useHeaderConfig } from './HeaderDataConfigureProvider'

export const HeaderDrawerContent = () => {
  const { config } = useHeaderConfig()
  const { dismiss } = useSheetContext()
  const t = useTranslations('common')

  const getTitle = useCallback(
    (item: IHeaderMenu) => {
      if (item.titleKey) {
        return t(item.titleKey as any)
      }
      return item.title
    },
    [t],
  )

  return (
    <div className="scrollbar-none mt-12 max-h-[80dvh] w-[90vw] space-y-4 overflow-auto pb-24">
      {config.map((section, index) => {
        let href = section.path
        if (section.search) {
          href += `?${new URLSearchParams(section.search).toString()}`
        }

        return (
          <m.section
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              ...reboundPreset,
              delay: index * 0.08,
            }}
            key={`${href}-${section.title}`}
          >
            <LinkInternal className="block" href={href}>
              <span className="flex items-center space-x-2 py-2 text-lg">
                <i>{section.icon}</i>
                <h2>{getTitle(section)}</h2>
              </span>
            </LinkInternal>

            {section.subMenu && (
              <ul className="my-2 grid grid-cols-2 gap-2">
                {section.subMenu.map((sub) => (
                  <li key={`${sub.path}-${sub.title}`}>
                    {sub.path.startsWith('#') && sub.do ? (
                      <button
                        type="button"
                        onClick={() => {
                          sub.do?.()
                          dismiss()
                        }}
                        className="inline-flex items-center gap-1.5 p-2 text-left"
                      >
                        {sub.icon}
                        <span>{getTitle(sub)}</span>
                      </button>
                    ) : (
                      <LinkInternal
                        className="inline-flex items-center gap-1.5 p-2"
                        href={sub.path}
                      >
                        {sub.icon}
                        <span>{getTitle(sub)}</span>
                      </LinkInternal>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </m.section>
        )
      })}
    </div>
  )
}

const LinkInternal: typeof Link = memo(function LinkInternal({
  children,
  ...rest
}) {
  const { dismiss } = useSheetContext()
  return (
    <Link {...rest} onClick={dismiss}>
      {children}
    </Link>
  )
})
