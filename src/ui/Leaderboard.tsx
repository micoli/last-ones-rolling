import { useI18n } from '../i18n/language.ts'
import { cleanName } from '../leaderboard/entry.ts'
import { useLeaderboardPreferences } from '../leaderboard/preferences.ts'
import { RANKED, rank } from '../leaderboard/ranking.ts'
import { useLeaderboard } from '../leaderboard/store.ts'
import { useProgress } from '../progress/store.ts'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { Page } from './Page.tsx'
import { RankRow } from './RankRow.tsx'

export const Leaderboard = () => {
  const { t } = useI18n()
  const difficulty = useProgress((progress) => progress.difficulty)
  const named = useLeaderboardPreferences(({ name }) => cleanName(name) !== '')
  const { entries, selfId } = useLeaderboard()
  const rows = rank(entries, difficulty)
    .map((entry, index) => ({ entry, place: index + 1, self: entry.id === selfId }))
    .filter(({ place, self }) => place <= RANKED || self)
  return (
    <Page title={t.leaderboard}>
      <div className="shelves">
        <DifficultyChoice />
      </div>
      <div className="ranking">
        {!named && <p>{t.nameMissing}</p>}
        {rows.length === 0 && <p>{t.leaderboardEmpty}</p>}
        <ol>
          {rows.map(({ entry, place, self }) => (
            <RankRow key={entry.id} place={place} name={entry.name} standing={entry.standings[difficulty]} self={self} />
          ))}
        </ol>
      </div>
    </Page>
  )
}
