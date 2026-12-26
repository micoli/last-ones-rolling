import { useI18n } from '../i18n/language.ts'
import { Icon } from './Icon.tsx'
import { goTo } from './navigation.ts'
import { Ranking } from './Ranking.tsx'

const SHOWN = 3

export const Podium = () => {
  const { t } = useI18n()
  return (
    <section className="podium">
      <button onClick={() => goTo('leaderboard')}>
        <Icon name="trophy" /> {t.leaderboard}
      </button>
      <Ranking most={SHOWN} />
    </section>
  )
}
