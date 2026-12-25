const dsn: string | undefined = import.meta.env.VITE_SENTRY_DSN

const start = async (dsn: string) => {
  const Sentry = await import('@sentry/react')
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, urlQueryParams: false, httpBodies: [] },
  })
}

// Without an address to report to, nothing is even loaded.
if (dsn) void start(dsn)
