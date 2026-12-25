import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { Icon } from './Icon.tsx'

export const Stars = ({ count }: { count: number }) => {
  const { t } = useI18n()
  return (
    <span className="stars" role="img" aria-label={fill(t.stars, { count })}>
      {[1, 2, 3].map((place) => (
        <span key={place} data-lit={place <= count}>
          <Icon name="star" />
        </span>
      ))}
    </span>
  )
}
