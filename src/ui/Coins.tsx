import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { useProgress } from '../progress/store.ts'

export const Coins = () => {
  const { t } = useI18n()
  const coins = useProgress((progress) => progress.coins)
  return (
    <span className="coins" role="status" aria-label={fill(t.coins, { count: coins })}>
      <i /> {coins}
    </span>
  )
}
