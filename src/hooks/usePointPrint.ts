import { useEffect, useRef, useCallback } from 'react'

interface TrackerNode {
  x: number
  y: number
  baseX: number
  baseY: number
  vx: number
  vy: number
  id: string
  normCoords: string
  zCoord: string
  isActive?: boolean
}

const VOID_BG_32 = 0xff0c0b0b // #0b0b0c in little-endian ABGR (0xAABBGGRR)
const EMBER = '#ff6436'

const TRACKER_CONFIG = [
  { id: '01', rx: 0.31, ry: 0.49, normCoords: '-0.15 -0.07', zCoord: '+0.05', isActive: true },
  { id: '02', rx: 0.46, ry: 0.36, normCoords: '+0.06 +0.44', zCoord: '-0.01' },
  { id: '03', rx: 0.65, ry: 0.46, normCoords: '+0.47 -0.07', zCoord: '-0.14' },
  { id: '04', rx: 0.68, ry: 0.20, normCoords: '+0.51 +0.74', zCoord: '-0.25' },
  { id: '05', rx: 0.33, ry: 0.58, normCoords: '-0.22 -0.70', zCoord: '-0.06' },
  { id: '06', rx: 0.62, ry: 0.62, normCoords: '+0.35 -0.60', zCoord: '-0.12' },
  { id: '07', rx: 0.22, ry: 0.38, normCoords: '-0.51 +0.30', zCoord: '-0.42' },
  { id: '08', rx: 0.44, ry: 0.16, normCoords: '-0.24 +0.88', zCoord: '-0.34' },
  { id: '09', rx: 0.58, ry: 0.37, normCoords: '+0.43 +0.17', zCoord: '-0.21' },
]

const VECTOR_LINKS: [number, number][] = [
  [0, 1], [1, 3], [1, 8], [6, 7], [7, 0],
  [0, 4], [4, 5], [5, 2], [2, 3], [8, 1],
  [0, 6], [2, 8],
]

