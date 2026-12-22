import React, { useEffect, useRef, useState, useCallback } from 'react'
import { TECH_ITEMS, type TechItem } from './techData'
import { TechLogos } from './techLogos'

interface SphereNode extends TechItem {
  baseX: number
  baseY: number
  baseZ: number
}

const RADIUS_X = 165
const RADIUS_Y = 145

const SPHERE_NODES: SphereNode[] = TECH_ITEMS.map((item, i) => {
  const n = TECH_ITEMS.length
  const phi = Math.acos(-1 + (2 * i + 1) / n)
  const theta = Math.sqrt(n * Math.PI) * phi
  return {
    ...item,
    baseX: Math.cos(theta) * Math.sin(phi),
    baseY: Math.sin(theta) * Math.sin(phi),
    baseZ: Math.cos(phi),
  }
})

function projectNode(node: SphereNode, cosX: number, sinX: number, cosY: number, sinY: number) {
  const x1 = node.baseX * cosY - node.baseZ * sinY
  const z1 = node.baseZ * cosY + node.baseX * sinY
  const y1 = node.baseY * cosX - z1 * sinX
  const z2 = z1 * cosX + node.baseY * sinX
  const scale = Math.max(0.9, Math.min(1.25, (z2 + 2.0) / 2.5))
  const opacity = Math.max(0.38, Math.min(1.0, (z2 + 1.25) / 2.1))
  return { x: x1, y: y1, z: z2, scale, opacity }
}

