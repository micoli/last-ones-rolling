import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import type { Standing } from '../leaderboard/entry.ts'
import { Icon } from './Icon.tsx'

interface RankRowProps {
  place: number
  name: string
  standing: Standing
  self: boolean
}

export const RankRow = ({ place, name, standing, self }: RankRowProps) => {
  const { t } = useI18n()
  return (
    <li className="rank" aria-current={self || undefined}>
      <b>{place}</b>
      <span>
        <strong>{name}</strong>
        <small>{fill(t.level, { id: standing.level })}</small>
      </span>
      <em>
        {standing.stars} <Icon name="star" />
      </em>
    </li>
  )
}
