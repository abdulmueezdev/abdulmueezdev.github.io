import { useEffect, useSyncExternalStore } from 'react'
import { ReactLenis } from 'lenis/react'
import { inView } from 'motion'
import 'lenis/dist/lenis.css'

const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)')

/** Subscribe to changes without remounting the page or its open dialog. */
function subscribe(listener: () => void) {
  motionAllowed.addEventListener('change', listener)
  return () => motionAllowed.removeEventListener('change', listener)
}

const reveals = [
  ['.work-mast', 20, 0],
  ['.folio-stage-area', 24, 60],
  ['.work-index', 20, 0],
  ['.profile-photo', 22, 0],
  ['.profile-text', 22, 80],
] as const

/** Smooth wheel input and reveal each section once, leaving touch scrolling native. */
export function SmoothScroll() {
  const enabled = useSyncExternalStore(subscribe, () => motionAllowed.matches)

  useEffect(() => {
    if (!enabled) return
    const animations: Animation[] = []
    const observers = reveals.map(([selector, y, delay]) =>
      inView(selector, element => {
        const scale = selector === '.profile-photo' ? 0.985 : 1
        animations.push(element.animate([
          { opacity: 0, transform: `translateY(${y}px) scale(${scale})` },
          { opacity: 1, transform: 'none' },
        ], { duration: 550, delay, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' }))
      })
    )
    return () => {
      observers.forEach(stop => stop())
      animations.forEach(animation => animation.cancel())
    }
  }, [enabled])

  return enabled ? <ReactLenis root options={{ lerp: 0.12, smoothWheel: true, syncTouch: false, anchors: true }} /> : null
}
