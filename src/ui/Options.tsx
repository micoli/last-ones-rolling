import { canVibrate, useFeedback, vibrate } from '../audio/preferences.ts'
import { type Language, useI18n } from '../i18n/language.ts'
import { useLeaderboardPreferences } from '../leaderboard/preferences.ts'
import { Choice } from './Choice.tsx'
import { EraseButton } from './EraseButton.tsx'
import { InstallButton } from './InstallButton.tsx'
import { NameField } from './NameField.tsx'
import { Page } from './Page.tsx'

type Switch = 'on' | 'off'

const LANGUAGES: { value: Language; name: string }[] = [
  { value: 'fr', name: 'Français' },
  { value: 'en', name: 'English' },
]

export const Options = () => {
  const { t, language, setLanguage } = useI18n()
  const { sound, vibration } = useFeedback()
  const joined = useLeaderboardPreferences((preferences) => preferences.joined)
  const switches: { value: Switch; name: string }[] = [
    { value: 'on', name: t.on },
    { value: 'off', name: t.off },
  ]
  const setVibration = (value: Switch) => {
    useFeedback.setState({ vibration: value === 'on' })
    vibrate(40)
  }
  return (
    <Page title={t.options}>
      <div className="options">
        <Choice
          label={t.sound}
          value={sound ? 'on' : 'off'}
          options={switches}
          onChange={(value) => useFeedback.setState({ sound: value === 'on' })}
        />
        {canVibrate() && <Choice label={t.vibration} value={vibration ? 'on' : 'off'} options={switches} onChange={setVibration} />}
        <Choice label={t.language} value={language} options={LANGUAGES} onChange={setLanguage} />
        <Choice
          label={t.leaderboard}
          value={joined ? 'on' : 'off'}
          options={switches}
          onChange={(value) => useLeaderboardPreferences.setState({ joined: value === 'on' })}
        />
        <p className="rule">{t.leaderboardRule}</p>
        {joined && <NameField />}
        <InstallButton />
        <EraseButton />
        <a href="https://github.com/micoli/last-ones-rolling" target="_blank" rel="noreferrer">
          {t.source}
        </a>
      </div>
    </Page>
  )
}
