import { levelAt } from '../content/levels.ts'
import { LEVEL_COUNT } from '../content/rules.ts'
import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { useHud } from '../play/hud.ts'
import { goTo, playLevel, useNavigation } from './navigation.ts'
import { Stars } from './Stars.tsx'

export const ResultSheet = () => {
  const { t } = useI18n()
  const level = useNavigation((state) => state.level)
  const ending = useHud((hud) => hud.ending)
  if (!ending) return null
  const { outcome, reward } = ending
  const { won, survivors, share, crashed } = outcome
  const title = won ? t.won : crashed ? t.crashed : t.lost
  const target = reward.stars < 3 ? levelAt(level).stars[reward.stars - 1] : undefined
  const last = level === LEVEL_COUNT
  return (
    <div className="veil">
      <section className="sheet" role="dialog" aria-label={title} data-won={won}>
        <h2>{title}</h2>
        {won && <Stars count={reward.stars} />}
        <p>{won ? fill(t.home, { count: survivors }) : fill(t.lostAt, { share: Math.floor(share * 100) })}</p>
        {won && target !== undefined && <p className="target">{fill(t.nextStar, { count: target - survivors })}</p>}
        {won && last && <p className="target">{fill(t.campaignOver, { count: LEVEL_COUNT })}</p>}
        <p className="earned">
          <i className="coin" /> {fill(t.earned, { count: reward.coins })}
        </p>
        <button className="go" autoFocus onClick={() => playLevel(won && !last ? level + 1 : level)}>
          <strong>{won && !last ? t.next : t.retry}</strong>
        </button>
        <div className="sheet-row">
          {won && !last && (
            <button className="plain" onClick={() => playLevel(level)}>
              {t.retry}
            </button>
          )}
          <button className="plain" onClick={() => goTo('workshop')}>
            {t.workshop}
          </button>
          <button className="plain" onClick={() => goTo('levels')}>
            {t.levels}
          </button>
        </div>
      </section>
    </div>
  )
}
