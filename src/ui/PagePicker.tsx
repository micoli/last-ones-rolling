import { useI18n } from '../i18n/language.ts'
import { Icon } from './Icon.tsx'

interface Props {
  pages: { first: number; last: number }[]
  page: number
  onChange: (page: number) => void
}

export const PagePicker = ({ pages, page, onChange }: Props) => {
  const { t } = useI18n()
  return (
    <nav className="pager" aria-label={t.levels}>
      <button className="round" aria-label={t.previousLevels} disabled={page === 0} onClick={() => onChange(page - 1)}>
        <Icon name="back" />
      </button>
      <select aria-label={t.levels} value={page} onChange={(event) => onChange(Number(event.target.value))}>
        {pages.map(({ first, last }, index) => (
          <option key={first} value={index}>
            {first} – {last}
          </option>
        ))}
      </select>
      <button className="round" aria-label={t.nextLevels} disabled={page === pages.length - 1} onClick={() => onChange(page + 1)}>
        <Icon name="back" />
      </button>
    </nav>
  )
}
