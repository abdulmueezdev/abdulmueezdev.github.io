import { useCallback, useEffect, useRef, useState } from 'react'
import { PenguinMascot } from './PenguinMascot'

const MASCOT_MESSAGES = [
  'Welcome to CNCF Peshawar!',
  'Kubernetes & Cloud Native!',
  '100% free & open to all.',
  'Hello from Tux!',
  'Deploying to cluster...',
]

export function CncfStage() {
  const meetup = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  const [isRsvpd, setIsRsvpd] = useState(false)
  const [isMarqueePaused, setIsMarqueePaused] = useState(false)
  const [mascotMessageIndex, setMascotMessageIndex] = useState(0)

  const handleMascotBoop = useCallback(() => {
    setMascotMessageIndex(prev => (prev + 1) % MASCOT_MESSAGES.length)
  }, [])

  return (
    <div
      className="project-plate plate-cncf"
      ref={stage}
      role="group"
      aria-label="CNCF Peshawar interactive stage"
    >
      <div className="cncf-stage-outer-grid" aria-hidden="true" />

      <div className="cncf-site-window">
        <header className="cncf-nav">
          <div className="cncf-nav-brand">
            <span className="cncf-brand-name">CNCF PESHAWAR</span>
            <span className="cncf-badge-pk" title="Pakistan Chapter">
              PK
            </span>
          </div>

          <a
            href="https://cncf-peshawar-redesign.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="cncf-btn-ocg"
            aria-label="Visit CNCF Peshawar (opens in new tab)"
          >
            VISIT SITE ↗
          </a>
        </header>

        <div className="cncf-hero-canvas">
          <div className="cncf-grid-lines" aria-hidden="true" />

          <div className="cncf-hero-content">
            <p className="cncf-headline">Cloud Native Peshawar</p>
            <p className="cncf-subcopy">
              Meet local developers and students working with Kubernetes and open source software.
            </p>
            <div className="cncf-actions-row">
              <button
                type="button"
                className="cncf-cta-secondary"
                onClick={() => meetup.current?.showModal()}
                aria-haspopup="dialog"
              >
                Explore meetups
              </button>
            </div>
          </div>

          <div className="cncf-mascot-pod">
            <div className="cncf-mascot-speech" aria-live="polite">
              <code>{MASCOT_MESSAGES[mascotMessageIndex]}</code>
            </div>

            <PenguinMascot
              size="clamp(80px, 12cqw, 114px)"
              label="CNCF Penguin mascot"
              onBoop={handleMascotBoop}
            />
            <span className="cncf-mascot-caption">BOOP TUX</span>
          </div>

          <dialog ref={meetup} className="cncf-meetup-overlay" aria-labelledby="meetup-name">
            <div className="cncf-meetup-card">
              <div className="cncf-meetup-card-header">
                <span className="cncf-meetup-badge">DEMO · NO REGISTRATION</span>
                <button
                  type="button"
                  className="cncf-meetup-close-btn"
                  onClick={() => meetup.current?.close()}
                  aria-label="Close meetup details"
                >
                  ✕
                </button>
              </div>
              <h4 id="meetup-name" className="cncf-meetup-name">Cloud Native & Agentic AI Systems</h4>
              <p className="cncf-meetup-info">
                Preview a session on Helm charts and running AI agents on Kubernetes.
              </p>
              <button
                type="button"
                className={`cncf-rsvp-action-btn${isRsvpd ? ' is-confirmed' : ''}`}
                onClick={() => setIsRsvpd(prev => !prev)}
                aria-pressed={isRsvpd}
              >
                {isRsvpd ? 'Undo demo RSVP' : 'Try demo RSVP'}
              </button>
            </div>
          </dialog>
        </div>

        <div
          className={`cncf-marquee-bar${!visible || isMarqueePaused ? ' is-paused' : ''}`}
          role="group" aria-label="CNCF community highlights"
        >
          <div className="cncf-marquee-track">
            <span className="cncf-marquee-item">
              DEVOPS · MLOPS · AGENTIC AI · 100% FREE · OPEN TO ALL · KUBERNETES · CLOUD NATIVE PESHAWAR ·&nbsp;
            </span>
            <span className="cncf-marquee-item" aria-hidden="true">
              DEVOPS · MLOPS · AGENTIC AI · 100% FREE · OPEN TO ALL · KUBERNETES · CLOUD NATIVE PESHAWAR ·&nbsp;
            </span>
            <span className="cncf-marquee-item" aria-hidden="true">
              DEVOPS · MLOPS · AGENTIC AI · 100% FREE · OPEN TO ALL · KUBERNETES · CLOUD NATIVE PESHAWAR ·&nbsp;
            </span>
          </div>

          <button
            type="button"
            className="cncf-marquee-control"
            onClick={() => setIsMarqueePaused(prev => !prev)}
            aria-label={isMarqueePaused ? 'Play marquee' : 'Pause marquee'}
            title={isMarqueePaused ? 'Play marquee' : 'Pause marquee'}
          >
            {isMarqueePaused ? '▶' : '⏸'}
          </button>
        </div>
      </div>
    </div>
  )
}
