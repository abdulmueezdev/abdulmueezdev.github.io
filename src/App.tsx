import { useEffect } from 'react'
import { SmoothScroll } from './components/SmoothScroll'
import { Preloader } from './components/ui/Preloader'
import { Hero } from './components/Hero/Hero'
import { SelectedWork } from './components/SelectedWork/SelectedWork'
import { SkillsAssets } from './components/SkillsAssets/SkillsAssets'
import { Profile } from './components/Profile/Profile'
import { Contact } from './components/Contact/Contact'

export default function App() {
  useEffect(() => {
    const route = window.location.pathname.replace(/\/+$/, '')
    const target = ({ '/work': 'work', '/skills': 'skills', '/profile': 'profile', '/contact': 'contact' } as Record<string, string>)[route]
    if (!target) return
    const frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <SmoothScroll>
      <Preloader />
      <a className="skip-link" href="/work/">Skip to selected work</a>
      <main>
        <Hero />
        <SelectedWork />
        <SkillsAssets />
        <Profile />
      </main>
      <Contact />
    </SmoothScroll>
  )
}
