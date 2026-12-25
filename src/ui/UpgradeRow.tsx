import { playSound } from '../audio/player.ts'
import { PER_STEP, UPGRADE_STEPS, type UpgradeId, upgradePrice } from '../content/upgrades.ts'
import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { buyUpgrade, useProgress } from '../progress/store.ts'

export const UpgradeRow = ({ id }: { id: UpgradeId }) => {
  const { t } = useI18n()
  const owned = useProgress((progress) => progress.upgrades[id])
  const coins = useProgress((progress) => progress.coins)
  const price = upgradePrice(owned)
  const full = owned >= UPGRADE_STEPS
  const { name, effect } = t.upgrades[id]
  const buy = () => {
    if (buyUpgrade(id)) playSound('buy')
  }
  return (
    <li className="upgrade">
      <div>
        <h2>{name}</h2>
        <p>{fill(effect, { value: owned * PER_STEP[id] })}</p>
      </div>
      <button
        disabled={full || coins < price}
        onClick={buy}
        aria-label={full ? t.full : `${name}, ${fill(t.buy, { price })}`}
        title={!full && coins < price ? fill(t.tooDear, { count: price - coins }) : undefined}
      >
        {full ? (
          t.full
        ) : (
          <>
            <i className="coin" /> {price}
          </>
        )}
      </button>
      <span className="steps" role="img" aria-label={fill(t.owned, { step: owned, steps: UPGRADE_STEPS })}>
        {Array.from({ length: UPGRADE_STEPS }, (_, step) => (
          <i key={step} data-owned={step < owned} />
        ))}
      </span>
    </li>
  )
}
