import { useI18n } from '../i18n/language.ts'
import { useVersion } from '../pwa/version.ts'

export const UpdateNotice = () => {
  const { t } = useI18n()
  const install = useVersion((version) => version.install)
  if (!install) return null
  return (
    <p className="update" role="status">
      {t.update} <button onClick={install}>{t.updateNow}</button>
    </p>
  )
}
