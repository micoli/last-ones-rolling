import '../monitoring/instrument.ts'
import '@fontsource/overpass/latin-600.css'
import '@fontsource/overpass/latin-800.css'
import '@fontsource/overpass/latin-900.css'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { initAudio } from '../audio/player.ts'
import { LanguageProvider } from '../i18n/LanguageProvider.tsx'
import { watchLeaderboard } from '../leaderboard/sync.ts'
import { watchInstall } from '../pwa/install.ts'
import { watchVersions } from '../pwa/update.ts'
import { App } from './App.tsx'
import { playLevel } from './navigation.ts'

initAudio()
watchInstall()
watchVersions()
watchLeaderboard()

if (import.meta.env.DEV) {
  const query = new URLSearchParams(location.search)
  if (query.has('level')) playLevel(Number(query.get('level')), Number(query.get('at') ?? 0), query.has('pilot'))
}

// The numbers of the gates are drawn on canvases, which do not wait for the font.
void document.fonts
  .load('900 40px Overpass', '×+−÷0123456789')
  .catch(() => {})
  .then(() => {
    createRoot(document.getElementById('root')!).render(
      <LanguageProvider>
        <App />
      </LanguageProvider>,
    )
  })
