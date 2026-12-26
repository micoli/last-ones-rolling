import { useEffect, useState } from 'react'
import { loadLevel } from '../content/levels.ts'
import type { Level } from '../content/types.ts'

// A new `attempt` asks again for a level that could not be loaded.
export const useLevel = (id: number, attempt: number) => {
  const [level, setLevel] = useState<Level | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let wanted = true
    setFailed(false)
    loadLevel(id).then(
      (loaded) => wanted && setLevel(loaded),
      () => wanted && setFailed(true),
    )
    return () => {
      wanted = false
    }
  }, [id, attempt])

  return { level: level?.id === id ? level : null, failed }
}
