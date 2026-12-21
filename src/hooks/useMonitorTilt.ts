import { useEffect, useRef } from 'react'

export function useMonitorTilt() {
  const shellRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return

    const allowTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')

    let frame = 0
    function onMove({ clientX, clientY }: PointerEvent) {
      if (!allowTilt.matches) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = shell!.parentElement!.getBoundingClientRect()
        const x = 3 - (clientY - rect.top) / rect.width * 6
        const y = (clientX - rect.left) / rect.width * 9 - 4.5
        shell!.style.transform = `perspective(780px) rotateX(${x}deg) rotateY(${y}deg) rotate(-4deg)`
      })
    }

    function resetTilt() {
      cancelAnimationFrame(frame)
      shell!.style.removeProperty('transform')
    }

    shell.addEventListener('pointermove', onMove)
    shell.addEventListener('pointerleave', resetTilt)
    allowTilt.addEventListener('change', resetTilt)

    return () => {
      resetTilt()
      shell.removeEventListener('pointermove', onMove)
      shell.removeEventListener('pointerleave', resetTilt)
      allowTilt.removeEventListener('change', resetTilt)
    }
  }, [])

  return shellRef
}
