import { useEffect, useRef } from 'react'
import { ArrowDownRight, ArrowUpRight, Building2, MapPin } from 'lucide-react'
import '../styles/companies.css'
import { experiences } from '../data/experiences'

const featuredContributions = {
    ayushpay: [
        'Build and maintain backend APIs and business logic with Python and Django REST Framework.',
        'Integrate third-party services across payments and healthcare workflows; validate APIs with Postman.',
        'Contribute across product features, from partner portals and SSO flows to subscription and booking journeys.',
    ],
    'otw-solutions': [
        'Worked on Python backend services and REST APIs for enterprise and defence sector applications.',
        'Improved PostgreSQL query and data workflows through indexing, JSON processing, and performance tuning.',
        'Contributed to data validation, automation, debugging, and production support with cross-functional teams.',
    ],
}

function CompaniesSection() {
    const sectionRef = useRef(null)

    useEffect(() => {
        const cards = sectionRef.current?.querySelectorAll('[data-company-card]')
        if (!cards?.length) return undefined
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cards.forEach((card) => card.classList.add('is-visible'))
            return undefined
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                entry.target.classList.add('is-visible')
                observer.unobserve(entry.target)
            })
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })

        cards.forEach((card) => observer.observe(card))
        return () => observer.disconnect()
    }, [])

    return (
        <section className="companies-section" aria-labelledby="companies-title" ref={sectionRef}>
            <div className="companies-heading">
                <div>
                    <p className="eyebrow">Experience, in practice</p>
                    <h2 id="companies-title">Where I’ve built<span>.</span></h2>
                </div>
                <p className="companies-heading-note">Teams, products, and the engineering work behind them.</p>
                <Building2 aria-hidden="true" />
            </div>

            <div className="companies-list">
                {experiences.map((company, index) => {
                    const position = company.positions?.[0]
                    const contributionList = featuredContributions[company.id] || position?.contributions?.slice(0, 3) || (position?.skills?.length ? [`Worked with ${position.skills.join(' and ')} on web development tasks.`] : [])
                    const dateRange = [position?.startDate, position?.endDate || (position?.startDate ? 'Present' : position?.duration)].filter(Boolean).join(' — ')

                    return (
                        <article className="company-entry" data-company-card key={company.id} style={{ '--company-index': index }}>
                            <div className="company-index"><span>0{index + 1}</span><ArrowDownRight size={16} aria-hidden="true" /></div>
                            <div className="company-card">
                                <div className="company-card-top">
                                    <div className="company-identity">
                                        <div className={`company-logo company-logo-${company.id}`} aria-hidden="true">{company.mark}</div>
                                        <div className="company-entry-copy">
                                            <p className="company-label">{company.employmentType || 'Experience'}</p>
                                            <h3>{company.company}</h3>
                                        </div>
                                    </div>
                                    <div className="company-meta">
                                        {company.id === 'ayushpay' && <span className="company-current"><i /> Current role</span>}
                                        {dateRange && <span className="company-period">{dateRange}</span>}
                                    </div>
                                </div>

                                <div className="company-content">
                                    <div className="company-role-column">
                                        <p className="company-label">Role</p>
                                        <h4>{position?.role || 'Developer'}</h4>
                                        {company.location && <p className="company-location"><MapPin size={14} aria-hidden="true" />{company.location}</p>}
                                        <div className="company-stack" aria-label="Technologies used">{(position?.techStack || position?.skills || []).slice(0, 8).map((skill) => <span key={skill}>{skill}</span>)}</div>
                                    </div>

                                    <div className="company-work-column">
                                        <p className="company-label">Selected contributions</p>
                                        <ul>{contributionList.map((contribution) => <li key={contribution}>{contribution}</li>)}</ul>
                                        {position?.description?.[0] && <p className="company-summary">{position.description[0]}</p>}
                                    </div>
                                </div>
                                <div className="company-card-footer"><span>ANKIT PUNDHIR · ENGINEERING</span><ArrowUpRight size={17} aria-hidden="true" /></div>
                            </div>
                        </article>
                    )
                })}
            </div>
        </section>
    )
}

export default CompaniesSection
