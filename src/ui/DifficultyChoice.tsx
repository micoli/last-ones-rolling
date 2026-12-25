import { DIFFICULTY_IDS } from '../content/difficulty.ts'
import { useI18n } from '../i18n/language.ts'
import { chooseDifficulty, useProgress } from '../progress/store.ts'
import { Choice } from './Choice.tsx'

export const DifficultyChoice = () => {
  const { t } = useI18n()
  const difficulty = useProgress((progress) => progress.difficulty)
  const options = DIFFICULTY_IDS.map((value) => ({ value, name: t.difficulties[value] }))
  return <Choice label={t.difficulty} value={difficulty} options={options} onChange={chooseDifficulty} />
}
