import { SmoothScroll } from './components/SmoothScroll'
import { lazy, Suspense } from 'react'
import { Hero } from './components/Hero/Hero'
import { SelectedWork } from './components/SelectedWork/SelectedWork'
import { SkillsAssets } from './components/SkillsAssets/SkillsAssets'
import { Profile } from './components/Profile/Profile'
import { Contact } from './components/Contact/Contact'

const CustomCursor = lazy(() => import('./components/ui/CustomCursor'))
const canHover = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches

export default function App() {
  return (
    <>
      <SmoothScroll />
      {canHover && <Suspense fallback={null}><CustomCursor /></Suspense>}
      <a className="skip-link" href="#work">Skip to selected work</a>
      <main>
        <Hero />
        <SelectedWork />
        <SkillsAssets />
        <Profile />
      </main>
      <Contact />
    </>
  )
}
