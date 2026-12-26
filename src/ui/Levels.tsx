import { useI18n } from '../i18n/language.ts'
import { useProgress } from '../progress/store.ts'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { LevelPages } from './LevelPages.tsx'
import { Page } from './Page.tsx'

export const Levels = () => {
  const { t } = useI18n()
  const difficulty = useProgress((progress) => progress.difficulty)
  return (
    <Page title={t.levels}>
      <div className="shelves">
        <DifficultyChoice />
      </div>
      {/* Each difficulty opens at the level it has reached. */}
      <LevelPages key={difficulty} />
    </Page>
  )
}
