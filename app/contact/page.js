'use client'

import PageShell from 'components/page-shell'
import { useState } from 'react'

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    })
    const [status, setStatus] = useState({ type: '', message: '' })

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setStatus({ type: 'loading', message: 'Sending...' })

        try {
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({
                    access_key: '23269879-4f18-4f1b-871d-d8adada577d3',
                    name: formData.name,
                    email: formData.email,
                    subject: formData.subject || 'New message from LinkOpen',
                    message: formData.message,
                })
            })

            const result = await response.json()

            if (result.success) {
                setStatus({ type: 'success', message: 'Message sent.' })
                setFormData({ name: '', email: '', subject: '', message: '' })
            } else {
                setStatus({ type: 'error', message: 'Failed to send. Try again.' })
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Network error. Check your connection.' })
        }
    }

    const sending = status.type === 'loading'

    return (
        <PageShell
            current="/contact"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Contact' }]}
            title="Contact"
            intro="Found a bug, a link format that doesn’t work, or an app missing from the lists? Write here and it lands in the maintainer’s inbox."
            aside={
                <dl className="grid gap-5">
                    <div>
                        <dt className="text-soft text-small">Issues and code</dt>
                        <dd><a href="https://github.com/inlife/linkopen" target="_blank" rel="noopener" className="link font-semibold">github.com/inlife/linkopen</a></dd>
                    </div>
                    <div>
                        <dt className="text-soft text-small">Twitter / X</dt>
                        <dd><a href="https://twitter.com/inlife360" target="_blank" rel="noopener" className="link font-semibold">@inlife360</a></dd>
                    </div>
                </dl>
            }
            band={
                <form onSubmit={handleSubmit} data-ui className="bg-deep p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-6">
                    <div className="md:col-span-6">
                        <label htmlFor="name" className="field-label">Name</label>
                        <input type="text" id="name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required className="field" placeholder="Your name" />
                    </div>
                    <div className="md:col-span-6">
                        <label htmlFor="email" className="field-label">Email</label>
                        <input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required className="field" placeholder="you@example.com" aria-describedby="email-hint" />
                        <p id="email-hint" className="field-hint">Only used to reply to you.</p>
                    </div>
                    <div className="md:col-span-12">
                        <label htmlFor="subject" className="field-label">Subject <span className="font-normal text-soft">(optional)</span></label>
                        <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} className="field" placeholder="A link that doesn’t open" />
                    </div>
                    <div className="md:col-span-12">
                        <label htmlFor="message" className="field-label">Message</label>
                        <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows="6" className="field resize-y min-h-40" placeholder="What happened, and the link if there is one" />
                    </div>
                    <div className="md:col-span-12 flex flex-col sm:flex-row sm:items-center gap-4">
                        <button type="submit" disabled={sending} className="btn btn-primary min-h-16 sm:min-w-56">
                            {sending ? 'Sending…' : 'Send message'}
                            {!sending && (
                                <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                            )}
                        </button>
                        <p role="status" aria-live="polite" className={status.type === 'error' ? 'font-semibold' : ''}>
                            {status.type === 'success' && 'Message sent. Thanks.'}
                            {status.type === 'error' && status.message}
                        </p>
                    </div>
                </form>
            }
        />
    )
}
