import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'

import './index.css'
import App from './App.tsx'
import { initTheme } from './lib/theme'

initTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* HashRouter: адреса вида /#/quran/2. Работает на любом хостинге без настройки сервера. */}
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
