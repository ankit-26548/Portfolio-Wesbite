import { useEffect, useRef, useState } from 'react'
import { BriefcaseBusiness } from 'lucide-react'
import '../styles/experience.css'
import TechOrbit from '../components/ui/TechOrbit'
import { getTechStackList, normalizeTechStack, techStack, techStackEndpoint } from '../data/techStackData'

function ExperienceSection() {
    const sectionRef = useRef(null)
    const [technologies, setTechnologies] = useState(techStack)

    useEffect(() => {
        const section = sectionRef.current
        if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

        const observer = new IntersectionObserver(([entry]) => {
            section.classList.toggle('is-in-view', entry.isIntersecting)
        }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' })

        observer.observe(section)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const controller = new AbortController()

        async function loadTechnologies() {
            try {
                const response = await fetch(techStackEndpoint, { signal: controller.signal })
                if (!response.ok) throw new Error(`Request failed (${response.status})`)

                const records = getTechStackList(await response.json())
                setTechnologies(records.length ? normalizeTechStack(records) : techStack)
            } catch (error) {
                if (error.name !== 'AbortError') setTechnologies(techStack)
            }
        }

        loadTechnologies()
        return () => controller.abort()
    }, [])

    return (
        <section className="experience-section" aria-labelledby="experience-title" ref={sectionRef}>
            <div className="experience-heading">
                <div>
                    <p className="eyebrow">Building across the stack</p>
                    <h2 id="experience-title">Work experience<span>.</span></h2>
                </div>
                <BriefcaseBusiness aria-hidden="true" />
            </div>
            <div className="experience-showcase">
                <TechOrbit technologies={technologies} />
                <div className="experience-summary">
                    <strong>2+ <span>years</span></strong>
                    <p>Full stack development</p>
                    <p className="experience-summary-note">From interactive interfaces to reliable APIs and data.</p>
                </div>
            </div>
        </section>
    )
}

export default ExperienceSection
