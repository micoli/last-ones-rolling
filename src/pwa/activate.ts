const PATIENCE = 3000

const activated = (worker: ServiceWorker) =>
  new Promise<void>((resolve) => {
    worker.addEventListener('statechange', () => {
      if (worker.state === 'activated') resolve()
    })
    // Safari may never report the change.
    setTimeout(resolve, PATIENCE)
    worker.postMessage({ type: 'SKIP_WAITING' })
  })

// The new version may already be active: nothing waits when no service worker controlled the page, or when another tab updated.
export const activateNewVersion = async () => {
  const registration = await navigator.serviceWorker.getRegistration().catch(() => undefined)
  if (registration?.waiting) await activated(registration.waiting)
  location.reload()
}
