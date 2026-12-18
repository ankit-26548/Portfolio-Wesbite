import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Building2, CalendarDays, MapPin, RefreshCw } from 'lucide-react'
import '../styles/companies.css'

const companiesEndpoint = `${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')}/api/v1/companies/`

function getCompanyList(payload) {
    if (Array.isArray(payload)) return payload
    if (Array.isArray(payload?.results)) return payload.results
    if (Array.isArray(payload?.companies)) return payload.companies
    if (Array.isArray(payload?.data)) return payload.data
    return []
}

function getExternalUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null

    try {
        const url = new URL(value.startsWith('http') ? value : `https://${value}`)
        return ['http:', 'https:'].includes(url.protocol) ? url.href : null
    } catch {
        return null
    }
}

function formatDate(value) {
    if (!value) return ''
    const date = new Date(`${value.slice(0, 10)}T00:00:00Z`)
    if (Number.isNaN(date.getTime())) return value
    return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function getDescriptionBlocks(description) {
    if (!description) return []

    return String(description).split(/\r?\n+/).map((line) => line.trim()).filter(Boolean).reduce((blocks, line) => {
        if (/^[A-Z][A-Za-z\s&/-]{2,48}:/.test(line) || blocks.length === 0) {
            blocks.push(line)
        } else {
            blocks[blocks.length - 1] += ` ${line}`
        }
        return blocks
    }, [])
}

function formatEmploymentType(value) {
    if (!value) return ''
    return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()).replace('Full Time', 'Full-time')
}

function CompaniesSection() {
    const sectionRef = useRef(null)
    const [companies, setCompanies] = useState([])
    const [status, setStatus] = useState('loading')
    const [requestNumber, setRequestNumber] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        async function loadCompanies() {
            setStatus('loading')

            try {
                const response = await fetch(companiesEndpoint, { signal: controller.signal })
                if (!response.ok) throw new Error(`Request failed (${response.status})`)

                const payload = await response.json()
                setCompanies(getCompanyList(payload))
                setStatus('success')
            } catch (error) {
                if (error.name !== 'AbortError') setStatus('error')
            }
        }

        loadCompanies()
        return () => controller.abort()
    }, [requestNumber])

    useEffect(() => {
        const cards = sectionRef.current?.querySelectorAll('[data-company-card]')
        if (!cards?.length) return undefined

        if (!('IntersectionObserver' in window)) {
            cards.forEach((card) => card.classList.add('is-visible'))
            return undefined
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                entry.target.classList.add('is-visible')
                observer.unobserve(entry.target)
            })
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 })

        cards.forEach((card) => observer.observe(card))
        return () => observer.disconnect()
    }, [companies])

    return (
        <section className="companies-section" aria-labelledby="companies-title" ref={sectionRef}>
            <div className="companies-heading">
                <div>
                    <p className="eyebrow">Teams I have worked with</p>
                    <h2 id="companies-title">Company experience<span>.</span></h2>
                </div>
                <Building2 aria-hidden="true" />
            </div>

            {status === 'loading' && <p className="companies-message" role="status">Loading companies...</p>}

            {status === 'error' && (
                <div className="companies-message companies-error" role="alert">
                    <p>Companies could not be loaded. Check the API connection and try again.</p>
                    <button type="button" onClick={() => setRequestNumber((current) => current + 1)}>
                        <RefreshCw size={15} aria-hidden="true" /> Retry
                    </button>
                </div>
            )}

            {status === 'success' && companies.length === 0 && (
                <p className="companies-message">No companies to display.</p>
            )}

            {status === 'success' && companies.length > 0 && (
                <ul className="companies-list">
                    {companies.map((company, index) => {
                        const name = company.name || company.company_name || company.title || company.company || 'Company'
                        const description = company.description || company.about || company.summary
                        const website = getExternalUrl(company.website || company.url)
                        const identifier = company.id ?? company.slug ?? `${name}-${index}`
                        const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
                        const startDate = formatDate(company.start_date)
                        const endDate = formatDate(company.end_date)
                        const dateRange = [startDate, endDate || (startDate ? 'Present' : '')].filter(Boolean).join(' — ')

                        return (
                            <li className="company-entry" data-company-card key={identifier} style={{ '--company-index': index }}>
                                <article className="company-card">
                                    <div className="company-card-top">
                                        <div className="company-identity">
                                            <div className="company-logo" aria-hidden="true">
                                                <span>{initials}</span>
                                                {company.logo && <img src={company.logo} alt="" onError={(event) => { event.currentTarget.hidden = true }} />}
                                            </div>
                                            <div className="company-entry-copy">
                                                <p className="company-label">Organization</p>
                                                <h3>{name}</h3>
                                                {website && <a className="company-website" href={website} target="_blank" rel="noreferrer">Visit company <ArrowUpRight size={14} aria-hidden="true" /></a>}
                                            </div>
                                        </div>
                                        {dateRange && <p className="company-period"><CalendarDays size={15} aria-hidden="true" />{dateRange}</p>}
                                    </div>

                                    <div className="company-role-row">
                                        <div className="company-role">
                                            <p className="company-label">Role</p>
                                            <h4>{company.designation || 'Team member'}</h4>
                                        </div>
                                        <div className="company-facts">
                                            {company.employment_type && <span>{formatEmploymentType(company.employment_type)}</span>}
                                            {company.location && <span><MapPin size={14} aria-hidden="true" />{company.location}</span>}
                                        </div>
                                    </div>

                                    {description && (
                                        <div className="company-description">
                                            {getDescriptionBlocks(description).map((block, blockIndex) => {
                                                const separator = block.indexOf(':')
                                                return separator > 0 ? (
                                                    <p key={`${identifier}-description-${blockIndex}`}>
                                                        <strong>{block.slice(0, separator)}:</strong>{block.slice(separator + 1)}
                                                    </p>
                                                ) : <p key={`${identifier}-description-${blockIndex}`}>{block}</p>
                                            })}
                                        </div>
                                    )}

                                    {company.address && <p className="company-address"><MapPin size={14} aria-hidden="true" />{company.address}</p>}
                                </article>
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}

export default CompaniesSection