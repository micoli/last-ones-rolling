import { COLORS, type ColorId, PALETTES, type PartId } from '../content/outfits.ts'
import { useI18n } from '../i18n/language.ts'

interface SwatchesProps {
  part: PartId
  value: ColorId | undefined
  onChange: (color: ColorId) => void
}

export const Swatches = ({ part, value, onChange }: SwatchesProps) => {
  const { t } = useI18n()
  return (
    <fieldset className="swatches">
      <legend>{t.parts[part]}</legend>
      {PALETTES[part].map((color) => (
        <button
          key={color}
          style={{ background: COLORS[color] }}
          aria-label={t.colors[color]}
          aria-pressed={color === value}
          onClick={() => onChange(color)}
        />
      ))}
    </fieldset>
  )
}
