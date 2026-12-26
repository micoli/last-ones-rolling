import { useState } from 'react'
import {
  FIRST_OUTFIT,
  FIXED_OUTFITS,
  GENDER_IDS,
  MODEL_IDS,
  MODEL_PRICES,
  type ModelId,
  type Outfit,
  PART_IDS,
  sameOutfit,
} from '../content/outfits.ts'
import { useI18n } from '../i18n/language.ts'
import { useProgress, wearOutfit, wornOutfit } from '../progress/store.ts'
import { BuyOutfitButton } from './BuyOutfitButton.tsx'
import { Choice } from './Choice.tsx'
import { OutfitPlate } from './OutfitPlate.tsx'
import { OutfitPreview } from './OutfitPreview.tsx'
import { Swatches } from './Swatches.tsx'

export const Wardrobe = () => {
  const { t } = useI18n()
  const wardrobe = useProgress((progress) => progress.wardrobe)
  const worn = useProgress((progress) => progress.worn)
  const [shown, setShown] = useState<Outfit | null>(() => wornOutfit(useProgress.getState()))
  const owned = shown !== null && wardrobe.some((outfit) => sameOutfit(outfit, shown))

  const wear = (place: number | null) => {
    wearOutfit(place)
    setShown(place === null ? null : wardrobe[place]!)
  }
  const fixed = shown !== null && FIXED_OUTFITS[shown.model] !== undefined
  const change = (changes: Partial<Outfit>) => setShown({ ...(shown ?? FIRST_OUTFIT), ...changes })
  const chooseModel = (model: ModelId) => {
    const sold = FIXED_OUTFITS[model]
    if (sold) return setShown(sold)
    if (fixed) return setShown({ ...FIRST_OUTFIT, model })
    change({ model })
  }

  return (
    <div className="wardrobe">
      <OutfitPreview outfit={shown} name={shown ? t.models[shown.model] : t.workClothes} />
      <section className="outfits" aria-label={t.wardrobe}>
        <OutfitPlate outfit={null} worn={worn === null} onWear={() => wear(null)} />
        {wardrobe.map((outfit, place) => (
          <OutfitPlate key={place} outfit={outfit} worn={worn === place} onWear={() => wear(place)} />
        ))}
      </section>
      <h2>{t.newOutfit}</h2>
      <p>{t.outfitRule}</p>
      <Choice
        label={t.model}
        value={shown?.model}
        options={MODEL_IDS.map((value) => ({ value, name: t.models[value], detail: String(MODEL_PRICES[value]) }))}
        onChange={chooseModel}
      />
      {!fixed && (
        <>
          <Choice
            label={t.gender}
            value={shown?.gender}
            options={GENDER_IDS.map((value) => ({ value, name: t.genders[value] }))}
            onChange={(gender) => change({ gender })}
          />
          {PART_IDS.map((part) => (
            <Swatches key={part} part={part} value={shown?.[part]} onChange={(color) => change({ [part]: color })} />
          ))}
        </>
      )}
      {shown && !owned && <BuyOutfitButton key={JSON.stringify(shown)} outfit={shown} />}
      {owned && <p role="status">{t.outfitOwned}</p>}
    </div>
  )
}
