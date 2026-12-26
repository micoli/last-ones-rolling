import { useEffect, useRef, useState } from 'react'
import { bonusOf } from '../content/upgrades.ts'
import { useI18n } from '../i18n/language.ts'
import { countLevel } from '../monitoring/metrics.ts'
import { Session } from '../play/session.ts'
import { nextLevel, recordOutcome, useProgress, wornOutfit } from '../progress/store.ts'
import { Stage } from '../render/stage.ts'
import { useNavigation } from './navigation.ts'
import { useLevel } from './useLevel.ts'

const openStage = (canvas: HTMLCanvasElement) => {
  try {
    return new Stage(canvas)
  } catch {
    return null
  }
}

// The 3D view: the level being played, or a simulated player behind the home page.
export const Theatre = () => {
  const { t } = useI18n()
  const { screen, level, attempt, from, piloted } = useNavigation()
  const difficulty = useProgress((progress) => progress.difficulty)
  const surface = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const badge = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage | null>(null)
  const [broken, setBroken] = useState(false)
  const [round, setRound] = useState(0)
  const playing = screen === 'play'
  const shown = playing || screen === 'home'
  const next = useProgress(nextLevel)
  const { level: chosen, failed } = useLevel(playing ? level : next, attempt)

  useEffect(() => {
    const opened = openStage(canvas.current!)
    if (!opened) return setBroken(true)
    const fit = () => opened.resize(surface.current!.clientWidth, surface.current!.clientHeight)
    const observer = new ResizeObserver(fit)
    observer.observe(surface.current!)
    fit()
    setStage(opened)
    return () => {
      observer.disconnect()
      opened.dispose()
    }
  }, [])

  useEffect(() => useNavigation.setState({ missing: playing && failed }), [playing, failed])

  // `attempt` and `round` start the same level over.
  useEffect(() => {
    if (!stage || !shown || !chosen) return
    const progress = useProgress.getState()
    stage.dress(wornOutfit(progress))
    const session = new Session({
      stage,
      level: chosen,
      bonus: bonusOf(progress.upgrades),
      difficulty,
      surface: surface.current!,
      badge: badge.current!,
      demo: !playing,
      piloted,
      from,
      onEnd: (outcome) => {
        if (!playing) {
          setRound((count) => count + 1)
          return null
        }
        if (outcome.won) void countLevel('level.won', chosen.id, difficulty)
        return recordOutcome(chosen, outcome)
      },
    })
    useNavigation.setState({ session })
    if (playing) void countLevel('level.started', chosen.id, difficulty)
    return () => {
      session.dispose()
      useNavigation.setState({ session: null })
    }
  }, [stage, shown, playing, chosen, attempt, from, piloted, difficulty, round])

  return (
    <div ref={surface} className="theatre" data-shown={shown}>
      <canvas ref={canvas} />
      <div ref={badge} className="badge" data-playing={playing} hidden />
      {broken && <p className="broken">{t.noWebgl}</p>}
    </div>
  )
}
