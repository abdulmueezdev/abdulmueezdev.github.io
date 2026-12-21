import { TechGlobe } from './TechGlobe'
import { HoverExpandServices } from './HoverExpandServices'

export function SkillsAssets() {
  return (
    <section className="skills-room" id="skills" data-cursor-theme="ember" aria-labelledby="skills-heading">
      <div className="folio-measure skills-measure">
        <header className="skills-mast">
          <h2 className="folio-display" id="skills-heading">
            SKILLS <span className="ember-text">&amp;</span> ASSETS
          </h2>
          <span className="skills-meta">Technologies and services</span>
        </header>

        <div className="skills-vertical-flow">
          <div className="skills-globe-showcase">
            <TechGlobe />
          </div>

          <div className="skills-services-showcase">
            <HoverExpandServices />
          </div>
        </div>
      </div>
    </section>
  )
}
