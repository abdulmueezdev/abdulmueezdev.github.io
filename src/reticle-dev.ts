import { registerCapabilities, registerStore } from '@reticlehq/react'

if (import.meta.env.DEV) {
  registerStore('portfolio', () => ({
    section: location.pathname,
    focus: document.activeElement?.className,
    overflow: document.documentElement.scrollWidth - innerWidth,
    servicesLoaded: Array.from(document.querySelectorAll<HTMLImageElement>('.service-list img'))
      .filter(image => image.complete && image.naturalWidth === 480 && image.naturalHeight === 480).length,
    brokenImages: Array.from(document.images).filter(image => image.complete && !image.naturalWidth).length,
    width: innerWidth,
    title: document.title,
    headings: document.querySelectorAll('h1').length,
    canonical: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
    project: document.querySelector('[role="tab"][aria-selected="true"]')?.id,
    dialog: document.querySelector('dialog[open]')?.className ?? null,
    filledContactFields: Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'dialog[open] .sakuga-control',
    )).filter(field => field.value.trim()).length,
    failedResources: performance.getEntriesByType('resource')
      .filter(resource => (resource as PerformanceResourceTiming).responseStatus >= 400).length,
  }), notify => {
    const events = ['popstate', 'resize', 'input', 'load', 'error']
    const observer = new MutationObserver(notify)
    observer.observe(document.documentElement, { subtree: true, attributeFilter: ['open', 'aria-selected'] })
    for (const event of events) window.addEventListener(event, notify, true)
    return () => {
      observer.disconnect()
      for (const event of events) window.removeEventListener(event, notify, true)
    }
  })
  registerCapabilities({ stores: ['portfolio'], testids: [], signals: [] })
}
