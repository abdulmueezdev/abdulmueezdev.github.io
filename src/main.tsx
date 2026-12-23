import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { installSfx } from './utils/sfx'
import './styles/main.css'
import './styles/hero.css'
import './styles/work.css'
import './styles/skills.css'
import './styles/profile.css'
import './styles/surface-motion.css'

installSfx()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
