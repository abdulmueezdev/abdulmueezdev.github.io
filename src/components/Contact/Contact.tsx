import { useState, useCallback, useEffect, lazy, Suspense } from 'react'
import '../../styles/contact-page.css'

const CustomCursor = lazy(() => import('../ui/CustomCursor'))
const canHover = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches

const ContactModalPage = lazy(() => import('./ContactModalPage'))

export function Contact() {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const [isContactOpen, setIsContactOpen] = useState(() => window.location.pathname.replace(/\/+$/, '') === '/contact')

  useEffect(() => {
    const syncDialog = (event: PopStateEvent) => setIsContactOpen(Boolean(event.state?.contactDialog))
    window.addEventListener('popstate', syncDialog)
    return () => window.removeEventListener('popstate', syncDialog)
  }, [])

  const handleCopy = useCallback(async () => {
    const address = 'abdulmueezshahid550@gmail.com'
    try {
      await navigator.clipboard.writeText(address)
      setCopyStatus('Email copied.')
    } catch {
      setCopyStatus('Select the address to copy it.')
    }
  }, [])

  const canCopy = typeof navigator !== 'undefined' && !!navigator.clipboard?.writeText

  return (
    <footer className="contact-room" id="contact" data-cursor-theme="dark" aria-labelledby="contact-heading">
      <div className="folio-measure">
        <div className="contact-invite">
          <h2 className="folio-display" id="contact-heading">
            <a
              href="/contact/"
              className="contact-heading-trigger"
              aria-haspopup="dialog"
              data-contact-open
              onClick={event => {
                event.preventDefault()
                window.history.pushState({ contactDialog: true }, '', '/contact/')
                setIsContactOpen(true)
              }}
            >
              Say hello<span className="contact-arrow" aria-hidden="true">↗</span>
            </a>
          </h2>
          <div className="contact-address">
            <a href="mailto:abdulmueezshahid550@gmail.com">abdulmueezshahid550@gmail.com</a>
            {canCopy && (
              <button
                className="address-copy"
                type="button"
                onClick={handleCopy}
                aria-label="Copy email address"
                title="Copy email address"
              >
                <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                  <rect x={8} y={8} width={12} height={13} rx={1} />
                  <path d="M16 8V3H3v13h5" />
                </svg>
              </button>
            )}
            <span className="address-status" role="status">{copyStatus}</span>
          </div>
        </div>
        <div className="contact-ledger">
          <nav aria-label="Social profiles">
            <a href="https://github.com/abdulmueezdev">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/abdulmueezdev/">LinkedIn ↗</a>
            <a href="https://www.instagram.com/abdul.mueez.shahid/">Instagram ↗</a>
          </nav>
          <a href="/" data-scroll-to-top>Back to top ↑</a>
        </div>
      </div>

      {canHover && <Suspense fallback={null}><CustomCursor dialog={dialog} /></Suspense>}
      <Suspense fallback={<p role="status">Opening contact form…</p>}>
        {isContactOpen && <ContactModalPage onDialog={setDialog} onClose={() => {
          window.history.replaceState(null, '', '/')
          setIsContactOpen(false)
        }} />}
      </Suspense>
    </footer>
  )
}
