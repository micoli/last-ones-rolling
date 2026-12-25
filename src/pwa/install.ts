import { create } from 'zustand'

interface InstallEvent extends Event {
  prompt: () => Promise<void>
}

interface Install {
  // Android and desktop browsers offer to install from the page itself.
  ask: (() => void) | null
  // Safari on iOS cannot: the player has to go through the Share menu.
  byHand: boolean
}

const isInstalled = () =>
  matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ||
  ('standalone' in navigator && navigator.standalone === true)

const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

export const useInstall = create<Install>(() => ({ ask: null, byHand: false }))

export const watchInstall = () => {
  if (isInstalled()) return
  useInstall.setState({ byHand: isIos() })
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    const { prompt } = event as InstallEvent
    // The browser accepts a single call for each event, and sends another one if the player says no.
    const ask = () => {
      useInstall.setState({ ask: null })
      void prompt.call(event)
    }
    useInstall.setState({ ask })
  })
  addEventListener('appinstalled', () => useInstall.setState({ ask: null, byHand: false }))
}
