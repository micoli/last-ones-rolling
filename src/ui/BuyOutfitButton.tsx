import { useState } from 'react'
import { playSound } from '../audio/player.ts'
import { MODEL_PRICES, type Outfit } from '../content/outfits.ts'
import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { buyOutfit, useProgress } from '../progress/store.ts'

export const BuyOutfitButton = ({ outfit }: { outfit: Outfit }) => {
  const { t } = useI18n()
  const coins = useProgress((progress) => progress.coins)
  const [armed, setArmed] = useState(false)
  const price = MODEL_PRICES[outfit.model]
  if (coins < price) {
    return (
      <button className="buy-outfit" disabled>
        {fill(t.tooDear, { count: price - coins })}
      </button>
    )
  }
  const press = () => {
    if (armed && buyOutfit(outfit)) playSound('buy')
    setArmed(!armed)
  }
  return (
    <button className="buy-outfit" data-armed={armed} onClick={press} onBlur={() => setArmed(false)}>
      {fill(armed ? t.buyConfirm : t.buy, { price })}
    </button>
  )
}
