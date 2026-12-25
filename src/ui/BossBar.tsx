import type { BossId } from '../content/types.ts'
import { useI18n } from '../i18n/language.ts'
import { Icon } from './Icon.tsx'

export const BossBar = ({ kind, health }: { kind: BossId; health: number }) => {
  const { t } = useI18n()
  return (
    <div className="boss" role="progressbar" aria-label={t.bosses[kind]} aria-valuenow={health}>
      <Icon name="skull" />
      <span>{t.bosses[kind]}</span>
      <div>
        <i style={{ width: `${health}%` }} />
      </div>
    </div>
  )
}
