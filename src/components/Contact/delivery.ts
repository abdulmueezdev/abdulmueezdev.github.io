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
export type Delivery = 'sent' | 'failed' | 'unconfirmed' | 'network' | 'unconfigured'

export const CONTACT_EMAIL = 'abdulmueezshahid550@gmail.com'
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY?.trim()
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
  if (!WEB3FORMS_KEY) return 'unconfigured'
  let response: Response
  const body = new FormData()
  body.set('access_key', WEB3FORMS_KEY)
  body.set('name', values.name)
  body.set('email', values.email)
  body.set('message', values.message)
  body.set('subject', `New Portfolio Message from ${values.name}`)
  body.set('botcheck', 'false')
  try {
    response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(30000),
    })
  } catch {
    return 'network'
  }
  const result = await response.json().catch(() => null)
  if (result?.success === false) return 'failed'
  if (response.ok && result?.success === true) return 'sent'
  return 'unconfirmed'
}
