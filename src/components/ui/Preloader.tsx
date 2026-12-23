import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLenis } from 'lenis/react'
import '../../styles/preloader.css'

const STORAGE_KEY = 'am_portfolio_preloader_seen'
const WORDS = ['Hello', 'Bonjour', 'Ciao', 'Olá', 'やあ', 'Hallå', 'Guten Tag', 'Hallo', 'السلام علیکم', 'Welcome']

function canShowFirstVisitPreloader() {
  if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return false
  }
}

export function Preloader() {
  const lenis = useLenis()
  const [shouldShow] = useState(canShowFirstVisitPreloader)
  const [isActive, setIsActive] = useState(shouldShow)
  const [isMounted, setIsMounted] = useState(shouldShow)
  const [index, setIndex] = useState(0)
  const overflowRef = useRef<{ html: string; body: string } | null>(null)

  const releaseScroll = useCallback(() => {
    if (!overflowRef.current) return
    document.documentElement.style.overflow = overflowRef.current.html
    document.body.style.overflow = overflowRef.current.body
    overflowRef.current = null
    lenis?.start()
  }, [lenis])

  useLayoutEffect(() => {
    if (!isMounted) return
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Private browsing can disable session storage.
    }
    overflowRef.current = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow,
    }
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    lenis?.stop()
    return releaseScroll
  }, [isMounted, lenis, releaseScroll])

  useEffect(() => {
    if (!isActive) return
    const delay = index === 0 ? 800 : index === WORDS.length - 1 ? 500 : 140
    const timer = window.setTimeout(() => {
      if (index === WORDS.length - 1) setIsActive(false)
      else setIndex(current => current + 1)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [index, isActive])

  const handleExitComplete = useCallback(() => {
    releaseScroll()
    setIsMounted(false)
  }, [releaseScroll])

  if (!isMounted) return null

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isActive && (
        <motion.div
          key="multilingual-hello-preloader"
          className="preloader-curtain"
          aria-hidden="true"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '-100%', transition: { duration: 0.8, delay: 0.2, ease: [0.76, 0, 0.24, 1] } }}
        >
          <p className="preloader-word">
            <span className="preloader-dot" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={WORDS[index]}
                dir="auto"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.2 } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
              >
                {WORDS[index]}
              </motion.span>
            </AnimatePresence>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
