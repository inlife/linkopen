'use client'

import { useEffect, useRef, useState } from 'react'
import { shouldCompress } from 'utils/codec'
import { readInput, schemeLabel } from 'utils/link-input'
import { trackLinkMade } from 'components/site-analytics'
import { setTypedApp } from 'components/home/typed-app'
import cx from 'components/hifi/cx'
import Unit from 'components/hifi/unit'
import Led from 'components/hifi/led'
import Lcd from 'components/hifi/lcd'
import SlideSwitch from 'components/hifi/slide-switch'
import CopyKey from 'components/hifi/copy-key'

// The first screen of the home page: the converter as three numbered steps on one faceplate.
// Paste an app link into the field, copy the https link the screen shows with the orange key,
// paste it anywhere. A step's number lights once it can be done, so the eye moves down by
// itself. The dot-matrix display that names the app sits further down, on the apps board
// (components/home/app-board.js); the converter tells it what's typed.

const EXAMPLES = [
    { label: 'Slack channel', legend: 'slack://', value: 'slack://channel?team=T0001&id=C0001' },
    { label: 'Obsidian note', legend: 'obsidian://', value: 'obsidian://open?vault=Work&file=Meeting%20notes' },
    { label: 'Zoom meeting', legend: 'zoommtg://', value: 'zoommtg://zoom.us/join?action=join&confno=123456789' },
    { label: 'VS Code repo', legend: 'vscode://', value: 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Flinkopen' },
]

// What happens when someone clicks the link: '1' opens the app right away, '0' asks first
const MODES = [
    { value: '1', label: 'Open the app right away' },
    { value: '0', label: 'Ask first' },
]

// A step's number, lit once the step can be done. The list numbers the steps for screen readers.
const Num = ({ n, lit }) => <b className={lit ? 'lit' : undefined} aria-hidden="true">{n}</b>

const ClearIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
    </svg>
)

