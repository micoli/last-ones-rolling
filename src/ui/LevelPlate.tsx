import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { isUnlocked, nextLevel, useProgress } from '../progress/store.ts'
import { Icon } from './Icon.tsx'
import { playLevel } from './navigation.ts'
import { Stars } from './Stars.tsx'

export const LevelPlate = ({ id }: { id: number }) => {
  const { t } = useI18n()
  const stars = useProgress((progress) => progress.stars[progress.difficulty][id - 1])
  const unlocked = useProgress((progress) => isUnlocked(progress, id))
  const current = useProgress((progress) => nextLevel(progress) === id)
  const name = fill(unlocked ? t.level : t.locked, { id })
  return (
    <button
      className="plate"
      data-boss={id % 10 === 0}
      data-current={current}
      disabled={!unlocked}
      aria-label={name}
      onClick={() => playLevel(id)}
    >
      {id % 10 === 0 && <Icon name="skull" />}
      <b>{id}</b>
      {stars ? <Stars count={stars} /> : null}
    </button>
  )
}