function createPrng(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createTrackers(w: number, h: number): TrackerNode[] {
  const rand = createPrng(0x243f6a88)
  return TRACKER_CONFIG.map((cfg) => ({
    x: cfg.rx * w,
    y: cfg.ry * h,
    baseX: cfg.rx * w,
    baseY: cfg.ry * h,
    vx: (rand() - 0.5) * 0.10,
    vy: (rand() - 0.5) * 0.10,
    id: cfg.id,
    normCoords: cfg.normCoords,
    zCoord: cfg.zCoord,
    isActive: cfg.isActive,
  }))
}

export function usePointPrint() {
  return useGatherPortrait()
}

export function useGatherPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  const stateRef = useRef({
    width: 0,
    height: 0,
    dpr: 1,
    count: 0,
    x: new Float32Array(0),
    y: new Float32Array(0),
    baseX: new Float32Array(0),
    baseY: new Float32Array(0),
    vx: new Float32Array(0),
    vy: new Float32Array(0),
    mass: new Float32Array(0),
    swirl: new Float32Array(0),
    color32: new Uint32Array(0),
    imageData: null as ImageData | null,
    buf32: null as Uint32Array | null,
    restBuf32: null as Uint32Array | null,
    pointer: null as { x: number; y: number } | null,
    pointerIsTouch: false,
    frame: 0,
    preparing: false,
    animating: false,
    visible: false,
    painted: false,
    reducedMotion: false,
    finePointer: false,
    lastPointerMs: 0,
    trackers: [] as TrackerNode[],
    tick: 0,
    settleCount: 0,
  })
  const prepareFrameRef = useRef(0)
  const prepareGenerationRef = useRef(0)

  const renderGather = useCallback(() => {
    const s = stateRef.current
    s.frame = 0
    if (s.preparing) return
    const canvas = canvasRef.current
    if (!canvas || !s.buf32 || !s.imageData || s.count === 0) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cw = canvas.width
    const ch = canvas.height
    const w = s.width
    const h = s.height
    const dpr = s.dpr
    if (!w || !h || !cw || !ch) return

    const reducedMotion = s.reducedMotion
    const hasPointer = Boolean(s.pointer && !reducedMotion)

    let activeMovement = 0
    if (s.animating && !reducedMotion) {
      const pX = s.pointer ? s.pointer.x : -9999
      const pY = s.pointer ? s.pointer.y : -9999
      const boundRadius = s.pointerIsTouch ? 64 : 52
      const boundRadiusSq = boundRadius * boundRadius
      const sigma = s.pointerIsTouch ? 26 : 22
      const twoSigmaSq = 2 * sigma * sigma

      for (let i = 0; i < s.count; i++) {
        let px = s.x[i]
        let py = s.y[i]
        let pvx = s.vx[i]
        let pvy = s.vy[i]

        if (hasPointer) {
          const dx = px - pX
          const dy = py - pY
          const distSq = dx * dx + dy * dy

          if (distSq < boundRadiusSq) {
            const influence = Math.exp(-distSq / twoSigmaSq)
            const dist = Math.sqrt(distSq) + 6
            const fRad = influence * 1.15
            const fCurl = influence * 1.45 * s.swirl[i]

            pvx += ((dx / dist) * fRad - (dy / dist) * fCurl) / s.mass[i]
            pvy += ((dy / dist) * fRad + (dx / dist) * fCurl) / s.mass[i]
          }
        }

        const springX = (s.baseX[i] - px) * 0.065
        const springY = (s.baseY[i] - py) * 0.065

        pvx = (pvx + springX) * 0.82
        pvy = (pvy + springY) * 0.82

        px += pvx
        py += pvy

        s.x[i] = px
        s.y[i] = py
        s.vx[i] = pvx
        s.vy[i] = pvy

        activeMovement += Math.abs(pvx) + Math.abs(pvy)
      }

      if (!s.pointer) {
        if (activeMovement < s.count * 0.012) {
          s.settleCount++
          if (s.settleCount > 6) {
            for (let i = 0; i < s.count; i++) {
              s.x[i] = s.baseX[i]
              s.y[i] = s.baseY[i]
              s.vx[i] = 0
              s.vy[i] = 0
            }
            s.animating = false
            s.settleCount = 0
          }
        } else {
          s.settleCount = 0
        }
      } else if (performance.now() - s.lastPointerMs > 220 && activeMovement < s.count * 0.012) {
        s.settleCount++
        if (s.settleCount > 10) {
          s.animating = false
          s.settleCount = 0
        }
      } else {
        s.settleCount = 0
      }
    }

    const buf = s.buf32
    if (!s.animating && s.restBuf32 && s.restBuf32.length === buf.length) {
      buf.set(s.restBuf32)
    } else {
      buf.fill(VOID_BG_32)
      const isRetina = dpr > 1.25
      for (let i = 0; i < s.count; i++) {
        const bx = Math.round(s.x[i] * dpr)
        const by = Math.round(s.y[i] * dpr)
        if (bx >= 0 && bx < cw && by >= 0 && by < ch) {
          const idx = by * cw + bx
          const col = s.color32[i]
          buf[idx] = col
          if (isRetina) {
            if (bx + 1 < cw) buf[idx + 1] = col
            if (by + 1 < ch) buf[idx + cw] = col
            if (bx + 1 < cw && by + 1 < ch) buf[idx + cw + 1] = col
          }
        }
      }
    }

    ctx.putImageData(s.imageData, 0, 0)
    s.painted = true

    ctx.save()
    ctx.scale(dpr, dpr)

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'
    ctx.lineWidth = 0.75
    ctx.beginPath()
    const xStep = Math.max(14, Math.round(w / 32))
    const yStep = Math.max(14, Math.round(h / 32))

    for (let x = xStep; x < w - 2; x += xStep) {
      const isMajor = Math.round(x / xStep) % 4 === 0
      const tickLen = isMajor ? 6 : 3
      ctx.moveTo(x, 0)
      ctx.lineTo(x, tickLen)
      ctx.moveTo(x, h)
      ctx.lineTo(x, h - tickLen)
    }
    for (let y = yStep; y < h - 2; y += yStep) {
      const isMajor = Math.round(y / yStep) % 4 === 0
      const tickLen = isMajor ? 6 : 3
      ctx.moveTo(0, y)
      ctx.lineTo(tickLen, y)
      ctx.moveTo(w, y)
      ctx.lineTo(w - tickLen, y)
    }
    ctx.stroke()

    const crossSpan = 10
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = 0.75
    const cornerOffsets = [
      [8, 8],
      [w - 8, 8],
      [8, h - 8],
      [w - 8, h - 8],
    ]
    ctx.beginPath()
    for (const [cx, cy] of cornerOffsets) {
      ctx.moveTo(cx - crossSpan / 2, cy)
      ctx.lineTo(cx + crossSpan / 2, cy)
      ctx.moveTo(cx, cy - crossSpan / 2)
      ctx.lineTo(cx, cy + crossSpan / 2)
    }
    ctx.stroke()

    if (s.animating && !reducedMotion) {
      s.tick++
      for (const t of s.trackers) {
        t.x += t.vx
        t.y += t.vy
        if (hasPointer && s.pointer) {
          const tdx = t.x - s.pointer.x
          const tdy = t.y - s.pointer.y
          const tdist = Math.hypot(tdx, tdy)
          if (tdist < 52) {
            const tpush = (1 - tdist / 52) * 2.0
            t.x += (tdx / Math.max(1, tdist)) * tpush * 0.1
            t.y += (tdy / Math.max(1, tdist)) * tpush * 0.1
          }
        }
        const dx = t.x - t.baseX
        const dy = t.y - t.baseY
        if (Math.abs(dx) > 6) t.vx = -t.vx * 0.85
        if (Math.abs(dy) > 6) t.vy = -t.vy * 0.85
      }
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)'
    ctx.lineWidth = 0.75
    ctx.beginPath()
    for (const [fromIdx, toIdx] of VECTOR_LINKS) {
      const a = s.trackers[fromIdx]
      const b = s.trackers[toIdx]
      if (a && b) {
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
      }
    }
    ctx.stroke()

    const bSpan = 11
    const bArm = 4.5
    for (let i = 0; i < s.trackers.length; i++) {
      const t = s.trackers[i]
      const isActive = t.isActive

      ctx.strokeStyle = isActive ? 'rgba(255, 100, 54, 0.85)' : 'rgba(255, 255, 255, 0.45)'
      ctx.lineWidth = 0.85
      ctx.beginPath()
      ctx.moveTo(t.x - bSpan, t.y - bSpan + bArm)
      ctx.lineTo(t.x - bSpan, t.y - bSpan)
      ctx.lineTo(t.x - bSpan + bArm, t.y - bSpan)
      ctx.moveTo(t.x + bSpan - bArm, t.y - bSpan)
      ctx.lineTo(t.x + bSpan, t.y - bSpan)
      ctx.lineTo(t.x + bSpan + bArm, t.y - bSpan)
      ctx.moveTo(t.x - bSpan, t.y + bSpan - bArm)
      ctx.lineTo(t.x - bSpan, t.y + bSpan)
      ctx.lineTo(t.x - bSpan + bArm, t.y + bSpan)
      ctx.moveTo(t.x + bSpan - bArm, t.y + bSpan)
      ctx.lineTo(t.x + bSpan, t.y + bSpan)
      ctx.lineTo(t.x + bSpan, t.y + bSpan - bArm)
      ctx.stroke()

      if (isActive) {
        ctx.fillStyle = EMBER
        ctx.fillRect(t.x - 1, t.y - 1, 2, 2)
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
        ctx.lineWidth = 0.75
        ctx.beginPath()
        ctx.moveTo(t.x - 2, t.y)
        ctx.lineTo(t.x + 2, t.y)
        ctx.moveTo(t.x, t.y - 2)
        ctx.lineTo(t.x, t.y + 2)
        ctx.stroke()
      }

      const label = `${t.id} ${t.normCoords} ${t.zCoord}`
      ctx.font = '500 9px "IBM Plex Mono", monospace'
      ctx.fillStyle = isActive ? 'rgba(255, 120, 80, 0.90)' : 'rgba(255, 255, 255, 0.65)'
      ctx.fillText(label, t.x + bSpan + 4, t.y + 3)
    }

    ctx.font = '500 8.5px "IBM Plex Mono", monospace'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)'
    ctx.fillText('01 / 01  PORTRAIT', 12, 16)
    ctx.fillText('DRIFT 40', w - 58, 16)
    ctx.fillText('524,288 PTS', 12, h - 10)
    ctx.fillText('TRACK+LINKS+MARKS', w - 105, h - 10)

    ctx.restore()

    if (!reducedMotion && s.visible && !document.hidden && s.animating) {
      s.frame = requestAnimationFrame(renderGather)
    }
  }, [])

  const scheduleRender = useCallback(() => {
    const s = stateRef.current
    if (!s.frame && !s.preparing && s.visible && !document.hidden) {
      s.frame = requestAnimationFrame(renderGather)
    }
  }, [renderGather])

  const prepare = useCallback((img: HTMLImageElement) => {
    const mount = frameRef.current
    const canvas = canvasRef.current
    const s = stateRef.current
    if (!mount || !canvas || !img.naturalWidth) return

    const rect = mount.getBoundingClientRect()
    const w = Math.round(rect.width || mount.clientWidth || 440)
    const h = Math.round(rect.height || mount.clientHeight || Math.round(w / 0.91))
    if (!w || !h) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cw = Math.round(w * dpr)
    const ch = Math.round(h * dpr)

    // Ignore sub-pixel scroll/zoom layout jitter (<2px) to prevent canvas wipe flicker
    if (
      (s.preparing || (s.count > 0 && s.painted)) &&
      Math.abs(s.width - w) < 2 &&
      Math.abs(s.height - h) < 2 &&
      s.dpr === dpr
    ) {
      return
    }

    s.width = w
    s.height = h
    s.dpr = dpr
    if (prepareFrameRef.current) cancelAnimationFrame(prepareFrameRef.current)
    prepareFrameRef.current = 0
    if (s.frame) cancelAnimationFrame(s.frame)
    s.frame = 0
    s.animating = false
    s.preparing = true
    s.painted = false
    const generation = ++prepareGenerationRef.current

    if (canvas.width !== cw) canvas.width = cw
    if (canvas.height !== ch) canvas.height = ch

    const sampleCanvas = document.createElement('canvas')
    sampleCanvas.width = w
    sampleCanvas.height = h
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true })
    if (!sampleCtx) {
      s.preparing = false
      return
    }

    const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight)
    const fitW = img.naturalWidth * cover
    const fitH = img.naturalHeight * cover
    const offX = (w - fitW) * 0.5
    const offY = (h - fitH) * 0.67
    sampleCtx.drawImage(img, offX, offY, fitW, fitH)

    let pixels: Uint8ClampedArray
    try {
      pixels = sampleCtx.getImageData(0, 0, w, h).data
    } catch {
      s.preparing = false
      return
    }

    const pitch = 1.35
    const cols = Math.round(w / pitch)
    const rows = Math.round(h / pitch)
    const maxParticles = cols * rows

    const tempX = new Float32Array(maxParticles)
    const tempY = new Float32Array(maxParticles)
    const tempColor = new Uint32Array(maxParticles)
    const tempMass = new Float32Array(maxParticles)
    const tempSwirl = new Float32Array(maxParticles)

    const rand = createPrng(0x9e3779b9)

    const getLum = (sx: number, sy: number) => {
      const clx = Math.min(w - 1, Math.max(0, sx))
      const cly = Math.min(h - 1, Math.max(0, sy))
      const idx = (cly * w + clx) * 4
      return (pixels[idx] * 0.2126 + pixels[idx + 1] * 0.7152 + pixels[idx + 2] * 0.0722) / 255
    }

    let row = 0
    let count = 0
    const processRows = () => {
      if (generation !== prepareGenerationRef.current || document.hidden) {
        if (generation === prepareGenerationRef.current) {
          prepareFrameRef.current = 0
          s.preparing = false
        }
        return
      }

      const startedAt = performance.now()
      while (row < rows && performance.now() - startedAt < 3) {
        for (let c = 0; c < cols; c++) {
          const jx = (c + 0.08 + rand() * 0.84) * pitch
          const jy = (row + 0.08 + rand() * 0.84) * pitch

          const sx = Math.floor(jx)
          const sy = Math.floor(jy)
          if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue

          const lum = getLum(sx, sy)
          const lumL = getLum(sx - 1, sy)
          const lumR = getLum(sx + 1, sy)
          const lumU = getLum(sx, sy - 1)
          const lumD = getLum(sx, sy + 1)
          const edge = Math.abs(lumR - lumL) + Math.abs(lumD - lumU)

          let prob = 0.86
          if (lum > 0.4) {
            prob = 0.95
          } else if (lum < 0.08) {
            prob = 0.70
          }

          if (rand() <= prob) {
            tempX[count] = jx
            tempY[count] = jy

            const tonal = Math.min(1, Math.max(0, Math.pow(lum, 0.88) * 1.05 + edge * 0.22))
            const rCol = Math.round(11 + (242 - 11) * tonal)
            const gCol = Math.round(11 + (242 - 11) * tonal)
            const bCol = Math.round(12 + (238 - 12) * tonal)
            tempColor[count] = (0xff << 24) | (bCol << 16) | (gCol << 8) | rCol

            tempMass[count] = 0.85 + rand() * 0.55
            tempSwirl[count] = (rand() > 0.5 ? 1 : -1) * (0.8 + rand() * 0.6)
            count++
          }
        }
        row++
      }
      if (row < rows) {
        prepareFrameRef.current = requestAnimationFrame(processRows)
        return
      }

      s.count = count
      s.x = new Float32Array(count)
      s.y = new Float32Array(count)
      s.baseX = new Float32Array(count)
      s.baseY = new Float32Array(count)
      s.vx = new Float32Array(count)
      s.vy = new Float32Array(count)
      s.mass = new Float32Array(count)
      s.swirl = new Float32Array(count)
      s.color32 = new Uint32Array(count)

      const ctx = canvas.getContext('2d')
      if (!ctx) {
        s.preparing = false
        prepareFrameRef.current = 0
        return
      }
      s.imageData = ctx.createImageData(cw, ch)
      s.buf32 = new Uint32Array(s.imageData.data.buffer)
      const rest = new Uint32Array(cw * ch)
      rest.fill(VOID_BG_32)
      const isRetina = dpr > 1.25
      let index = 0

      const rasterize = () => {
        if (generation !== prepareGenerationRef.current || document.hidden) {
          if (generation === prepareGenerationRef.current) {
            prepareFrameRef.current = 0
            s.preparing = false
          }
          return
        }

        const startedAt = performance.now()
        while (index < count && performance.now() - startedAt < 3) {
          s.x[index] = s.baseX[index] = tempX[index]
          s.y[index] = s.baseY[index] = tempY[index]
          s.color32[index] = tempColor[index]
          s.mass[index] = tempMass[index]
          s.swirl[index] = tempSwirl[index]

          const bx = Math.round(tempX[index] * dpr)
          const by = Math.round(tempY[index] * dpr)
          if (bx >= 0 && bx < cw && by >= 0 && by < ch) {
            const pixel = by * cw + bx
            const color = tempColor[index]
            rest[pixel] = color
            if (isRetina) {
              if (bx + 1 < cw) rest[pixel + 1] = color
              if (by + 1 < ch) rest[pixel + cw] = color
              if (bx + 1 < cw && by + 1 < ch) rest[pixel + cw + 1] = color
            }
          }
          index++
        }

        if (index < count) {
          prepareFrameRef.current = requestAnimationFrame(rasterize)
          return
        }

        prepareFrameRef.current = 0
        s.restBuf32 = rest
        s.trackers = createTrackers(w, h)
        s.preparing = false
        s.painted = false
        renderGather()
      }

      prepareFrameRef.current = requestAnimationFrame(rasterize)
    }

    prepareFrameRef.current = requestAnimationFrame(processRows)
  }, [renderGather])

  useEffect(() => {
    const mount = frameRef.current
    const canvas = canvasRef.current
    if (!mount || !canvas) return

    const s = stateRef.current
    const motionPref = matchMedia('(prefers-reduced-motion: reduce)')
    const pointerPref = matchMedia('(hover: hover) and (pointer: fine)')
    s.reducedMotion = motionPref.matches
    s.finePointer = pointerPref.matches

    const onMediaChange = () => {
      s.reducedMotion = motionPref.matches
      s.finePointer = pointerPref.matches
      if (s.reducedMotion && s.frame) {
        cancelAnimationFrame(s.frame)
        s.frame = 0
        s.animating = false
        renderGather()
      }
    }
    motionPref.addEventListener('change', onMediaChange)
    pointerPref.addEventListener('change', onMediaChange)

    let img: HTMLImageElement | null = new Image()
    img.decoding = 'async'
    let imageReady = false
    let decodePending = false
    const decodePortrait = () => {
      const image = img
      if (!image || imageReady || decodePending) return
      decodePending = true
      void image.decode().then(() => {
        if (img !== image) return
        imageReady = true
        prepare(image)
      }, () => {
        if (img !== image) return
        decodePending = false
        if (image.complete && image.naturalWidth) {
          imageReady = true
          prepare(image)
        }
      })
    }
    const loadPortrait = () => {
      if (!img) return
      if (!img.src) img.src = '/assets/portrait.webp'
      decodePortrait()
    }
    img.onload = decodePortrait
    let portraitIdleId: number | undefined
    let portraitTimerId: number | undefined
    if (typeof window.requestIdleCallback === 'function') {
      portraitIdleId = window.requestIdleCallback(loadPortrait, { timeout: 250 })
    } else {
      portraitTimerId = window.setTimeout(loadPortrait, 250)
    }

    let touchReleaseTimer = 0
    const releasePointer = () => {
      if (touchReleaseTimer) {
        window.clearTimeout(touchReleaseTimer)
        touchReleaseTimer = 0
      }
      s.pointer = null
      s.pointerIsTouch = false
      if (!s.preparing && !s.reducedMotion && s.count > 0) {
        s.settleCount = 0
        s.animating = true
        scheduleRender()
      }
    }

    const scheduleTouchRelease = (delayMs: number) => {
      if (touchReleaseTimer) window.clearTimeout(touchReleaseTimer)
      touchReleaseTimer = window.setTimeout(releasePointer, delayMs)
    }

    const wakeAtClientXY = (clientX: number, clientY: number, isTouch: boolean) => {
      if (s.reducedMotion || s.preparing) return
      if (touchReleaseTimer) {
        window.clearTimeout(touchReleaseTimer)
        touchReleaseTimer = 0
      }
      const bounds = mount.getBoundingClientRect()
      s.pointer = { x: clientX - bounds.left, y: clientY - bounds.top }
      s.pointerIsTouch = isTouch
      s.lastPointerMs = performance.now()
      s.settleCount = 0
      s.animating = true
      scheduleRender()
      if (isTouch) {
        scheduleTouchRelease(320)
      }
    }

    const wakeFromPointer = (e: PointerEvent) => {
      const isTouch = e.pointerType !== 'mouse'
      if (!isTouch && !s.finePointer) return
      wakeAtClientXY(e.clientX, e.clientY, isTouch)
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        scheduleTouchRelease(160)
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (!touch) return
      wakeAtClientXY(touch.clientX, touch.clientY, true)
    }

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0]
      if (!touch) return
      wakeAtClientXY(touch.clientX, touch.clientY, true)
    }

    const onTouchEnd = () => {
      scheduleTouchRelease(160)
    }

    mount.addEventListener('pointerenter', wakeFromPointer, { passive: true })
    mount.addEventListener('pointerdown', wakeFromPointer, { passive: true })
    mount.addEventListener('pointermove', wakeFromPointer, { passive: true })
    mount.addEventListener('pointerup', onPointerUp, { passive: true })
    mount.addEventListener('pointerleave', releasePointer, { passive: true })
    mount.addEventListener('pointercancel', releasePointer, { passive: true })
    mount.addEventListener('touchstart', onTouchStart, { passive: true })
    mount.addEventListener('touchmove', onTouchMove, { passive: true })
    mount.addEventListener('touchend', onTouchEnd, { passive: true })
    mount.addEventListener('touchcancel', releasePointer, { passive: true })

    const onVisibilityChange = () => {
      if (document.hidden && s.frame) {
        cancelAnimationFrame(s.frame)
        s.frame = 0
      } else if (!document.hidden && s.visible && s.animating) {
        scheduleRender()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
      if (s.visible) {
        if (img && !img.src) loadPortrait()
        if (!s.preparing && (s.count === 0 || !s.painted) && imageReady && img?.naturalWidth) {
          prepare(img)
        } else if (s.animating) {
          scheduleRender()
        }
      } else {
        if (s.frame) {
          cancelAnimationFrame(s.frame)
          s.frame = 0
        }
        s.pointer = null
        s.settleCount = 0
        if (s.animating && s.count > 0) {
          s.x.set(s.baseX)
          s.y.set(s.baseY)
          s.vx.fill(0)
          s.vy.fill(0)
          s.animating = false
          renderGather()
        }
      }
    }, { rootMargin: '250px' })
    io.observe(mount)

    const ro = new ResizeObserver((entries) => {
      if (!img || !img.naturalWidth) return
      const entry = entries[0]
      const w = Math.round(entry?.contentRect.width || mount.clientWidth || 0)
      const h = Math.round(entry?.contentRect.height || mount.clientHeight || 0)
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (s.count > 0 && Math.abs(s.width - w) < 2 && Math.abs(s.height - h) < 2 && s.dpr === dpr) {
        return
      }
      prepare(img)
    })
    ro.observe(mount)

    return () => {
      if (portraitIdleId !== undefined) window.cancelIdleCallback(portraitIdleId)
      if (portraitTimerId !== undefined) window.clearTimeout(portraitTimerId)
      if (touchReleaseTimer) {
        window.clearTimeout(touchReleaseTimer)
        touchReleaseTimer = 0
      }
      mount.removeEventListener('pointerenter', wakeFromPointer)
      mount.removeEventListener('pointerdown', wakeFromPointer)
      mount.removeEventListener('pointermove', wakeFromPointer)
      mount.removeEventListener('pointerup', onPointerUp)
      mount.removeEventListener('pointerleave', releasePointer)
      mount.removeEventListener('pointercancel', releasePointer)
      mount.removeEventListener('touchstart', onTouchStart)
      mount.removeEventListener('touchmove', onTouchMove)
      mount.removeEventListener('touchend', onTouchEnd)
      mount.removeEventListener('touchcancel', releasePointer)
      motionPref.removeEventListener('change', onMediaChange)
      pointerPref.removeEventListener('change', onMediaChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      io.disconnect()
      ro.disconnect()
      if (s.frame) {
        cancelAnimationFrame(s.frame)
        s.frame = 0
      }
      if (prepareFrameRef.current) cancelAnimationFrame(prepareFrameRef.current)
      prepareFrameRef.current = 0
      prepareGenerationRef.current++
      s.preparing = false
      if (img) img.onload = null
      img = null
    }
  }, [prepare, scheduleRender, renderGather])

  return { canvasRef, frameRef }
}
