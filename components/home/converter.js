'use client'

import { useEffect, useRef, useState } from 'react'
import { shouldCompress } from 'utils/codec'
import { isBlockedUrl, isWebUrl, schemeOf } from 'utils/link-policy'
import { appName } from 'utils/app-name'
import { trackLinkMade } from 'components/site-analytics'
import Unit from 'components/hifi/unit'
import Led from 'components/hifi/led'
import Lcd from 'components/hifi/lcd'
import DotMatrix from 'components/hifi/dot-matrix'
import Knob from 'components/hifi/knob'
import SlideSwitch from 'components/hifi/slide-switch'
import CopyKey from 'components/hifi/copy-key'
import TransportKeys from 'components/hifi/transport-keys'

// The first screen of the home page: the converter as a unit of the stack. The
// headline is on a dot-matrix display that names the scheme being converted; the
// field and the link it makes are on an LCD, the knob says what happens on a
// click, the orange key copies. The output link is shown live, so people see
// what they copy before they copy it.

// The display cycles through these until there's a real scheme to show
const SLOTS = ['slack', 'obsidian', 'zoommtg', 'notion', 'figma', 'vscode']

const EXAMPLES = [
    { label: 'Slack channel', legend: 'slack://', value: 'slack://channel?team=T0001&id=C0001' },
    { label: 'Obsidian note', legend: 'obsidian://', value: 'obsidian://open?vault=Work&file=Meeting%20notes' },
    { label: 'Zoom meeting', legend: 'zoommtg://', value: 'zoommtg://zoom.us/join?action=join&confno=123456789' },
    { label: 'VS Code repo', legend: 'vscode://', value: 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Flinkopen' },
]

// The colour the Signal lamp takes for an app it knows
const COLOURS = {
    slack: '#e8457c', obsidian: '#9b7bff', zoommtg: '#3d8bff', zoomus: '#3d8bff', vscode: '#2fa8f5',
    'vscode-insiders': '#2fb36d', notion: '#f2f2f2', figma: '#ff7262', things: '#4f9dff', msteams: '#7b83eb',
}
const RED = '#ff5a3c'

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

// The scheme as the display spells it, with the slashes the link has: SLACK://,
// THINGS:///, SPOTIFY:. APP:// when it wouldn't fit a line of the narrow layout.
function schemeLabel(scheme, url = '//') {
    const slashes = url.slice(url.indexOf(':') + 1).match(/^\/{0,3}/)[0]
    const text = (scheme + ':' + slashes).toUpperCase()
    return text.length > 11 ? 'APP://' : text
}

const headline = label => ({ 2: ['MAKE ' + label, 'LINKS CLICKABLE'], 4: ['MAKE', label, 'LINKS', 'CLICKABLE'] })
const COPIED = { 2: ['COPIED.', 'PASTE ANYWHERE.'], 4: ['COPIED.', 'PASTE', 'ANYWHERE.'] }

const ClearIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
    </svg>
)

