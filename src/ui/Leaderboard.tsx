import { useI18n } from '../i18n/language.ts'
import { RANKED } from '../leaderboard/ranking.ts'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { Page } from './Page.tsx'
import { Ranking } from './Ranking.tsx'

export const Leaderboard = () => {
  const { t } = useI18n()
  return (
    <Page title={t.leaderboard}>
      <div className="shelves">
        <DifficultyChoice />
      </div>
      <Ranking most={RANKED} />
    </Page>
  )
}
