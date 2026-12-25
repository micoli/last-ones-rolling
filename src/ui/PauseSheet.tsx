import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { useProgress } from '../progress/store.ts'
import { goTo, playLevel, useNavigation } from './navigation.ts'

export const PauseSheet = () => {
  const { t } = useI18n()
  const { level, session } = useNavigation()
  const difficulty = useProgress((progress) => progress.difficulty)
  return (
    <div className="veil">
      <section className="sheet" role="dialog" aria-label={t.pause}>
        <h2>{t.pause}</h2>
        <p>
          {fill(t.level, { id: level })} · {t.difficulties[difficulty]}
        </p>
        <button className="go" autoFocus onClick={session?.resume}>
          <strong>{t.resume}</strong>
        </button>
        <button className="plain" onClick={() => playLevel(level)}>
          {t.restart}
        </button>
        <button className="plain" onClick={() => goTo('home')}>
          {t.quit}
        </button>
      </section>
    </div>
  )
}
