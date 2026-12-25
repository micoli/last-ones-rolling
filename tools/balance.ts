import { play } from '../src/bots/play.ts'
import { STEADY } from '../src/bots/profile.ts'
import { LEVEL_COUNT } from '../src/content/rules.ts'
import { bonusOf, UPGRADE_STEPS } from '../src/content/upgrades.ts'
import { clumsyWins, expectedWins } from './levels/calibrate.ts'
import { readLevel } from './levels/files.ts'

// npm run balance [first] [last]
const [first = 1, last = LEVEL_COUNT] = process.argv.slice(2).map(Number)
const full = bonusOf({ survivors: UPGRADE_STEPS, damage: UPGRADE_STEPS, rate: UPGRADE_STEPS, coins: UPGRADE_STEPS })

console.log('level  lanes  seconds  start  home  stars     clumsy  expected  upgraded home')
for (let id = first; id <= last; id++) {
  const level = readLevel(id)
  if (!level) continue
  const steady = play(level, STEADY)
  const upgraded = play(level, STEADY, 1, full)
  const cells = [
    id,
    level.lanes,
    Math.round(steady.seconds),
    level.start,
    steady.won ? steady.survivors : 'LOST',
    level.stars.join('/'),
    `${Math.round(clumsyWins(level, 20) * 100)}%`,
    `${Math.round(expectedWins(id) * 100)}%`,
    upgraded.survivors,
  ]
  console.log(cells.map((cell) => String(cell).padEnd(8)).join(' '))
}