export default function Converter() {
    const [url, setUrl] = useState('')
    const [mode, setMode] = useState('1') // '1' opens the app right away, '0' asks first
    const [shorten, setShorten] = useState(true)
    const [copy, setCopy] = useState('idle') // idle | copied | failed
    const [origin, setOrigin] = useState('https://linkopen.app/')
    // The display: the scheme it names, the sweep of the next change, and whether it says COPIED
    const [shown, setShown] = useState(() => schemeLabel(SLOTS[0]))
    const [sweep, setSweep] = useState(9)
    const [saysCopied, setSaysCopied] = useState(false)
    // The orange key's press and flare (counters: each step plays once)
    const [press, setPress] = useState(0)
    const [flare, setFlare] = useState(0)
    const inputRef = useRef(null)
    const outputRef = useRef(null)
    const resetTimer = useRef(null)
    const screenTimer = useRef(null)
    const hold = useRef(0)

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
    const isWeb = info.state === 'web'
    const linkType = isWeb ? '0' : mode
    const ready = info.state === 'app' || isWeb
    const compression = ready ? shouldCompress(url, linkType) : null
    const canShorten = !ready || compression.useCompression
    const link = !ready ? '' : (shorten && compression.useCompression)
        ? origin + 's/' + compression.compressed
        : origin + compression.legacy

    // The display names the scheme of the app link being typed…
    const typed = info.state === 'app' ? schemeLabel(info.scheme, url) : null
    useEffect(() => {
        if (!typed) return
        setShown(typed)
        setSweep(4)
    }, [typed])

    // …and cycles through common ones while the field is empty
    useEffect(() => {
        let turn = 0
        const t = setInterval(() => {
            if (inputRef.current?.value.trim() || performance.now() < hold.current) return
            turn = (turn + 1) % SLOTS.length
            setShown(schemeLabel(SLOTS[turn]))
            setSweep(4)
        }, 3000)
        return () => clearInterval(t)
    }, [])

    // The keycap of the app being typed goes down on the board further down the page
    useEffect(() => {
        document.querySelectorAll('.cap[data-scheme]').forEach(cap => {
            cap.classList.toggle('live', !!link && cap.dataset.scheme === info.scheme)
        })
    }, [link, info.scheme])

    useEffect(() => () => {
        clearTimeout(resetTimer.current)
        clearTimeout(screenTimer.current)
    }, [])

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
        setPress(n => n + 1)
        trackLinkMade(url, link)
        try {
            await navigator.clipboard.writeText(link)
        } catch {
            // No clipboard access: select the link so a keyboard copy works
            const range = document.createRange()
            range.selectNodeContents(outputRef.current)
            const sel = window.getSelection()
            sel.removeAllRanges()
            sel.addRange(range)
            flash('failed')
            return
        }
        flash('copied')
        setFlare(n => n + 1)
        // The display says so, then goes back to the headline
        hold.current = performance.now() + 2600
        setSweep(3)
        setSaysCopied(true)
        clearTimeout(screenTimer.current)
        screenTimer.current = setTimeout(() => setSaysCopied(false), 2400)
    }

    const fill = (value) => {
        setUrl(value)
        setCopy('idle')
        inputRef.current?.focus({ preventScroll: true })
    }

    const error = info.state === 'error'
    const message = copy === 'copied'
        ? 'Copied. Paste it anywhere: Notion, a README, an email.'
        : copy === 'failed'
            ? 'Couldn’t reach the clipboard. The link is selected: press Ctrl+C or ⌘C to copy it.'
            : info.message || ''
    const modeNote = isWeb
        ? 'Website links always ask first.'
        : linkType === '1' ? 'Opens the app right away.' : 'Asks first, with an Open button.'

    return (
        <section id="converter" aria-labelledby="hero-title" className="rack scroll-mt-4">
            <Unit className="converter enter">
                <div className="strip">
                    <span className="print model"><b>LinkOpen</b> <span>· Link converter</span></span>
                    <span className="lamps print">
                        <span>Signal <Led on={!!link} color={link ? COLOURS[info.scheme] : undefined} /></span>
                        <span>Power <Led power /></span>
                    </span>
                </div>

                {/* The display draws the headline; screen readers and search engines read the
                    sentence in the sr-only span instead of words that change every few seconds */}
                <div className="bezel">
                    <div className="glass">
                        <h1 id="hero-title">
                            <span className="sr-only">Make slack:// links clickable</span>
                            <DotMatrix lines={saysCopied ? COPIED : headline(shown)} sweep={sweep} />
                        </h1>
                    </div>
                </div>

                <div className="say">
                    <p className="lede">Paste an app link and get an https link that Notion, GitHub and Gmail keep clickable.</p>
                    <small>Made in your browser. Free, no account, nothing stored.</small>
                </div>

                <div className="deck">
                    <Lcd className="main">
                        <label className="print" htmlFor="link-input">
                            Your app link
                            <Led on={ready || error} color={error ? RED : undefined} />
                        </label>
                        <div className="entry-line">
                            <input
                                ref={inputRef}
                                id="link-input"
                                className="entry"
                                type="text"
                                inputMode="url"
                                autoCapitalize="off"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck="false"
                                autoFocus
                                placeholder="slack://channel?team=T0001&id=C0001"
                                value={url}
                                aria-invalid={error}
                                aria-describedby="link-message"
                                onChange={e => { setUrl(e.target.value.trim()); setCopy('idle') }}
                                onKeyDown={e => { if (e.key === 'Enter') copyLink() }}
                            />
                            {url && (
                                <button type="button" className="clear" onClick={() => fill('')} aria-label="Clear the link">
                                    <ClearIcon />
                                </button>
                            )}
                        </div>
                        <div className="later">
                            <div className="print" id="out-label">Your LinkOpen link</div>
                            <output ref={outputRef} className={link ? 'out live' : 'out'} htmlFor="link-input" aria-labelledby="out-label">
                                {link || 'appears here as you type'}
                            </output>
                            <div className="status">
                                <div>
                                    <p id="link-message" aria-live="polite">{message}</p>
                                    {!canShorten && <p id="shorten-note">This link is already shorter without it.</p>}
                                </div>
                                {link && <a href={link} target="_blank" rel="noopener">Open it to test ↗</a>}
                            </div>
                        </div>
                    </Lcd>

                    <Knob
                        checked={linkType === '0'}
                        onChange={ask => setMode(ask ? '0' : '1')}
                        label="Ask first, with an Open button"
                        labels={['Open', 'Ask']}
                        disabled={isWeb}
                    >
                        <p aria-live="polite">{modeNote}</p>
                        <SlideSwitch
                            checked={shorten && canShorten}
                            onChange={setShorten}
                            label="Shorten the link"
                            right="Shorten"
                            disabled={!canShorten}
                            aria-describedby={canShorten ? undefined : 'shorten-note'}
                        />
                    </Knob>

                    <CopyKey
                        ready={!!link}
                        label={copy === 'copied' ? 'Copied' : 'Copy link'}
                        spec="Enter ↵"
                        onClick={copyLink}
                        press={press}
                        flare={flare}
                    />
                </div>

                <TransportKeys label="Try an example" keys={EXAMPLES} value={url} onPress={fill} />
            </Unit>
        </section>
    )
}
