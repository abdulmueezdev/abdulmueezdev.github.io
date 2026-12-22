import './contact-transition.css'

/** Keep the native dialog modal until the page is fully revealed. */
export function closeContact(dialog: HTMLDialogElement, onClose: () => void) {
  if (dialog.classList.contains('contact-closing')) return
  dialog.classList.add('contact-closing')
  const reveal = dialog.getAnimations().find(animation =>
    animation instanceof CSSAnimation && animation.animationName === 'contact-circle-close'
  )
  if (reveal) void reveal.finished.then(onClose, onClose)
  else onClose()
}
