import { useState } from 'react'
import saasVisual from '../../assets/services/saas.webp'
import ragVisual from '../../assets/services/rag-bot.webp'
import portfolioVisual from '../../assets/services/portfolio.webp'
import fullstackVisual from '../../assets/services/fullstack.webp'
import appDevVisual from '../../assets/services/app-dev.webp'
import voiceVisual from '../../assets/services/voice-agents.webp'

const services = [
  { name: 'SaaS', src: saasVisual, alt: 'Compact server with an orange network cable', detail: 'Web apps that keep each customer’s data separate.' },
  { name: 'RAG Bot', src: ragVisual, alt: 'Index card drawer beneath a chat display', detail: 'Chatbots that look up passages in your documents before answering.' },
  { name: 'Portfolio', src: portfolioVisual, alt: 'Open portfolio of design work', detail: 'Personal websites for sharing projects and experience.' },
  { name: 'Full stack', src: fullstackVisual, alt: 'Stacked circuit boards with an orange processor', detail: 'Web interfaces, APIs and cloud infrastructure.' },
  { name: 'App development', src: appDevVisual, alt: 'Smartphone showing a mobile interface', detail: 'Mobile apps for multiple platforms.' },
  { name: 'Voice agents', src: voiceVisual, alt: 'Studio microphone on a desk stand', detail: 'Voice assistants that listen and respond in real time.' },
]

export function HoverExpandServices() {
  const [active, setActive] = useState(0)

  return (
    <div className="service-gallery" role="group" aria-labelledby="services-heading">
      <h3 id="services-heading">Services</h3>
      <div className="service-list">
        {services.map(({ name, src, alt }, index) => (
          <button
            type="button"
            key={name}
            aria-label={name}
            aria-pressed={active === index}
            aria-controls="service-description"
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <img src={src} alt={alt} width="480" height="480" loading="lazy" decoding="async" />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <p id="service-description" aria-live="polite">{services[active].detail}</p>
    </div>
  )
}
