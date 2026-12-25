import { useEffect, useRef } from 'react'
import { LEVELS_PER_SETTING, SETTING_IDS } from '../content/settings.ts'
import { useI18n } from '../i18n/language.ts'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { LevelPlate } from './LevelPlate.tsx'
import { Page } from './Page.tsx'

export const Levels = () => {
  const { t } = useI18n()
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    list.current?.querySelector('[data-current=true]')?.scrollIntoView({ block: 'center' })
  }, [])

  return (
    <Page title={t.levels}>
      <div className="shelves">
        <DifficultyChoice />
      </div>
      <div ref={list}>
        {SETTING_IDS.map((setting, index) => (
          <section key={setting} className="setting" data-setting={setting}>
            <h2>{t.settings[setting]}</h2>
            <div className="plates">
              {Array.from({ length: LEVELS_PER_SETTING }, (_, place) => (
                <LevelPlate key={place} id={index * LEVELS_PER_SETTING + place + 1} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Page>
  )
}
