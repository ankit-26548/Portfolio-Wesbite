import BrandLogo from '../components/ui/BrandLogo'
import ProjectGrid from '../components/projects/ProjectGrid'
import ExperienceSection from './ExperienceSection'
import CompaniesSection from './CompaniesSection'
import ContactForm from './ContactForm'
import { projects } from '../data/siteData'
import officeSpace from '../assets/office_space.png'

function StudioPage({ onNavigate }) {
  return (
    <section id="work" className="studio-page">
      <header className="studio-nav">
        <button className="studio-wordmark" onClick={() => onNavigate('/')}>
          <BrandLogo />
          ANKIT PUNDHIR <small>FULL STACK DEVELOPER</small>
        </button>
        <nav className="studio-nav-links" aria-label="Page navigation">
          <a href="#projects">Selected work</a>
          <a href="#companies-title">Case studies</a>
          <a href="#experience-title">About</a>
          <a className="studio-nav-contact" href="#contact">Contact <span>↗</span></a>
        </nav>
      </header>

      <section className="studio-intro">
        <p className="studio-status"><i /> Full stack engineer <span>·</span> Available for global teams</p>
        <h1 className="studio-manifesto">Engineering systems<br />that scale <em>reliably.</em></h1>
        <p className="studio-intro-strip">I focus on turning complex business workflows into predictable APIs and fast React interfaces <b>//</b> engineering approach</p>
        <div className="studio-feature">
          <figure className="engineering-image"><img src={officeSpace} alt="Warm-toned view of a modern engineering office" /><figcaption>02 / Engineering approach</figcaption></figure>
          <article className="architecture-card" aria-label="Featured architecture: healthcare platform modules">
          <header><span>01 / Featured architecture &amp; core modules</span><b className="architecture-badge">Healthcare platform</b><h2>Healthcare workflows, built end to end</h2><p>PRODUCT INFRASTRUCTURE · PYTHON · DJANGO · POSTGRESQL · REACT</p></header>
          <div className="architecture-diagram">
            <h3>Hospital Onboarding &amp; Partner Management</h3>
            <div className="architecture-flow"><span>Onboarding API</span><b>→</b><span>Validated partner data</span><b>→</b><span>PostgreSQL records</span></div>
            <small>Normalized schema · Single-request onboarding API</small>
            <h3>Diagnostic Lab Booking &amp; Checkout</h3>
            <div className="architecture-flow"><span>React booking flow</span><b>→</b><span>Django REST APIs</span><b>→</b><span>Payment &amp; status updates</span></div>
            <small>Webhook driven payment sync · Idempotent requests</small>
            <div className="architecture-edge"><b>Edge-case handling</b><span>Validation</span><span>Idempotency</span><span>Status tracking</span><span>Audit logging</span></div>
          </div>
          <div className="architecture-notes">
            <p><b>Product:</b> Partner onboarding, diagnostic bookings, and checkout workflows.</p>
            <p><b>Engineering:</b> Responsive React interfaces, backend APIs, and relational data workflows.</p>
            <small>BUILT WITH REACT · PYTHON · DJANGO · POSTGRESQL · CELERY · REDIS</small>
          </div>
          </article>
        </div>
      </section>

      <ExperienceSection />

      <CompaniesSection />

      <section className="studio-projects" aria-label="Development capabilities">
        <ProjectGrid projects={projects} />
      </section>

      <ContactForm />

      <footer>
        © {new Date().getFullYear()} Ankit Pundhir{' '}
        <span>Full Stack Developer · Available worldwide</span>
      </footer>
    </section>
  )
}

export default StudioPage
