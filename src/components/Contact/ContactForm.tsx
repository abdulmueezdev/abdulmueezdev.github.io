import { useState, useLayoutEffect, useRef, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { SendingProgress } from './SendingProgress'
import './contactEffects.css'

import { CONTACT_EMAIL, INITIAL_VALUES, sendMessage, validateForm, type Delivery, type FieldKey, type FormErrors } from './delivery'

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

export function ContactForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState<FormErrors>({})
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'complete' | Delivery>('idle')
  const submitting = status === 'sending' || status === 'complete'
  const hasError = status === 'failed' || status === 'unconfirmed' || status === 'network' || status === 'unconfigured'

  const confirmationRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLParagraphElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLTextAreaElement>(null)
  const shouldReduceMotion = Boolean(useReducedMotion())

  const [kickField, setKickField] = useState<FieldKey | null>(null)
  const kickTimer = useRef<number>(0)

  useLayoutEffect(() => {
    return () => clearTimeout(kickTimer.current)
  }, [])

  useLayoutEffect(() => {
    if (status === 'complete') {
      const timer = window.setTimeout(() => setStatus('sent'), 750)
      return () => clearTimeout(timer)
    }
    if (status === 'sent') confirmationRef.current?.focus()
    if (hasError) errorRef.current?.focus()
  }, [status, hasError])

  function handleFieldChange(field: FieldKey, value: string) {
    setValues(prev => ({ ...prev, [field]: value }))
    if (!shouldReduceMotion) {
      setKickField(field)
      clearTimeout(kickTimer.current)
      kickTimer.current = window.setTimeout(() => setKickField(null), 130)
    }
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
      const result = await sendMessage(message)
      setStatus(result === 'sent' ? 'complete' : result)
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

  if (status === 'sent') {
    return (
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
            onClick={onClose}
          >
            BACK TO PORTFOLIO
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {submitting && <SendingProgress complete={status === 'complete'} />}
      <form inert={submitting} className="sakuga-form" noValidate onSubmit={handleSubmit}>
        <div className="sakuga-field">
          <div className="sakuga-label-row">
            <label className="sakuga-label" htmlFor="contact-name">
              Name<span className="sakuga-required" aria-hidden="true">*</span>
            </label>
            <span className="sakuga-field-index" aria-hidden="true">01</span>
          </div>
          <motion.div
            className="sakuga-input-shell"
            animate={{ scale: kickField === 'name' && !shouldReduceMotion ? 1.008 : 1 }}
            transition={{ type: 'spring', stiffness: 650, damping: 18 }}
          >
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
          </motion.div>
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
          <motion.div
            className="sakuga-input-shell"
            animate={{ scale: kickField === 'email' && !shouldReduceMotion ? 1.008 : 1 }}
            transition={{ type: 'spring', stiffness: 650, damping: 18 }}
          >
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
          </motion.div>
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
          <motion.div
            className="sakuga-input-shell"
            animate={{ scale: kickField === 'message' && !shouldReduceMotion ? 1.008 : 1 }}
            transition={{ type: 'spring', stiffness: 650, damping: 18 }}
          >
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
          </motion.div>
          {errors.message && (
            <p id="contact-message-error" className="sakuga-error" role="alert">
              {errors.message}
            </p>
          )}
        </div>

        {hasError && (
          <p className="sakuga-error" role="alert" ref={errorRef} tabIndex={-1}>
            {status === 'failed' && <>Web3Forms could not accept your message.</>}
            {status === 'network' && <>The network request failed.</>}
            {status === 'unconfirmed' && <>Delivery is unconfirmed. Your message may still arrive.</>}
            {status === 'unconfigured' && <>The contact form is not configured yet.</>}
            {(status === 'failed' || status === 'network') && <> You can <a href={`mailto:${CONTACT_EMAIL}`}>email me directly</a>.</>}
          </p>
        )}
        <button type="submit" disabled={submitting} className="sakuga-submit-btn">
          <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          {!submitting && <span aria-hidden="true">↗</span>}
        </button>
      </form>
    </>
  )
}
