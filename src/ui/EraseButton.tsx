import { useState } from 'react'
import { useI18n } from '../i18n/language.ts'
import { eraseProgress } from '../progress/store.ts'

export const EraseButton = () => {
  const { t } = useI18n()
  const [armed, setArmed] = useState(false)
  const press = () => {
    if (armed) eraseProgress()
    setArmed(!armed)
  }
  return (
    <button className="erase" data-armed={armed} onClick={press} onBlur={() => setArmed(false)}>
      {armed ? t.eraseConfirm : t.erase}
    </button>
  )
}
