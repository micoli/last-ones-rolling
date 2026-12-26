import { useEffect, useRef, useState } from 'react'
import { LEVEL_COUNT } from '../content/rules.ts'
import { LEVELS_PER_SETTING, settingOf } from '../content/settings.ts'
import { useI18n } from '../i18n/language.ts'
import { nextLevel, useProgress } from '../progress/store.ts'
import { LevelPlate } from './LevelPlate.tsx'
import { PagePicker } from './PagePicker.tsx'

const LEVELS_PER_PAGE = 100

const idsFrom = (first: number, count: number, last: number) =>
  Array.from({ length: Math.min(count, last - first + 1) }, (_, index) => first + index)

const PAGES = Array.from({ length: Math.ceil(LEVEL_COUNT / LEVELS_PER_PAGE) }, (_, page) => {
  const first = page * LEVELS_PER_PAGE + 1
  return { first, last: Math.min(LEVEL_COUNT, first + LEVELS_PER_PAGE - 1) }
})

export const LevelPages = () => {
  const { t } = useI18n()
  const list = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(() => Math.floor((nextLevel(useProgress.getState()) - 1) / LEVELS_PER_PAGE))
  const { first, last } = PAGES[page]!
  const starts = Array.from(
    { length: Math.ceil((last - first + 1) / LEVELS_PER_SETTING) },
    (_, index) => first + index * LEVELS_PER_SETTING,
  )

  useEffect(() => {
    list.current?.querySelector('[data-current=true]')?.scrollIntoView({ block: 'center' })
  }, [])

  return (
    <>
      <PagePicker pages={PAGES} page={page} onChange={setPage} />
      <div ref={list}>
        {starts.map((start) => (
          <section key={start} className="setting" data-setting={settingOf(start)}>
            <h2>{t.settings[settingOf(start)]}</h2>
            <div className="plates">
              {idsFrom(start, LEVELS_PER_SETTING, last).map((id) => (
                <LevelPlate key={id} id={id} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
