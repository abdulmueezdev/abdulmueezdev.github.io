import { useLenis } from 'lenis/react'
import { useLayoutEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { closeContact } from './contactTransition'
import { RallyWordmarkBackground } from './RallyWordmarkBackground'

import { CONTACT_EMAIL } from './delivery'
import { ContactForm } from './ContactForm'

interface ContactModalPageProps {
  onDialog: (dialog: HTMLDialogElement | null) => void
  onClose: () => void
}

const ENTER_EASE = [0.22, 1, 0.36, 1] as const
export default function ContactModalPage({ onClose, onDialog }: ContactModalPageProps) {
  const overlayRef = useRef<HTMLDialogElement>(null)
  const lenis = useLenis()
  const shouldReduceMotion = Boolean(useReducedMotion())

  useLayoutEffect(() => {
    lenis?.stop()
    return () => lenis?.start()
  }, [lenis])

  useLayoutEffect(() => {
    const dialog = overlayRef.current!
    dialog.showModal()
    onDialog(dialog)
    if (matchMedia('(pointer: fine)').matches) dialog.querySelector<HTMLInputElement>('#contact-name')?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      onDialog(null)
    }
  }, [onDialog])

  if (typeof document === 'undefined') return null

  return (
    <dialog
      ref={overlayRef}
      data-lenis-prevent=""
      className="contact-page-overlay"
      aria-labelledby="contact-page-heading"
      onCancel={event => {
        event.preventDefault()
        closeContact(event.currentTarget, onClose)
      }}
    >
      <RallyWordmarkBackground
        isOpen
        reduceMotion={shouldReduceMotion}
        overlayRef={overlayRef}
      />
      <div className="contact-page-inner">
        <motion.header
          className="contact-page-topbar"
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.16, ease: ENTER_EASE }
          }
        >
          <div className="contact-page-brand">
            <b className="contact-page-wordmark" aria-hidden="true">
              A<span>/</span>M
            </b>
            <span>Abdul Mueez</span>
          </div>
          <button
            type="button"
            className="contact-close-btn"
            onClick={() => closeContact(overlayRef.current!, onClose)}
            aria-label="Close contact form"
          >
            <span className="contact-close-esc" aria-hidden="true">[ESC]</span>
            <span className="contact-close-x" aria-hidden="true">✕</span>
          </button>
        </motion.header>

        <div className="contact-page-grid">
          <div className="contact-page-left">
            <h2 className="contact-page-title" id="contact-page-heading">
              <motion.span
                className="contact-page-title-line"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.16, ease: ENTER_EASE }
                }
              >
                Send a{' '}
              </motion.span>
              <motion.span
                className="contact-page-title-line ember-text"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.16, ease: ENTER_EASE }
                }
              >
                Signal
              </motion.span>
            </h2>
            <motion.p
              className="contact-page-lead"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.16, ease: ENTER_EASE }
              }
            >
              Tell me what you’re working on and where you need help.
            </motion.p>

            <motion.dl
              className="contact-page-meta-list"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.16, ease: ENTER_EASE }
              }
            >
              <div className="contact-page-meta-row">
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </dd>
              </div>
              <div className="contact-page-meta-row">
                <dt>Timezone</dt>
                <dd>PKT · UTC+5</dd>
              </div>
            </motion.dl>
          </div>

          <motion.div
            className="sakuga-form-card"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.16 }
            }
          >
            <ContactForm onClose={() => closeContact(overlayRef.current!, onClose)} />
          </motion.div>
        </div>
      </div>
    </dialog>
  )
}
