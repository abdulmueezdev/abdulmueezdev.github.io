import { useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react'
import { ReactLenis, useLenis } from 'lenis/react'
import { inView } from 'motion'
import 'lenis/dist/lenis.css'

const motionAllowed = matchMedia('(prefers-reduced-motion: no-preference)')
const mobileViewport = matchMedia('(max-width: 1023px)')

/** Subscribe to changes without remounting the page or its open dialog. */
function subscribe(listener: () => void) {
  motionAllowed.addEventListener('change', listener)
  return () => motionAllowed.removeEventListener('change', listener)
}

function subscribeViewport(listener: () => void) {
  mobileViewport.addEventListener('change', listener)
  return () => mobileViewport.removeEventListener('change', listener)
}

const reveals = [
  ['.work-mast', 20, 0],
  ['.folio-stage-area', 24, 60],
  ['.work-index', 20, 0],
  ['.profile-photo', 22, 0],
  ['.profile-text', 22, 80],
] as const

const mobileReveals = [
  '.work-mast', '.folio-stage-area', '.work-index',
  '.skills-mast', '.skills-globe-showcase', '.skills-services-showcase',
  '.profile-photo', '.profile-text', '.contact-invite', '.contact-ledger',
].join(',')

const sectionByPath: Record<string, string> = {
  '/': 'home',
  '/work': 'work',
  '/skills': 'skills',
  '/profile': 'profile',
  '/contact': 'contact',
}

const sectionForPath = (pathname: string) =>
  sectionByPath[pathname.replace(/\/+$/, '') || '/']

const scrollEasing = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t))

function SectionNavigation({ children }: { children: ReactNode }) {
  const lenis = useLenis()

  useEffect(() => {
    const scrollToPath = (pathname: string) => {
      const id = sectionForPath(pathname)
      const target = id && document.getElementById(id)
      if (!target) return
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.2, easing: scrollEasing })
      } else {
        target.scrollIntoView({ block: 'start', behavior: motionAllowed.matches ? 'smooth' : 'instant' })
      }
    }

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const source = event.target
      if (!(source instanceof Element)) return
      const link = source.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.hasAttribute('data-contact-open') || link.hasAttribute('download') || (link.target && link.target !== '_self')) return

      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || !sectionForPath(url.pathname)) return

      event.preventDefault()
      if (link.hasAttribute('data-scroll-to-top')) {
        if (lenis) {
          lenis.scrollTo(0, { duration: 1.4, easing: scrollEasing, force: true })
        } else {
          window.scrollTo({ top: 0, behavior: motionAllowed.matches ? 'smooth' : 'instant' })
        }
        window.history.replaceState(null, '', '/')
        return
      }

      scrollToPath(url.pathname)
      const nextUrl = `${url.pathname}${url.search}${url.hash}`
      if (url.href !== window.location.href) window.history.pushState(null, '', nextUrl)
      if (link.classList.contains('skip-link')) {
        const heading = document.getElementById(sectionForPath(url.pathname)!)?.querySelector<HTMLElement>('h1, h2')
        if (heading) {
          heading.tabIndex = -1
          heading.focus({ preventScroll: true })
        }
      }
    }

    const handlePopState = () => scrollToPath(window.location.pathname)
    document.addEventListener('click', handleClick)
    window.addEventListener('popstate', handlePopState)
    return () => {
      document.removeEventListener('click', handleClick)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [lenis])

  return children
}

/** Smooth wheel input and reveal each section once, leaving touch scrolling native. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const enabled = useSyncExternalStore(subscribe, () => motionAllowed.matches)
  const isMobile = useSyncExternalStore(subscribeViewport, () => mobileViewport.matches, () => false)

  useEffect(() => {
    if (!enabled || isMobile) return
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
  }, [enabled, isMobile])

  useLayoutEffect(() => {
    if (!enabled || !isMobile) return
    const elements = document.querySelectorAll<HTMLElement>(mobileReveals)
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('mobile-scroll-revealed')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12 })

    elements.forEach((element, index) => {
      element.style.setProperty('--mobile-reveal-delay', `${index % 3 * 70}ms`)
      element.classList.add('mobile-scroll-reveal')
      observer.observe(element)
    })

    return () => {
      observer.disconnect()
      elements.forEach(element => {
        element.classList.remove('mobile-scroll-reveal', 'mobile-scroll-revealed')
        element.style.removeProperty('--mobile-reveal-delay')
      })
    }
  }, [enabled, isMobile])

  const page = <SectionNavigation>{children}</SectionNavigation>
  return enabled ? <ReactLenis root options={{ lerp: 0.12, smoothWheel: true, syncTouch: false, anchors: true }}>{page}</ReactLenis> : page
}
