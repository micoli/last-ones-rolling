import { UPGRADE_IDS } from '../content/upgrades.ts'
import { useI18n } from '../i18n/language.ts'
import { Page } from './Page.tsx'
import { UpgradeRow } from './UpgradeRow.tsx'

export const Workshop = () => {
  const { t } = useI18n()
  return (
    <Page title={t.workshop}>
      <ul className="upgrades">
        {UPGRADE_IDS.map((id) => (
          <UpgradeRow key={id} id={id} />
        ))}
      </ul>
    </Page>
  )
}
