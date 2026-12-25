import type { ReactNode } from 'react'
import { useI18n } from '../i18n/language.ts'
import { Coins } from './Coins.tsx'
import { Icon } from './Icon.tsx'
import { goTo } from './navigation.ts'

export const Page = ({ title, children }: { title: string; children: ReactNode }) => {
  const { t } = useI18n()
  return (
    <main className="page">
      <header>
        <button className="round" aria-label={t.back} onClick={() => goTo('home')}>
          <Icon name="back" />
        </button>
        <h1>{title}</h1>
        <Coins />
      </header>
      <div className="page-body">{children}</div>
    </main>
  )
}
