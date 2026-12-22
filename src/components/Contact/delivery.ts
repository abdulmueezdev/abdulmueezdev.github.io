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
  const subject = `Portfolio inquiry from ${values.name}`
  const endpoint = WEB3FORMS_KEY
    ? 'https://api.web3forms.com/submit'
    : `https://formsubmit.co/ajax/${CONTACT_EMAIL}`
  const fields: Record<string, string> = WEB3FORMS_KEY
    ? { ...values, access_key: WEB3FORMS_KEY, subject }
    : { ...values, _subject: subject, _template: 'table', _captcha: 'false' }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
    signal: AbortSignal.timeout(30000),
  }).catch(() => null)
  if (!response) return 'network'
  if (!response.ok) return response.status >= 500 ? 'unconfirmed' : 'failed'
  const result = await response.json()
  if (result?.success === true || result?.success === 'true') return 'sent'
  if (result?.success === false || result?.success === 'false') return 'failed'
  return 'unconfirmed'
}
