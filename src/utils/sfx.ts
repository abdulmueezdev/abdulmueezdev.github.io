const levels = {
  jingles: 0.12,
  'card-slide': 0.14,
  'book-flip': 0.32,
  'bow-shot': 0.2,
  'haunted-door': 0.23,
  'branch-snap': 0.1,
}
type Sound = keyof typeof levels
const revealGain = 0.5

const buffers = new Map<Sound, Promise<AudioBuffer | null>>()
const gains = new Map<Sound, GainNode>()
let context: AudioContext | undefined
let revealBuffer: AudioBuffer | undefined
let revealDecode: Promise<AudioBuffer | null> | undefined
let revealAudio: HTMLAudioElement | undefined
let revealPlayed = false

export function warmReveal() {
  if (!revealDecode && window.OfflineAudioContext) {
    const decoder = context ?? new OfflineAudioContext(1, 1, 44100)
    revealDecode = fetch('/sfx/reveal.mp3', { priority: 'low' })
      .then(response => response.arrayBuffer())
      .then(bytes => decoder.decodeAudioData(bytes))
      .then(buffer => (revealBuffer = buffer))
      .catch(() => null)
  }
  revealAudio ??= new Audio('/sfx/reveal.mp3')
  revealAudio.volume = revealGain
  revealAudio.preload = 'auto'
  revealAudio.load()
}

export function playReveal() {
  if (revealPlayed) return
  revealPlayed = true

  if (context?.state === 'running' && revealBuffer) {
    const gain = context.createGain()
    gain.gain.value = revealGain
    gain.connect(context.destination)
    const source = context.createBufferSource()
    source.buffer = revealBuffer
    source.connect(gain)
    source.start()
    return
  }

  revealAudio ??= new Audio('/sfx/reveal.mp3')
  revealAudio.volume = revealGain
  void revealAudio.play().catch(() => {})
}

function preload() {
  if (buffers.size) return
  // Decode at idle without opening an audio device before user activation.
  const decoder = context ?? new OfflineAudioContext(1, 1, 44100)
  for (const id of Object.keys(levels) as Sound[]) {
    buffers.set(id, fetch(`/sfx/${id}.mp3`, { priority: 'low' })
      .then(response => response.arrayBuffer())
      .then(bytes => decoder.decodeAudioData(bytes))
      .catch(() => null))
  }
}

function unlock() {
  context ??= new AudioContext({ latencyHint: 'interactive' })
  if (context.state === 'suspended') void context.resume().catch(() => {})
  preload()
}

async function play(id: Sound) {
  if (!context) return
  const buffer = await buffers.get(id)
  if (!buffer) return
  let gain = gains.get(id)
  if (!gain) {
    gain = context.createGain()
    gain.gain.value = levels[id]
    gain.connect(context.destination)
    gains.set(id, gain)
  }
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(gain)
  source.start()
}

function clickSound(target: Element): Sound {
  if (target.closest('[data-contact-open], .contact-close-btn')) return 'haunted-door'
  if (target.closest('[aria-controls="book-pages"], .book-prop')) return 'book-flip'
  if (target.closest('.tech-icon-cloud-scene')) return 'jingles'
  const control = target.closest('a, button')
  if (control?.matches('.masthead nav a, a[href="/work/"], [data-scroll-to-top]') ||
      control?.textContent?.includes('↗')) return 'bow-shot'
  return 'branch-snap'
}

/** Install once at app startup, outside React's render and effect cycles. */
export function installSfx() {
  if (!window.AudioContext) return
  if (window.requestIdleCallback && window.OfflineAudioContext) {
    const warm = () => window.requestIdleCallback(preload)
    if (document.readyState === 'complete') warm()
    else window.addEventListener('load', warm, { once: true })
  }

  let dragged = false
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || navigator.userActivation?.isActive) unlock()
    dragged = false
    if (!(event.target instanceof Element) || !event.target.closest('.tech-icon-cloud-scene')) return
    const { clientX, clientY, pointerId } = event
    const drag = new AbortController()
    const options = { signal: drag.signal, capture: true }
    document.addEventListener('pointermove', move => {
      if (move.pointerId === pointerId && Math.hypot(move.clientX - clientX, move.clientY - clientY) > 7) {
        dragged = true
        drag.abort()
      }
    }, options)
    document.addEventListener('pointerup', () => drag.abort(), options)
    document.addEventListener('pointercancel', () => drag.abort(), options)
  }, true)

  // Touch browsers can defer user activation until the finger lifts.
  document.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse' && context?.state !== 'running') unlock()
  }, true)

  document.addEventListener('keydown', event => {
    if (event.repeat) return
    unlock()
    if (event.key === 'Escape' && document.querySelector('.contact-page-overlay[open]')) {
      void play('haunted-door')
    }
  }, true)

  let lastSnap = -Infinity
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return
    if (document.querySelector('.preloader-curtain')) {
      unlock()
      return
    }
    if (dragged && event.detail > 0) return
    const id = clickSound(event.target)
    if (id === 'branch-snap') {
      if (event.timeStamp - lastSnap < 50) return
      lastSnap = event.timeStamp
    }
    void play(id)
  }, true)

  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  let lastSlide = -Infinity
  document.addEventListener('pointerenter', event => {
    if (!context || !fine.matches || event.pointerType === 'touch' || event.timeStamp - lastSlide < 70) return
    if (!(event.target instanceof Element) || !event.target.matches('.service-list > button')) return
    // Section navigation can scroll a card under a stationary pointer.
    if (document.documentElement.classList.contains('lenis-smooth')) return
    lastSlide = event.timeStamp
    void play('card-slide')
  }, true)
}
