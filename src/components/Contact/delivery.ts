interface FormValues {
  name: string
  email: string
  message: string
}

export interface FormErrors {
  name?: string
  email?: string
  message?: string
}

export type FieldKey = keyof FormValues
export type Delivery = 'sent' | 'failed' | 'unconfirmed' | 'network'

export const CONTACT_EMAIL = 'abdulmueezshahid550@gmail.com'
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xwlbwkla'
export const INITIAL_VALUES: FormValues = { name: '', email: '', message: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateForm(values: FormValues): FormErrors {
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

export async function sendMessage(values: FormValues): Promise<Delivery> {
  const body = new FormData()
  body.set('name', values.name)
  body.set('email', values.email)
  body.set('message', values.message)
  body.set('_subject', `New Portfolio Message from ${values.name}`)
  body.set('_gotcha', '')
  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(30000),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || result?.ok === false) return 'failed'
    return result?.ok === true ? 'sent' : 'unconfirmed'
  } catch {
    return 'network'
  }
}