export function TechGlobe() {
  const containerRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [grid, setGrid] = useState(() =>
    !matchMedia('(max-width: 700px)').matches && matchMedia('(pointer: coarse), (hover: none), (prefers-reduced-motion: reduce)').matches,
  )
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mobile = matchMedia('(max-width: 700px)')
    const fallback = matchMedia('(pointer: coarse), (hover: none), (prefers-reduced-motion: reduce)')
    const syncGrid = () => setGrid(!mobile.matches && fallback.matches)
    syncGrid()
    mobile.addEventListener('change', syncGrid)
    fallback.addEventListener('change', syncGrid)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const pause = () => { if (media.matches) setPaused(true) }
    media.addEventListener('change', pause)
    return () => {
      mobile.removeEventListener('change', syncGrid)
      fallback.removeEventListener('change', syncGrid)
      media.removeEventListener('change', pause)
    }
  }, [])
  const isHoveredRef = useRef(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  const rotRef = useRef({
    rx: 0.15,
    ry: 0.25,
    vx: 0.002,
    vy: 0.0035,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
  })

  // Direct DOM transform writes via refs keep projection outside React rendering.
  useEffect(() => {
    if (grid || paused) return
    const el = containerRef.current
    if (!el) return

    let animationFrameId = 0
    let lastFrame: number | null = null
    let isVisible = false
    const sync = () => {
      if (document.hidden || !isVisible) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId)
        animationFrameId = 0
        lastFrame = null
      } else if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(updateProjection)
      }
    }
    const updateProjection = (now: number) => {
      animationFrameId = 0
      if (document.hidden || !isVisible) return
      const deltaTime = Math.min(lastFrame === null ? 1000 / 60 : now - lastFrame, 32)
      const frameScale = deltaTime / (1000 / 60)
      lastFrame = now

      const rot = rotRef.current
      if (!rot.isDragging) {
        const speedMultiplier = isHoveredRef.current ? 0 : 1
        rot.rx += rot.vx * speedMultiplier * frameScale
        rot.ry += rot.vy * speedMultiplier * frameScale

        rot.vx *= Math.pow(0.96, frameScale)
        rot.vy *= Math.pow(0.96, frameScale)
        if (Math.abs(rot.vx) < 0.001) rot.vx = 0.0012
        if (Math.abs(rot.vy) < 0.0015) rot.vy = 0.0025
      }

      const cosX = Math.cos(rot.rx)
      const sinX = Math.sin(rot.rx)
      const cosY = Math.cos(rot.ry)
      const sinY = Math.sin(rot.ry)

      for (let i = 0; i < SPHERE_NODES.length; i++) {
        const el = nodeRefs.current[i]
        if (!el) continue

        const { x, y, scale, opacity } = projectNode(SPHERE_NODES[i], cosX, sinX, cosY, sinY)
        const posX = x * RADIUS_X
        const posY = y * RADIUS_Y

        el.style.transform = `translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
        el.style.opacity = opacity.toFixed(3)
      }

      animationFrameId = requestAnimationFrame(updateProjection)
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      sync()
    }, { rootMargin: matchMedia('(max-width: 700px)').matches ? '0px' : '100px' })
    observer.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(animationFrameId)
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [grid, paused])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const rot = rotRef.current
    if (grid || paused) return
    rot.isDragging = true
    rot.lastX = e.clientX
    rot.lastY = e.clientY
    rot.lastMoveTime = e.timeStamp
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }, [grid, paused])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const rot = rotRef.current
    if (!rot.isDragging) return

    const dx = e.clientX - rot.lastX
    const dy = e.clientY - rot.lastY
    const moveScale = Math.max(0.25, Math.min(32 / (1000 / 60), (e.timeStamp - rot.lastMoveTime) / (1000 / 60)))

    rot.ry += dx * 0.007
    rot.rx -= dy * 0.007

    rot.vy = dx * 0.004 / moveScale
    rot.vx = -dy * 0.004 / moveScale

    rot.lastX = e.clientX
    rot.lastY = e.clientY
    rot.lastMoveTime = e.timeStamp
  }, [])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    const rot = rotRef.current
    rot.isDragging = false
    const target = e.currentTarget
    if (target.hasPointerCapture(e.pointerId)) target.releasePointerCapture(e.pointerId)
  }, [])

  const active = TECH_ITEMS.find(item => item.id === activeId)
  return (
    <div className="tech-icon-cloud-wrapper" ref={containerRef} role="group" aria-label="Technologies">
      <div
        className="tech-icon-cloud-scene"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => { isHoveredRef.current = true }}
        onMouseLeave={() => { isHoveredRef.current = false }}
      >
        <div className="tech-cloud-ring ring-h" aria-hidden="true" />
        <div className="tech-cloud-ring ring-v" aria-hidden="true" />
        {SPHERE_NODES.map((node, index) => {
          const cosX = Math.cos(0.15)
          const sinX = Math.sin(0.15)
          const cosY = Math.cos(0.25)
          const sinY = Math.sin(0.25)
          const initial = projectNode(node, cosX, sinX, cosY, sinY)
          const isActive = activeId === node.id

          return (
            <div
              key={node.id}
              ref={(el) => {
                nodeRefs.current[index] = el
              }}
              className="tech-cloud-node"
              style={{
                transform: `translate3d(${(initial.x * RADIUS_X).toFixed(2)}px, ${(initial.y * RADIUS_Y).toFixed(2)}px, 0) scale(${initial.scale.toFixed(3)})`,
                opacity: Number(initial.opacity.toFixed(3)),
              }}
            >
              <button
                type="button"
                className="tech-logo-btn"
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                onMouseEnter={() => setActiveId(node.id)}
                aria-pressed={isActive}
                aria-label={node.name}
                aria-describedby={isActive ? "technology-detail" : undefined}
              >
                <span className="tech-logo-disc">{TechLogos[node.id]}</span>
              </button>
            </div>
          )
        })}
      </div>
      <p id="technology-detail" aria-live="polite">
        {active ? <><strong>{active.name}</strong> · {active.category}<br />{active.description}</> : 'Select a tool to see how I use it.'}
      </p>
      {!grid && (
        <button type="button" className="globe-control" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
          <span className="globe-control-icon" aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
          {paused ? 'Resume rotation' : 'Pause rotation'}
        </button>
      )}
    </div>
  )
}
