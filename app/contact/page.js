'use client'

import PageShell from 'components/page-shell'
import Lcd from 'components/hifi/lcd'
import Led from 'components/hifi/led'
import CopyKey from 'components/hifi/copy-key'
import { useState } from 'react'

const RED = '#ff5a3c'
const EMPTY = { name: '', email: '', subject: '', message: '' }

// What's typed on the screens: Geist at reading size, light on the dark glass,
// without the browser's autofill colours
const ENTRY = 'entry font-sans text-[17px] autofill:shadow-[inset_0_0_0_100px_#131416] autofill:[-webkit-text-fill-color:#f6f3ea]'

const ArrowUpRight = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 17 17 7M8 7h9v9" />
    </svg>
)

// One field of the form: a screen with its printed label, and an LED that
// lights once what's on it is valid
function Field({ id, label, lit, className, children }) {
    return (
        <Lcd className={className}>
            <label className="print" htmlFor={id}>
                <span>{label}</span>
                <Led on={lit} />
            </label>
            {children}
        </Lcd>
    )
}

export default function ContactPage() {
    const [formData, setFormData] = useState(EMPTY)
    const [valid, setValid] = useState({})
    const [complete, setComplete] = useState(false)
    const [status, setStatus] = useState({ type: '', message: '' })
    // Counters for the send key: press when it starts, flare when it worked
    const [press, setPress] = useState(0)
    const [flare, setFlare] = useState(0)

    const handleChange = (e) => {
        const { name, value, validity, form } = e.target
        setFormData({ ...formData, [name]: value })
        setValid({ ...valid, [name]: value !== '' && validity.valid })
        setComplete(form.checkValidity())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setPress(n => n + 1)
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
                setFormData(EMPTY)
                setValid({})
                setComplete(false)
                setFlare(n => n + 1)
            } else {
                setStatus({ type: 'error', message: 'Failed to send. Try again.' })
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Network error. Check your connection.' })
        }
    }

    const sending = status.type === 'loading'
    const error = status.type === 'error'

    return (
        <PageShell
            current="/contact"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Contact' }]}
            title="Contact"
            intro="Found a bug, a link format that doesn’t work, or an app missing from the lists? Write here and it lands in the maintainer’s inbox."
            aside={
                <dl className="grid gap-6">
                    <div>
                        <dt className="print">Issues and code</dt>
                        <dd><a href="https://github.com/inlife/linkopen" target="_blank" rel="noopener" className="more mt-2">github.com/inlife/linkopen<ArrowUpRight /></a></dd>
                    </div>
                    <div>
                        <dt className="print">Twitter / X</dt>
                        <dd><a href="https://twitter.com/inlife360" target="_blank" rel="noopener" className="more mt-2">@inlife360<ArrowUpRight /></a></dd>
                    </div>
                </dl>
            }
            band={
                <form onSubmit={handleSubmit} className="grid gap-[18px]">
                    <div className="strip">
                        <span className="print model"><b>LinkOpen</b> <span>· Contact</span></span>
                        <span className="lamps print"><span>Power <Led power /></span></span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
                        <Field id="name" label="Name" lit={valid.name}>
                            <input type="text" id="name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required className={ENTRY} placeholder="Your name" />
                        </Field>
                        <Field id="email" label="Email" lit={valid.email}>
                            <input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required className={ENTRY} placeholder="you@example.com" aria-describedby="email-hint" />
                            <p id="email-hint" className="mt-1 text-[13.5px] text-lcd-soft">Only used to reply to you.</p>
                        </Field>
                        <Field id="subject" label={<>Subject <span>(optional)</span></>} lit={valid.subject} className="md:col-span-2">
                            <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} className={ENTRY} placeholder="A link that doesn’t open" />
                        </Field>
                    </div>

                    {/* The message beside the send key, as the converter's link sits beside its copy key */}
                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_190px] gap-[18px] items-center">
                        <Field id="message" label="Message" lit={valid.message}>
                            <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows="6" className={`${ENTRY} resize-y min-h-40`} placeholder="What happened, and the link if there is one" />
                        </Field>
                        <div className="grid grid-cols-[auto_1fr] lg:grid-cols-1 items-center lg:justify-items-center gap-x-6 gap-y-4 px-[6px] lg:px-0">
                            <CopyKey
                                type="submit"
                                ready={complete && !sending}
                                disabled={sending}
                                aria-disabled={sending}
                                label="Send message"
                                glyph="arrow"
                                press={press}
                                flare={flare}
                                className="w-[146px] h-[146px] lg:w-[170px] lg:h-[170px]"
                            />
                            <p role="status" aria-live="polite" className={`flex items-start lg:justify-center gap-2.5 text-[14px] leading-snug lg:max-w-[20ch] min-h-[2.7em] ${error ? 'text-[#b42318] font-medium' : 'text-graphite-2'}`}>
                                {status.type && <Led on color={error ? RED : undefined} className="mt-[6px]" />}
                                <span>
                                    {sending && 'Sending…'}
                                    {status.type === 'success' && 'Message sent. Thanks.'}
                                    {error && status.message}
                                </span>
                            </p>
                        </div>
                    </div>
                </form>
            }
        />
    )
}
