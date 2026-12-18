import awsLogo from '../assets/tech-logos/aws.svg'
import djangoLogo from '../assets/tech-logos/django.svg'
import dockerLogo from '../assets/tech-logos/docker.svg'
import postgresqlLogo from '../assets/tech-logos/postgresql.svg'
import pythonLogo from '../assets/tech-logos/python.svg'
import reactLogo from '../assets/tech-logos/react.svg'
import redisLogo from '../assets/tech-logos/redis.svg'

export const techStack = [
    { name: 'Python', role: 'Language', note: 'The language behind application logic, data workflows, and automation.', color: '#3776ab', logo: pythonLogo },
    { name: 'Django / DRF', role: 'Backend framework', note: 'Secure APIs and dependable server-side product foundations.', color: '#54b58a', logo: djangoLogo },
    { name: 'PostgreSQL', role: 'Relational database', note: 'Structured, reliable data for production applications.', color: '#4f9bd7', logo: postgresqlLogo },
    { name: 'Redis', role: 'In-memory data store', note: 'Fast caching and lightweight real-time application workflows.', color: '#e94d4d', logo: redisLogo },
    { name: 'React', role: 'Frontend library', note: 'Reusable interfaces with responsive, interactive user experiences.', color: '#36c6e7', logo: reactLogo },
    { name: 'Docker', role: 'Container platform', note: 'Consistent application environments from development to deployment.', color: '#339de2', logo: dockerLogo, hasRings: true },
    { name: 'AWS', role: 'Cloud platform', note: 'Scalable infrastructure and managed services for shipped products.', color: '#f4a62a', logo: awsLogo, hasRings: true },
]

export const techStackEndpoint = `${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')}/api/v1/technologies/`

export function getTechStackList(payload) {
    if (Array.isArray(payload)) return payload
    if (Array.isArray(payload?.results)) return payload.results
    if (Array.isArray(payload?.technologies)) return payload.technologies
    if (Array.isArray(payload?.data)) return payload.data
    return []
}

function normalizeTechLogo(value) {
    const logo = typeof value === 'string' ? value : value?.url
    if (!logo) return ''

    try {
        const url = new URL(logo, window.location.origin)
        if (url.origin === 'http://127.0.0.1:8000') return `${url.pathname}${url.search}`
        return url.href
    } catch {
        return logo
    }
}

export function normalizeTechStack(records) {
    const palette = ['#3776ab', '#54b58a', '#4f9bd7', '#e94d4d', '#36c6e7', '#339de2', '#f4a62a']

    return records.map((record, index) => {
        const name = record.name || record.technology_name || record.title || record.technology
        const image = record.logo || record.logo_url || record.image || record.image_url || record.icon
        const logo = typeof image === 'string' ? image : image?.url

        if (!name) return null

        return {
            id: record.id ?? record.slug ?? `${name}-${index}`,
            name: String(name),
            role: record.role || record.category || 'Technology',
            note: record.note || record.description || record.summary || `${name} in the full-stack toolkit.`,
            color: record.color || palette[index % palette.length],
            logo: logo || '',
            textureUrl: normalizeTechLogo(image),
            hasRings: Boolean(record.has_rings ?? record.hasRings),
        }
    }).filter(Boolean)
}