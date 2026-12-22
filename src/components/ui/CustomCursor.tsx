import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

const SPRING = {
  mass: 0.1,
  damping: 10,
  stiffness: 131,
}

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [visible, setVisible] = useState(false)

  const directX = useMotionValue(-100)
  const directY = useMotionValue(-100)
  const directOpacity = useMotionValue(0)

  const springTargetX = useMotionValue(-100)
  const springTargetY = useMotionValue(-100)
  const springTargetOpacity = useMotionValue(0)
  const springTargetScale = useMotionValue(1)

  const xSpring = useSpring(springTargetX, SPRING)
  const ySpring = useSpring(springTargetY, SPRING)
  const opacitySpring = useSpring(springTargetOpacity, SPRING)
  const scaleSpring = useSpring(springTargetScale, SPRING)

  useEffect(() => {

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!finePointer || coarsePointer || reducedMotion) {
      setEnabled(false)
      return
    }

    setEnabled(true)

    const onPointerMove = (e: PointerEvent) => {
      setVisible(true)

      directX.set(e.clientX)
      directY.set(e.clientY)
      directOpacity.set(1)

      springTargetX.set(e.clientX)
      springTargetY.set(e.clientY)
      springTargetOpacity.set(1)

      const target = e.target
      if (target instanceof Element) {
        const themeElement = target.closest('[data-cursor-theme]')
        if (target.closest('.contact-page-overlay')) {
          setTheme('light')
        } else if (themeElement) {
          const cursorTheme = themeElement.getAttribute('data-cursor-theme')

          setTheme(cursorTheme === 'dark' || cursorTheme === 'light' ? 'dark' : 'light')
        } else {

          const section = target.closest('section, footer, header')
          if (section) {
            const id = section.id
            if (id === 'home' || id === 'contact') {
              setTheme('dark')
            } else {
              setTheme('light')
            }
          }
        }

        const interactive = !!target.closest('a, button, input, textarea, select, [role="button"], [role="tab"]')
        springTargetScale.set(interactive ? 1.25 : 1)
      }
    }

    const onPointerEnter = () => {
      setVisible(true)
      directOpacity.set(1)
      springTargetOpacity.set(1)
    }

    const onPointerLeave = () => {
      setVisible(false)
      directOpacity.set(0)
      springTargetOpacity.set(0)
      springTargetScale.set(0)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerenter', onPointerEnter)
    document.addEventListener('pointerleave', onPointerLeave)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerenter', onPointerEnter)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [directX, directY, directOpacity, springTargetX, springTargetY, springTargetOpacity, springTargetScale])

  if (!enabled) return null

  const isDark = theme === 'dark'

  return (
    <div className="skiper61-cursor-container" aria-hidden="true">
      <motion.div
        className="skiper61-simple-dot"
        style={{
          x: directX,
          y: directY,
          opacity: isDark && visible ? directOpacity : 0,
          scale: scaleSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />

      <motion.div
        className="skiper61-spring-dot"
        style={{
          x: xSpring,
          y: ySpring,
          opacity: !isDark && visible ? opacitySpring : 0,
          scale: scaleSpring,
          translateX: '-50%',
          translateY: '-50%',
        }}
      />
    </div>
  )
}
