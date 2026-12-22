import { useLenis } from 'lenis/react'
import { useState, useLayoutEffect, useRef, type ReactNode, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { closeContact } from './contactTransition'
import { RallyWordmarkBackground } from './RallyWordmarkBackground'

interface ContactModalPageProps {
  children: ReactNode
  onClose: () => void
}

interface FormValues {
  name: string
  email: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

type FieldKey = keyof FormValues
type Delivery = 'sent' | 'failed' | 'unconfirmed'

const CONTACT_EMAIL = 'abdulmueezshahid550@gmail.com'
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY?.trim()
const INITIAL_VALUES: FormValues = { name: '', email: '', message: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ENTER_EASE = [0.22, 1, 0.36, 1] as const
function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name.'
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (values.message.trim().length < 10) {
    errors.message = 'Please enter at least 10 characters.'
  }
  return errors
}

async function sendMessage(values: FormValues): Promise<Delivery> {
  const subject = `Portfolio inquiry from ${values.name}`
  const endpoint = WEB3FORMS_KEY
    ? 'https://api.web3forms.com/submit'
    : `https://formsubmit.co/ajax/${CONTACT_EMAIL}`
  const fields: Record<string, string> = WEB3FORMS_KEY
    ? { ...values, access_key: WEB3FORMS_KEY, subject }
    : { ...values, _subject: subject, _template: 'table', _captcha: 'false' }

  const body = new FormData()
  for (const [name, value] of Object.entries(fields)) body.set(name, value)
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body,
  })
  if (!response.ok) return response.status >= 500 ? 'unconfirmed' : 'failed'
  const result = await response.json()
  if (result?.success === true || result?.success === 'true') return 'sent'
  if (result?.success === false || result?.success === 'false') return 'failed'
  return 'unconfirmed'
}

function CornerWedges({ visible, reduceMotion }: { visible: boolean; reduceMotion: boolean }) {
  if (!visible || reduceMotion) return null
  return (
    <motion.svg
      className="sakuga-corner-ticks"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.45, rotate: -12 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 0.16 }}
    >
      <polygon points="10,16 14,3 17,5" />
      <polygon points="13,18 22,8 23,12" />
      <polygon points="6,14 7,4 10,4" />
    </motion.svg>
  )
}

