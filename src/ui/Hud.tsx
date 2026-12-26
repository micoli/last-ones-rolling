import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useI18n } from '../i18n/language.ts'
import { type Hud as HudState, useHud } from '../play/hud.ts'
import { useProgress } from '../progress/store.ts'
import { BossBar } from './BossBar.tsx'
import { Icon } from './Icon.tsx'
import { MissingSheet } from './MissingSheet.tsx'
import { useNavigation } from './navigation.ts'
import { PauseSheet } from './PauseSheet.tsx'
import { ResultSheet } from './ResultSheet.tsx'

// Without the number of survivors, which changes all the time and shows elsewhere.
const pickShown = ({ phase, countdown, weapon, progress, boss, hint }: HudState) => ({ phase, countdown, weapon, progress, boss, hint })

export const Hud = () => {
  const { t } = useI18n()
  const { level, session, missing } = useNavigation()
  const difficulty = useProgress((state) => state.difficulty)
  const { phase, countdown, weapon, progress, boss, hint } = useHud(useShallow(pickShown))
  const advice = session?.level.hint

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.code !== 'Escape' && event.code !== 'KeyP') return
      if (useHud.getState().phase === 'paused') session?.resume()
      else session?.pause()
    }
    addEventListener('keydown', toggle)
    return () => removeEventListener('keydown', toggle)
  }, [session])

  if (missing) return <MissingSheet />
  return (
    <main className="hud">
      <header>
        <button className="round" aria-label={t.pause} onClick={session?.pause}>
          <Icon name="pause" />
        </button>
        <div className="track" role="progressbar" aria-label={t.levels} aria-valuenow={progress}>
          <i style={{ width: `${progress}%` }} />
          <b>{level}</b>
        </div>
      </header>
      <p className="difficulty" data-difficulty={difficulty}>
        {t.difficulties[difficulty]}
      </p>
      {boss && phase !== 'over' && <BossBar kind={boss.kind} health={boss.health} />}
      {hint && advice && <p className="hint">{t.hints[advice]}</p>}
      {phase === 'countdown' && (
        <p key={countdown} className="countdown" role="status">
          {countdown}
        </p>
      )}
      {phase !== 'over' && <p className="weapon">{t.weapons[weapon]}</p>}
      {phase === 'paused' && <PauseSheet />}
      {phase === 'over' && <ResultSheet />}
    </main>
  )
}
