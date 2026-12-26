import { settingOf } from '../content/settings.ts'
import { fill } from '../i18n/fill.ts'
import { useI18n } from '../i18n/language.ts'
import { useLeaderboardPreferences } from '../leaderboard/preferences.ts'
import { nextLevel, useProgress } from '../progress/store.ts'
import { Coins } from './Coins.tsx'
import { DifficultyChoice } from './DifficultyChoice.tsx'
import { Icon } from './Icon.tsx'
import { InstallButton } from './InstallButton.tsx'
import { goTo, playLevel } from './navigation.ts'
import { Podium } from './Podium.tsx'
import { UpdateNotice } from './UpdateNotice.tsx'

export const Home = () => {
  const { t } = useI18n()
  const level = useProgress(nextLevel)
  const joined = useLeaderboardPreferences((preferences) => preferences.joined)
  return (
    <main className="home">
      <header>
        <Coins />
      </header>
      <h1 className="sign">
        <span>Last Ones</span>
        <span>Rolling</span>
      </h1>
      {joined && <Podium />}
      <div className="home-actions">
        <UpdateNotice />
        <DifficultyChoice />
        <button className="go" onClick={() => playLevel(level)}>
          <strong>{t.play}</strong>
          <span>
            {fill(t.level, { id: level })} · {t.settings[settingOf(level)]}
          </span>
        </button>
        <nav>
          <button onClick={() => goTo('levels')}>
            <Icon name="road" /> {t.levels}
          </button>
          <button onClick={() => goTo('workshop')}>
            <Icon name="wrench" /> {t.workshop}
          </button>
          <button onClick={() => goTo('options')}>
            <Icon name="sliders" /> {t.options}
          </button>
        </nav>
        <InstallButton />
      </div>
    </main>
  )
}
