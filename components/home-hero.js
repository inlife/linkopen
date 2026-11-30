'use client'

import { useEffect, useRef, useState } from 'react'
import { shouldCompress } from 'utils/codec'
import { isBlockedUrl, isWebUrl, schemeOf } from 'utils/link-policy'
import { appName } from 'utils/app-name'
import LottieLoop from 'components/lottie-loop'
import { trackLinkMade } from 'components/site-analytics'

// The first screen of the home page: the headline, whose slot shows the scheme
// being converted, and the converter itself. The output link is shown live, so
// people see what they copy before they copy it.

const SLOT_SCHEMES = ['slack://', 'obsidian://', 'zoommtg://', 'notion://', 'figma://', 'vscode://']

const EXAMPLES = [
    { label: 'Slack channel', url: 'slack://channel?team=T0001&id=C0001' },
    { label: 'Obsidian note', url: 'obsidian://open?vault=Work&file=Meeting%20notes' },
    { label: 'Zoom meeting', url: 'zoommtg://zoom.us/join?action=join&confno=123456789' },
    { label: 'VS Code repo', url: 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Flinkopen' },
]

// Same limit as the link API (app/api/link/route.js)
const MAX_LENGTH = 2048

// What the typed text is, and what the message under the field should say.
function readInput(url) {
    if (!url) return { state: 'empty' }
    if (url.length > MAX_LENGTH) return { state: 'error', message: `That link is ${url.length} characters long. LinkOpen takes up to ${MAX_LENGTH}.` }
    const scheme = schemeOf(url)
    // Still typing the scheme itself ("sla", "obsidian"): not wrong yet
    if (!scheme && /^[a-zA-Z][a-zA-Z0-9+.\-]*$/.test(url)) return { state: 'typing', message: 'Keep going: an app link starts with its scheme and a colon, like slack: or obsidian:.' }
    if (!scheme) return { state: 'error', message: 'Start with the app’s scheme, like slack:// or obsidian://. Without it the link can’t open an app.' }
    if (isBlockedUrl(url)) return { state: 'error', message: `${scheme}: links can’t be shared through LinkOpen.` }
    if (isWebUrl(url)) return { state: 'web', scheme, message: 'This is a website link. People who click it see the address and confirm before they go.' }
    const name = appName(scheme)
    return { state: 'app', scheme, message: name ? `Opens in ${name}.` : `Opens the app that handles ${scheme}: links.` }
}

function slotText(url, info) {
    if (info.state !== 'app') return null
    const rest = url.slice(url.indexOf(':') + 1)
    return info.scheme + ':' + (rest.startsWith('//') ? '//' : '')
}

const CopyIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
        <rect x="8" y="8" width="12" height="12" />
        <path d="M16 8V4H4v12h4" />
    </svg>
)
const CheckIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" aria-hidden="true">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
)
const OpenIcon = () => (
    <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
        <path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" />
    </svg>
)

