import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import type { SakugaProgressElement } from './sakuga'
import './progress.js'

export function SendingProgress({ complete }: { complete: boolean }) {
  const ref = useRef<SakugaProgressElement>(null)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const bar = ref.current!
    if (complete) {
      bar.set(1, true)
      return
    }
    bar.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    bar.set(0.1, true)
    if (reduce) return
    const start = performance.now()
    let frame: number
    function advance(now: number) {
      const elapsed = Math.max(0, now - start)
      bar.set(0.1 + 0.89 * elapsed / (elapsed + 1300))
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [complete, reduce])

  return (
    <div className="sakuga-card-progress-layer">
      <sakuga-progress ref={ref} label="Sending your message" done-label="100%" />
      <span role="status">{complete ? 'Message sent' : 'Sending your message…'}</span>
    </div>
  )
}