export default function Converter() {
    const [url, setUrl] = useState('')
    const [mode, setMode] = useState('1')
    const [shorten, setShorten] = useState(true)
    const [copy, setCopy] = useState('idle') // idle | copied | failed
    const [copiedLink, setCopiedLink] = useState('')
    const [origin, setOrigin] = useState('https://linkopen.app/')
    // The orange key's press and flare (counters: each step plays once)
    const [press, setPress] = useState(0)
    const [flare, setFlare] = useState(0)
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
    const isWeb = info.state === 'web'
    const linkType = isWeb ? '0' : mode
    const ready = info.state === 'app' || isWeb
    const compression = ready ? shouldCompress(url, linkType) : null
    const canShorten = !ready || compression.useCompression
    const link = !ready ? '' : (shorten && compression.useCompression)
        ? origin + 's/' + compression.compressed
        : origin + compression.legacy
    const copied = !!link && copiedLink === link

    // The display on the apps board names the app being typed, and its keycap goes down
    const typedScheme = info.state === 'app' ? info.scheme : null
    const typedLabel = typedScheme ? schemeLabel(typedScheme, url) : null
    useEffect(() => {
        setTypedApp(typedScheme ? { scheme: typedScheme, label: typedLabel } : null)
    }, [typedScheme, typedLabel])

    useEffect(() => () => clearTimeout(resetTimer.current), [])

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
        setCopiedLink(link)
    }

    const fill = (value) => {
        setUrl(value)
        setCopy('idle')
        setCopiedLink('')
        inputRef.current?.focus({ preventScroll: true })
    }

    const error = info.state === 'error'
    // Problems with what's typed show under the field; what the link does, under the link
    const fieldMessage = error || info.state === 'typing' ? info.message : ''
    const linkMessage = copy === 'copied'
        ? 'Copied. Paste it anywhere: Notion, a README, an email.'
        : copy === 'failed'
            ? 'Couldn’t reach the clipboard. The link is selected: press Ctrl+C or ⌘C to copy it.'
            : ready ? info.message : ''

    return (
        <section id="converter" aria-labelledby="hero-title" className="rack scroll-mt-4">
            <Unit className="converter enter">
                <div className="intro">
                    <h1 id="hero-title" className="heading">Make any app link clickable</h1>
                    <p className="lede">Paste a link like slack://, obsidian:// or vscode:// and get an https link that Notion, GitHub and Gmail keep clickable.</p>
                    <small>Free, no account, nothing stored.</small>
                </div>

                <ol className="steps">
                    <li className="step">
                        <label className="step-label print" htmlFor="link-input"><Num n={1} lit />Paste your app link</label>
                        <div className="entry-line">
                            <input
                                ref={inputRef}
                                id="link-input"
                                className="inlet"
                                type="text"
                                inputMode="url"
                                autoCapitalize="off"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck="false"
                                autoFocus
                                placeholder="slack://… or any app link"
                                value={url}
                                aria-invalid={error}
                                aria-describedby="field-message"
                                onChange={e => { setUrl(e.target.value.trim()); setCopy('idle'); setCopiedLink('') }}
                                onKeyDown={e => { if (e.key === 'Enter') copyLink() }}
                            />
                            {url && (
                                <button type="button" className="clear" onClick={() => fill('')} aria-label="Clear the link">
                                    <ClearIcon />
                                </button>
                            )}
                        </div>
                        <div className="try" role="group" aria-label="Try an example">
                            <span aria-hidden="true">Try:</span>
                            {EXAMPLES.map(e => (
                                <button key={e.value} type="button" aria-label={`${e.label}, ${e.legend}`} aria-pressed={e.value === url} onClick={() => fill(e.value)}>
                                    {e.legend}
                                </button>
                            ))}
                        </div>
                        <p id="field-message" className={cx('hint', error && 'bad')} aria-live="polite">{fieldMessage}</p>
                    </li>

                    <li className={cx('step', !link && 'waiting')}>
                        <div className="step-label print" id="out-label"><Num n={2} lit={!!link} />Copy your LinkOpen link</div>
                        <div className="result">
                            <Lcd>
                                <output ref={outputRef} className={link ? 'out live' : 'out'} htmlFor="link-input" aria-labelledby="out-label">
                                    {link || 'Your link appears here'}
                                </output>
                                <div className="status">
                                    <div>
                                        <p id="link-message" aria-live="polite">{linkMessage}</p>
                                        {!canShorten && <p id="shorten-note">This link is already shorter without it.</p>}
                                    </div>
                                    {link && <a href={link} target="_blank" rel="noopener">Open it to test ↗</a>}
                                </div>
                            </Lcd>
                            <CopyKey
                                ready={!!link}
                                label={copy === 'copied' ? 'Copied' : 'Copy link'}
                                spec="Enter ↵"
                                onClick={copyLink}
                                press={press}
                                flare={flare}
                            />
                        </div>
                        <div className="options">
                            <div className="choice" role="radiogroup" aria-labelledby="mode-label" aria-describedby={isWeb ? 'mode-note' : undefined}>
                                <span className="print" id="mode-label">When someone clicks it</span>
                                {MODES.map(m => (
                                    <label key={m.value}>
                                        <input type="radio" name="mode" value={m.value} checked={linkType === m.value} disabled={isWeb} onChange={() => setMode(m.value)} />
                                        <Led on={linkType === m.value} />
                                        {m.label}
                                    </label>
                                ))}
                                {isWeb && <small id="mode-note">Website links always ask first.</small>}
                            </div>
                            <SlideSwitch
                                checked={shorten && canShorten}
                                onChange={setShorten}
                                label="Shorten the link"
                                right="Shorten"
                                disabled={!canShorten}
                                aria-describedby={canShorten ? undefined : 'shorten-note'}
                            />
                        </div>
                    </li>

                    <li className={cx('step', !copied && 'waiting')}>
                        <p className="step-label print"><Num n={3} lit={copied} />Paste it in Notion, GitHub or an email. It stays clickable.</p>
                    </li>
                </ol>
            </Unit>
        </section>
    )
}