export default function HomeHero() {
    const [url, setUrl] = useState('')
    const [mode, setMode] = useState('1') // '1' opens the app right away, '0' asks first
    const [shorten, setShorten] = useState(true)
    const [copy, setCopy] = useState('idle') // idle | copied | failed
    const [origin, setOrigin] = useState('https://linkopen.app/')
    const [slotIndex, setSlotIndex] = useState(0)
    const inputRef = useRef(null)
    const outputRef = useRef(null)
    const resetTimer = useRef(null)

    // Prefill from /?url=<encoded link>&mode=manual (see /integrations/prefill-link).
    // Read after mount so the page stays static and needs no Suspense boundary.
    useEffect(() => {
        setOrigin(location.origin + '/')
        const params = new URLSearchParams(window.location.search)
        const prefill = params.get('url')
        if (prefill) setUrl(prefill.trim())
        if (params.get('mode') === 'manual') setMode('0')
        if (location.hash === '#converter') inputRef.current?.focus()
        const onHash = () => { if (location.hash === '#converter') inputRef.current?.focus() }
        window.addEventListener('hashchange', onHash)
        return () => window.removeEventListener('hashchange', onHash)
    }, [])

    const info = readInput(url)
    const typedSlot = slotText(url, info)

    // The headline's slot cycles through common schemes until there's a real one to show
    useEffect(() => {
        if (typedSlot) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const t = setInterval(() => setSlotIndex(i => (i + 1) % SLOT_SCHEMES.length), 2400)
        return () => clearInterval(t)
    }, [typedSlot])

    useEffect(() => () => clearTimeout(resetTimer.current), [])

    const isWeb = info.state === 'web'
    const linkType = isWeb ? '0' : mode
    const ready = info.state === 'app' || info.state === 'web'
    const compression = ready ? shouldCompress(url, linkType) : null
    const canShorten = !ready || compression.useCompression
    const link = !ready ? '' : (shorten && compression.useCompression)
        ? origin + 's/' + compression.compressed
        : origin + compression.legacy

    const flash = (state) => {
        setCopy(state)
        clearTimeout(resetTimer.current)
        resetTimer.current = setTimeout(() => setCopy('idle'), 2500)
    }

    const copyLink = async () => {
        if (!link) {
            inputRef.current?.focus()
            return
        }
        trackLinkMade(url, link)
        try {
            await navigator.clipboard.writeText(link)
            flash('copied')
        } catch {
            // No clipboard access: select the link so a keyboard copy works
            const range = document.createRange()
            range.selectNodeContents(outputRef.current)
            const sel = window.getSelection()
            sel.removeAllRanges()
            sel.addRange(range)
            flash('failed')
        }
    }

    const fill = (value) => {
        setUrl(value)
        setCopy('idle')
        inputRef.current?.focus()
    }

    const slot = typedSlot || SLOT_SCHEMES[slotIndex]

    return (
        <section aria-labelledby="hero-title" className="frame pt-4 sm:pt-8 pb-24 sm:pb-32">
            {/* On wide screens the :// of an app link plays in the space the sentence leaves */}
            <div className="xl:flex xl:items-center xl:gap-10">
                <div className="xl:shrink-0">
                    {/* The slot is a live piece of the converter inside the sentence. Its text is drawn
                        from data-scheme by CSS, so screen readers and search engines read the sentence in
                        the sr-only span instead of a word that changes every two seconds. */}
                    <h1 id="hero-title" className="display text-display enter">
                        <span className="sr-only">Make slack:// links clickable</span>
                        <span aria-hidden="true">
                            Make{' '}
                            {/* Clicking the slot puts the cursor in the real field below */}
                            <label htmlFor="link-input" data-ui className="hero-slot">
                                <span key={slot} className="slot-in hero-slot-text" data-scheme={slot} />
                            </label>
                            <br />
                            links clickable
                        </span>
                    </h1>

                    <p className="enter text-lead mt-6 max-w-[46ch]" style={{ '--i': 2 }}>
                        Paste an app link and get an https link that Notion, GitHub and Gmail keep clickable. Free, no account, nothing stored.
                    </p>
                </div>
                <LottieLoop name="slashes" className="hidden xl:block flex-1 min-w-0 max-w-[22rem] ml-auto enter" />
            </div>

            <div
                id="converter"
                data-ui
                className="enter scroll-mt-6 mt-8 sm:mt-10 bg-deep p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8"
                style={{ '--i': 3 }}
            >
                <div className="lg:col-span-8 min-w-0">
                    <label htmlFor="link-input" className="field-label">Your app link</label>
                    <div className="relative">
                        <input
                            ref={inputRef}
                            id="link-input"
                            className="field text-lead min-h-16 pr-14"
                            type="text"
                            inputMode="url"
                            autoCapitalize="off"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck="false"
                            autoFocus
                            placeholder="slack://channel?team=T0001&id=C0001"
                            value={url}
                            aria-invalid={info.state === 'error'}
                            aria-describedby="link-message"
                            onChange={e => { setUrl(e.target.value.trim()); setCopy('idle') }}
                            onKeyDown={e => { if (e.key === 'Enter') copyLink() }}
                        />
                        {url && (
                            <button
                                type="button"
                                onClick={() => fill('')}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 text-night hover:bg-paper-2 transition-colors"
                                aria-label="Clear the link"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6 6 18" />
                                </svg>
                            </button>
                        )}
                    </div>

                    <div id="link-message" className="mt-3 min-h-7" aria-live="polite">
                        {info.state === 'empty' ? (
                            <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                                <span className="text-soft">Try an example:</span>
                                {EXAMPLES.map(ex => (
                                    <button
                                        key={ex.label}
                                        type="button"
                                        onClick={() => fill(ex.url)}
                                        className="link font-semibold py-1"
                                    >
                                        {ex.label}
                                    </button>
                                ))}
                            </p>
                        ) : info.state === 'typing' ? (
                            <p className="text-soft">{info.message}</p>
                        ) : info.state === 'error' ? (
                            <p className="flex gap-2.5 items-start font-semibold">
                                <svg className="mt-1 shrink-0 text-danger" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M12 2 1 21h22L12 2Zm-1 7h2v6h-2V9Zm0 8h2v2h-2v-2Z" />
                                </svg>
                                {info.message}
                            </p>
                        ) : (
                            <p className="flex gap-2.5 items-start">
                                <svg className="mt-1 shrink-0 text-accent" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                                </svg>
                                {info.message}
                            </p>
                        )}
                    </div>

                    <div className="mt-8">
                        <div className="field-label" id="output-label">Your LinkOpen link</div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <code
                                ref={outputRef}
                                className="output flex-1 min-h-16 flex items-center"
                                data-empty={!link}
                            >
                                {link || 'Your https link appears here as you type.'}
                            </code>
                            <button
                                type="button"
                                onClick={copyLink}
                                aria-disabled={!link}
                                className="btn btn-primary min-h-16 sm:min-w-48"
                            >
                                {copy === 'copied' ? <><CheckIcon />Copied</> : <><CopyIcon />Copy link</>}
                            </button>
                        </div>
                        <div className="mt-3 min-h-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2" aria-live="polite">
                            {copy === 'failed' ? (
                                <p className="font-semibold">Couldn’t reach the clipboard. The link is selected: press Ctrl+C or ⌘C to copy it.</p>
                            ) : copy === 'copied' ? (
                                <p>Copied. Paste it anywhere: Notion, a README, an email.</p>
                            ) : (
                                <p className="text-soft">{link ? 'Press Enter in the field to copy, too.' : 'The link is made in your browser and never sent anywhere.'}</p>
                            )}
                            {link && (
                                <a href={link} target="_blank" rel="noopener" className="link font-semibold inline-flex items-center gap-1.5 [&>svg]:w-[1.1em] [&>svg]:h-[1.1em]">
                                    Open it to test
                                    <OpenIcon />
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6">
                    <fieldset>
                        <legend className="field-label">When someone clicks it</legend>
                        <div className="grid gap-3">
                            <label className="choice">
                                <input
                                    type="radio"
                                    name="mode"
                                    value="1"
                                    checked={linkType === '1'}
                                    disabled={isWeb}
                                    onChange={() => setMode('1')}
                                />
                                <span>
                                    <span className="block font-semibold">Open the app right away</span>
                                    <span className="block text-small mt-0.5 opacity-80">The app opens as soon as the page loads.</span>
                                </span>
                            </label>
                            <label className="choice">
                                <input
                                    type="radio"
                                    name="mode"
                                    value="0"
                                    checked={linkType === '0'}
                                    disabled={isWeb}
                                    onChange={() => setMode('0')}
                                />
                                <span>
                                    <span className="block font-semibold">Ask first</span>
                                    <span className="block text-small mt-0.5 opacity-80">
                                        {isWeb ? 'Website links always ask first.' : 'People press an Open link button.'}
                                    </span>
                                </span>
                            </label>
                        </div>
                    </fieldset>

                    <label className={`check ${canShorten ? '' : 'opacity-55 cursor-not-allowed'}`}>
                        <input
                            type="checkbox"
                            checked={shorten && canShorten}
                            disabled={!canShorten}
                            onChange={e => setShorten(e.target.checked)}
                        />
                        <span>
                            <span className="block font-semibold">Shorten the link</span>
                            <span className="block text-small mt-0.5 text-soft">
                                {canShorten ? 'Packs the app link so the address stays short.' : 'This link is already shorter without it.'}
                            </span>
                        </span>
                    </label>
                </div>
            </div>
        </section>
    )
}
