import { useEffect, useRef, useState } from 'react'
import type { Outfit } from '../content/outfits.ts'
import { Fitting } from '../render/fitting.ts'

const openFitting = (canvas: HTMLCanvasElement) => {
  try {
    return new Fitting(canvas)
  } catch {
    return null
  }
}

export const OutfitPreview = ({ outfit, name }: { outfit: Outfit | null; name: string }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [fitting, setFitting] = useState<Fitting | null>(null)

  useEffect(() => {
    const element = canvas.current!
    const opened = openFitting(element)
    if (!opened) return
    const observer = new ResizeObserver(() => opened.resize(element.clientWidth, element.clientHeight))
    observer.observe(element)
    setFitting(opened)
    return () => {
      observer.disconnect()
      opened.dispose()
    }
  }, [])

  useEffect(() => fitting?.dress(outfit), [fitting, outfit])

  return <canvas ref={canvas} className="fitting" role="img" aria-label={name} />
}
