import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Send, X } from 'lucide-react'

const contactEmail = 'rajputankit26548@gmail.com'

function ContactForm() {
    const [status, setStatus] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const dialogRef = useRef(null)

    useEffect(() => {
        if (!isOpen || !dialogRef.current || dialogRef.current.open) return
        dialogRef.current.showModal()
        dialogRef.current.querySelector('input')?.focus({ preventScroll: true })
    }, [isOpen])

    async function handleSubmit(event) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)
        const name = String(formData.get('name') || '').trim()
        formData.set('_subject', `Project enquiry from ${name}`)
        formData.set('_template', 'table')

        setIsSubmitting(true)
        setStatus('Sending your enquiry...')

        try {
            const response = await fetch(`https://formsubmit.co/ajax/${contactEmail}`, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: formData,
            })
            const result = await response.json()
            if (!response.ok || ![true, 'true'].includes(result.success)) {
                throw new Error(result.message || 'The enquiry could not be sent. Please try again.')
            }

            form.reset()
            setStatus('Enquiry sent. I’ll be in touch soon.')
        } catch (error) {
            setStatus(error.message || 'The enquiry could not be sent. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <section className="contact-section" id="contact" aria-labelledby="contact-title">
            <div className="contact-copy">
                <p className="eyebrow">Have a product in mind?</p>
                <h2 id="contact-title">Let’s make<br />something <span>matter.</span></h2>
                <p className="contact-note">Tell me what you’re building. A few details are enough to get us started.</p>
                <a className="contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowUpRight aria-hidden="true" /></a>
            </div>

            <div className="contact-invitation">
                <span className="contact-index">01 / Let’s talk</span>
                <p>Have a project in mind? Tell me a little about it and I’ll get back to you.</p>
                <button className="contact-open-button" type="button" onClick={() => setIsOpen(true)}>
                    Start a conversation <ArrowUpRight aria-hidden="true" />
                </button>
            </div>

            <dialog
                className="contact-dialog"
                ref={dialogRef}
                onClose={() => setIsOpen(false)}
                aria-labelledby="contact-dialog-title"
            >
                <div className="contact-dialog-inner">
                    <div className="contact-dialog-heading">
                        <div>
                            <p className="eyebrow">A good place to start</p>
                            <h2 id="contact-dialog-title">Tell me what<br />you have in <span>mind.</span></h2>
                        </div>
                        <button className="contact-dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close contact form">
                            <X aria-hidden="true" />
                        </button>
                    </div>
                    <form className="contact-form" onSubmit={handleSubmit}>
                        <input className="contact-honeypot" aria-hidden="true" autoComplete="off" name="_honey" tabIndex={-1} type="text" />
                        <div className="form-row">
                            <label>
                                <span>Your name</span>
                                <input autoComplete="name" name="name" placeholder="Jane Smith" required />
                            </label>
                            <label>
                                <span>Email address</span>
                                <input autoComplete="email" name="email" type="email" placeholder="jane@company.com" required />
                            </label>
                        </div>
                        <div className="form-row">
                            <label>
                                <span>Company <small>Optional</small></span>
                                <input autoComplete="organization" name="company" placeholder="Your team or company" />
                            </label>
                            <label>
                                <span>What do you need?</span>
                                <select name="projectType" defaultValue="" required>
                                    <option value="" disabled>Select a project type</option>
                                    <option>Website or web app</option>
                                    <option>API or backend</option>
                                    <option>Product engineering</option>
                                    <option>Something else</option>
                                </select>
                            </label>
                        </div>
                        <label className="message-field">
                            <span>A little about the project</span>
                            <textarea name="message" placeholder="The idea, the challenge, or where you need a hand..." rows="3" required />
                        </label>
                        <div className="form-footer">
                            <p aria-live="polite">{status || 'Your enquiry will be delivered to my email via FormSubmit.'}</p>
                            <button className="contact-submit" type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Sending...' : 'Send enquiry'} <Send aria-hidden="true" />
                            </button>
                        </div>
                    </form>
                </div>
            </dialog>
        </section>
    )
}

export default ContactForm