export default function ContactModalPage({ onClose, children }: ContactModalPageProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | Delivery>('idle')
  const submitting = status === 'sending'
  const hasError = status === 'failed' || status === 'unconfirmed'

  const overlayRef = useRef<HTMLDialogElement>(null)
  const confirmationRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLParagraphElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLTextAreaElement>(null)
  const lenis = useLenis()
  const shouldReduceMotion = Boolean(useReducedMotion())

  useLayoutEffect(() => {
    lenis?.stop()
    return () => lenis?.start()
  }, [lenis])

  useLayoutEffect(() => {
    const dialog = overlayRef.current!
    dialog.showModal()
    if (matchMedia('(pointer: fine)').matches) nameInputRef.current?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  useLayoutEffect(() => {
    if (status === 'sent') confirmationRef.current?.focus()
    if (hasError) errorRef.current?.focus()
  }, [status, hasError])

  function handleFieldChange(field: FieldKey, value: string) {
    setValues(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }))
    if (hasError) setStatus('idle')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validateForm(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      if (nextErrors.name) nameInputRef.current?.focus()
      else if (nextErrors.email) emailInputRef.current?.focus()
      else messageInputRef.current?.focus()
      return
    }

    const message = {
      name: values.name.trim(),
      email: values.email.trim(),
      message: values.message.trim(),
    }
    setValues(message)
    setStatus('sending')
    try {
      setStatus(await sendMessage(message))
    } catch {
      setStatus('unconfirmed')
    }
  }

  function handleReset() {
    setValues(INITIAL_VALUES)
    setErrors({})
    setStatus('idle')
    requestAnimationFrame(() => nameInputRef.current?.focus())
  }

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
      {children}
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
            {status === 'sent' ? (
              <div className="sakuga-confirm">
                <span className="sakuga-confirm-badge" data-cursor-theme="light">
                  <svg viewBox="0 0 24 18" width="15" height="12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 9.5l6 6L21 2.5" />
                  </svg>
                  Message sent
                </span>
                <h3 className="sakuga-confirm-title" ref={confirmationRef} tabIndex={-1}>
                  SIGNAL TRANSMITTED
                </h3>
                <p className="sakuga-confirm-copy">
                  Thanks, {values.name}. I’ll reply to <strong>{values.email}</strong>.
                </p>
                <blockquote className="sakuga-confirm-summary">{values.message}</blockquote>

                <div className="sakuga-confirm-actions">
                  <button
                    type="button"
                    className="sakuga-action-secondary"
                    onClick={handleReset}
                  >
                    SEND ANOTHER
                  </button>
                  <button
                    type="button"
                    className="sakuga-action-secondary"
                    onClick={() => closeContact(overlayRef.current!, onClose)}
                  >
                    BACK TO PORTFOLIO
                  </button>
                </div>
              </div>
            ) : (
              <form className="sakuga-form" noValidate onSubmit={handleSubmit}>
                <div className="sakuga-field">
                  <div className="sakuga-label-row">
                    <label className="sakuga-label" htmlFor="contact-name">
                      Name<span className="sakuga-required" aria-hidden="true">*</span>
                    </label>
                    <span className="sakuga-field-index" aria-hidden="true">01</span>
                  </div>
                  <div className="sakuga-input-shell">
                    <CornerWedges visible={focusedField === 'name'} reduceMotion={shouldReduceMotion} />
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      disabled={submitting}
                      autoComplete="name"
                      placeholder="Your Name"
                      value={values.name}
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={`sakuga-control${errors.name ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {errors.name && (
                    <p id="contact-name-error" className="sakuga-error" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="sakuga-field">
                  <div className="sakuga-label-row">
                    <label className="sakuga-label" htmlFor="contact-email">
                      Email<span className="sakuga-required" aria-hidden="true">*</span>
                    </label>
                    <span className="sakuga-field-index" aria-hidden="true">02</span>
                  </div>
                  <div className="sakuga-input-shell">
                    <CornerWedges visible={focusedField === 'email'} reduceMotion={shouldReduceMotion} />
                    <input
                      ref={emailInputRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      disabled={submitting}
                      autoComplete="email"
                      placeholder="email@example.com"
                      value={values.email}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className={`sakuga-control${errors.email ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {errors.email && (
                    <p id="contact-email-error" className="sakuga-error" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="sakuga-field">
                  <div className="sakuga-label-row">
                    <label className="sakuga-label" htmlFor="contact-message">
                      Message<span className="sakuga-required" aria-hidden="true">*</span>
                    </label>
                    <span className="sakuga-field-index" aria-hidden="true">03</span>
                  </div>
                  <div className="sakuga-input-shell">
                    <CornerWedges visible={focusedField === 'message'} reduceMotion={shouldReduceMotion} />
                    <textarea
                      ref={messageInputRef}
                      id="contact-message"
                      name="message"
                      rows={3}
                      required
                      disabled={submitting}
                      placeholder="Drop your message here..."
                      value={values.message}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className={`sakuga-control sakuga-textarea${errors.message ? ' is-invalid' : ''}`}
                    />
                  </div>
                  {errors.message && (
                    <p id="contact-message-error" className="sakuga-error" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                {hasError && (
                  <p className="sakuga-error" role="alert" ref={errorRef} tabIndex={-1}>
                    {status === 'unconfirmed'
                      ? 'Delivery is unconfirmed. Your message may still arrive.'
                      : 'Unable to send your message right now.'}{' '}
                    Please{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`}>email me directly</a>.
                  </p>
                )}
                <button type="submit" disabled={submitting} className="sakuga-submit-btn">
                  <span role="status">{submitting ? 'Sending...' : 'Send Message'}</span>
                  {!submitting && <span aria-hidden="true">↗</span>}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </dialog>
  )
}
