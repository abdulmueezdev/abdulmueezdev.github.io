import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useMotionValue, useSpring } from 'motion/react'

const SPRING = {
  mass: 0.1,
  damping: 10,
  stiffness: 131,
}

export default function CustomCursor({ dialog }: { dialog: HTMLDialogElement | null }) {
  const springDot = useRef<HTMLDivElement>(null)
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

  useLayoutEffect(() => {
    const orange = getComputedStyle(springDot.current!).backgroundColor

    function updateTheme(target: Element | null) {
      if (!target) return
      const control = target.closest('a, button, input, textarea, select, [role="button"], [role="tab"]')
      const style = getComputedStyle(target)
      const onOrange = style.color === orange || style.backgroundColor === orange ||
        (control && getComputedStyle(control).backgroundColor === orange)
      const dark = !dialog && target.closest('[data-cursor-theme="dark"]')
      setTheme(onOrange || dark ? 'dark' : 'light')
      springTargetScale.set(control ? 1.25 : 1)
    }

    updateTheme(document.elementFromPoint(directX.get(), directY.get()))
    const onPointerMove = (e: PointerEvent) => {
      setVisible(true)

      directX.set(e.clientX)
      directY.set(e.clientY)
      directOpacity.set(1)

      springTargetX.set(e.clientX)
      springTargetY.set(e.clientY)
      springTargetOpacity.set(1)
    }

    const onPointerOver = (event: PointerEvent) => {
      onPointerMove(event)
      updateTheme(event.target instanceof Element ? event.target : null)
    }

    const onPointerLeave = () => {
      setVisible(false)
      directOpacity.set(0)
      springTargetOpacity.set(0)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver)
    document.addEventListener('pointerleave', onPointerLeave)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [dialog, directX, directY, directOpacity, springTargetX, springTargetY, springTargetOpacity, springTargetScale])

  const isDark = theme === 'dark'

  return createPortal(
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
        ref={springDot}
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
    </div>,
    dialog ?? document.body,
  )
}
