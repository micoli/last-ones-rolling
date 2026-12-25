import { UPGRADE_IDS } from '../content/upgrades.ts'
import { UpgradeRow } from './UpgradeRow.tsx'

export const UpgradeList = () => (
  <ul className="upgrades">
    {UPGRADE_IDS.map((id) => (
      <UpgradeRow key={id} id={id} />
    ))}
  </ul>
)
