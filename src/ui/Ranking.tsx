import { useI18n } from '../i18n/language.ts'
import { cleanName } from '../leaderboard/entry.ts'
import { useLeaderboardPreferences } from '../leaderboard/preferences.ts'
import { shortlist } from '../leaderboard/ranking.ts'
import { useLeaderboard } from '../leaderboard/store.ts'
import { useProgress } from '../progress/store.ts'
import { RankRow } from './RankRow.tsx'

export const Ranking = ({ most }: { most: number }) => {
  const { t } = useI18n()
  const difficulty = useProgress((progress) => progress.difficulty)
  const named = useLeaderboardPreferences(({ name }) => cleanName(name) !== '')
  const { entries, selfId } = useLeaderboard()
  const rows = shortlist(entries, difficulty, selfId, most)
  return (
    <div className="ranking">
      {!named && <p>{t.nameMissing}</p>}
      {rows.length === 0 && <p>{t.leaderboardEmpty}</p>}
      <ol>
        {rows.map(({ entry, place, self }) => (
          <RankRow key={entry.id} place={place} name={entry.name} standing={entry.standings[difficulty]} self={self} />
        ))}
      </ol>
    </div>
  )
}
