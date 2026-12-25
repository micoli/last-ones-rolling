import { COLORS, type Outfit } from '../content/outfits.ts'
import { useI18n } from '../i18n/language.ts'

interface OutfitPlateProps {
  // Null for the work clothes everyone starts with.
  outfit: Outfit | null
  worn: boolean
  onWear: () => void
}

const WORK_COLORS = ['#ffd21f', '#ff7a1a', '#27406b']

export const OutfitPlate = ({ outfit, worn, onWear }: OutfitPlateProps) => {
  const { t } = useI18n()
  const colors = outfit ? [COLORS[outfit.helmet], COLORS[outfit.top], COLORS[outfit.trousers]] : WORK_COLORS
  return (
    <button className="outfit" aria-pressed={worn} onClick={onWear}>
      <span className="stripes">
        {colors.map((color, place) => (
          <i key={place} style={{ background: color }} />
        ))}
      </span>
      {outfit ? t.models[outfit.model] : t.workClothes}
    </button>
  )
}
