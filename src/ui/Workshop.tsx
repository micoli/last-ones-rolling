import { useState } from 'react'
import { useI18n } from '../i18n/language.ts'
import { Choice } from './Choice.tsx'
import { Page } from './Page.tsx'
import { UpgradeList } from './UpgradeList.tsx'
import { Wardrobe } from './Wardrobe.tsx'

type Shelf = 'upgrades' | 'outfits'

export const Workshop = () => {
  const { t } = useI18n()
  const [shelf, setShelf] = useState<Shelf>('upgrades')
  const shelves: { value: Shelf; name: string }[] = [
    { value: 'upgrades', name: t.upgradeShelf },
    { value: 'outfits', name: t.outfitShelf },
  ]
  return (
    <Page title={t.workshop}>
      <div className="shelves">
        <Choice value={shelf} options={shelves} onChange={setShelf} />
      </div>
      {shelf === 'upgrades' ? <UpgradeList /> : <Wardrobe />}
    </Page>
  )
}
