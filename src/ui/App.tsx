import { Home } from './Home.tsx'
import { Hud } from './Hud.tsx'
import { Leaderboard } from './Leaderboard.tsx'
import { Levels } from './Levels.tsx'
import { useNavigation } from './navigation.ts'
import { Options } from './Options.tsx'
import { Theatre } from './Theatre.tsx'
import { Workshop } from './Workshop.tsx'

const SCREENS = { home: Home, levels: Levels, workshop: Workshop, options: Options, leaderboard: Leaderboard, play: Hud }

export const App = () => {
  const screen = useNavigation((state) => state.screen)
  const Current = SCREENS[screen]
  return (
    <>
      <Theatre />
      <Current />
    </>
  )
}
