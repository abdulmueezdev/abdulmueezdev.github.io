import { useState, useCallback, useRef } from 'react'
import { CncfStage } from './CncfStage'

interface Tab {
  id: string
  label: string
  panelId: string
}

const tabs: Tab[] = [
  { id: 'tab-alucard', label: 'Alucard AI', panelId: 'project-alucard' },
  { id: 'tab-cncf', label: 'CNCF Peshawar', panelId: 'project-cncf' },
]

export function SelectedWork() {
  const [activeTab, setActiveTab] = useState(0)
  const [bookOpen, setBookOpen] = useState(false)
  const [leadMapOpen, setLeadMapOpen] = useState(false)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const handleTabClick = useCallback((index: number) => {
    setActiveTab(index)
    setBookOpen(false)
  }, [])

  const handleTabKeyDown = useCallback((event: React.KeyboardEvent, index: number) => {
    const destinations: Record<string, number> = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }
    if (!(event.key in destinations)) return
    event.preventDefault()
    const next = destinations[event.key]
    setActiveTab(next)
    setBookOpen(false)
    tabRefs.current[next]?.focus()
  }, [])

  const toggleBook = () => setBookOpen(prev => !prev)

  return (
    <section className="work-room" id="work" data-cursor-theme="ember" aria-labelledby="work-heading">
      <div className="folio-measure">
        <header className="work-mast">
          <h2 className="folio-display" id="work-heading">Selected work</h2>
          <a className="folio-link" href="https://github.com/abdulmueezdev">
            GitHub <span aria-hidden="true">↗</span>
          </a>
        </header>

        <div className="folio-stage-area">
          <div className="reel-switch" role="tablist" aria-label="Selected projects">
            {tabs.map((tab, i) => {
              const isSelected = i === activeTab
              return (
                <button
                  key={tab.id}
                  ref={el => { tabRefs.current[i] = el }}
                  type="button"
                  id={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={tab.panelId}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleTabClick(i)}
                  onKeyDown={e => handleTabKeyDown(e, i)}
                >
                  <span className="tab-indicator-box" aria-hidden="true">
                    {isSelected && (
                      <span className="tab-indicator-active" />
                    )}
                  </span>
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div
            hidden={activeTab !== 0}
            className="folio-project"
            id="project-alucard"
            role="tabpanel"
            aria-labelledby="tab-alucard"
          >
            <div
              className={`project-plate plate-kafka${bookOpen ? ' book-open' : ''}`}
            >
              <div className="kafka-type" aria-hidden="true">KAFKA</div>
              <div className="book-prop" aria-hidden="true">
                <div id="book-pages" className="book-leaves">
                  <span>PRAGUE, 1922</span>
                  <strong>Franz<br />Kafka</strong>
                  <i>Enter your defense…</i>
                </div>
                <div className="book-cover">
                  <div className="jacket-front">
                    <small>FRANZ KAFKA</small>
                    <strong>K.</strong>
                    <small>ALUCARD AI</small>
                  </div>
                  <div className="jacket-back"><i>K.</i></div>
                </div>
              </div>
              <button
                type="button"
                className="plate-control"
                onClick={toggleBook}
                aria-expanded={bookOpen}
                aria-controls="book-pages"
                aria-label={bookOpen ? 'Close book' : 'Open book'}
              >
                <span aria-hidden="true">{bookOpen ? '−' : '+'}</span>{' '}
                <span>{bookOpen ? 'Close' : 'Open'} book</span>
              </button>
            </div>
            <div className="folio-caption">
              <p className="folio-category">Conversational AI</p>
              <h3 id="alucard-name">Alucard AI</h3>
              <p>Ask Franz Kafka a question. Alucard retrieves passages from his writing and uses them to answer in character.</p>
              <p className="folio-stack">Gemini embeddings · Supabase pgvector · Groq</p>
              <div className="folio-actions">
                <a className="folio-link" href="https://ai-bot-psi-three.vercel.app/">
                  Talk to Kafka <span aria-hidden="true">↗</span>
                </a>
                <a className="folio-link secondary-link" href="https://github.com/abdulmueezdev/AI-Bot">
                  Source code <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
          <div
            hidden={activeTab !== 1}
            className="folio-project"
            id="project-cncf"
            role="tabpanel"
            aria-labelledby="tab-cncf"
          >
            {activeTab === 1 && <CncfStage />}
            <div className="folio-caption">
              <p className="folio-category">Community Platform</p>
              <h3 id="cncf-name">CNCF Peshawar</h3>
              <p>I redesigned the CNCF Peshawar website so local developers can find meetups, propose talks and browse community resources.</p>
              <p className="folio-stack">Astro · TypeScript · Tailwind CSS · GitHub Pages</p>
              <div className="folio-actions">
                <a className="folio-link" href="https://cncf-peshawar-redesign.vercel.app/">
                  Visit platform <span aria-hidden="true">↗</span>
                </a>
                <a className="folio-link secondary-link" href="https://github.com/cncf-peshawar/cncf-peshawar.github.io">
                  Source code <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="work-index">
          <h3>Other work</h3>
          <div className="other-work-list">
            <div className={`other-work-item${leadMapOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                id="other-work-leadmap-trigger"
                className="other-work-trigger"
                onClick={() => setLeadMapOpen(prev => !prev)}
                aria-expanded={leadMapOpen}
                aria-controls="other-work-leadmap-panel"
              >
                <span className="other-work-title">LeadMap</span>
                <span className="other-work-icon" aria-hidden="true">+</span>
              </button>
              <div
                hidden={!leadMapOpen}
                id="other-work-leadmap-panel"
                role="region"
                aria-labelledby="other-work-leadmap-trigger"
                className="other-work-panel"
              >
                <p>
                  LeadMap adds contact details to Google Places listings and ranks businesses using rules you choose.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
