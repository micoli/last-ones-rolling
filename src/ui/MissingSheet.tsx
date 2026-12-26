import { useI18n } from '../i18n/language.ts'
import { goTo, playLevel, useNavigation } from './navigation.ts'

export const MissingSheet = () => {
  const { t } = useI18n()
  const { level, from, piloted } = useNavigation()
  return (
    <div className="veil">
      <section className="sheet" role="dialog" aria-label={t.missing}>
        <h2>{t.missing}</h2>
        <p>{t.missingAdvice}</p>
        <button className="go" autoFocus onClick={() => playLevel(level, from, piloted)}>
          <strong>{t.retry}</strong>
        </button>
        <button className="plain" onClick={() => goTo('home')}>
          {t.back}
        </button>
      </section>
    </div>
  )
}
