import { useI18n } from '../i18n/language.ts'
import { NAME_LENGTH } from '../leaderboard/entry.ts'
import { useLeaderboardPreferences } from '../leaderboard/preferences.ts'

export const NameField = () => {
  const { t } = useI18n()
  const name = useLeaderboardPreferences((preferences) => preferences.name)
  return (
    <label className="field">
      <span>{t.playerName}</span>
      <input
        value={name}
        maxLength={NAME_LENGTH}
        autoComplete="nickname"
        enterKeyHint="done"
        onChange={(event) => useLeaderboardPreferences.setState({ name: event.target.value })}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
      />
    </label>
  )
}
