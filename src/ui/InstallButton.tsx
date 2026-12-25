import { useI18n } from '../i18n/language.ts'
import { useInstall } from '../pwa/install.ts'
import { Icon } from './Icon.tsx'

export const InstallButton = () => {
  const { t } = useI18n()
  const { ask, byHand } = useInstall()
  if (ask) {
    return (
      <button className="install" onClick={ask}>
        <Icon name="install" /> {t.install}
      </button>
    )
  }
  return byHand ? <p className="install-hint">{t.installIos}</p> : null
}
