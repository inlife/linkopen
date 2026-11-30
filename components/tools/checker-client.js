'use client'

import { useMemo, useState } from 'react'
import { PLATFORMS, check, extractScheme } from 'utils/data/platform-rules'
import { isOpenableUrl, isWebUrl } from 'utils/link-policy'

const STATUS = {
    works: { label: 'Clickable', cls: 'bg-ink text-night' },
    partial: { label: 'Depends', cls: 'bg-ground text-ink shadow-[inset_0_0_0_2px_rgb(255_255_255/0.6)]' },
    broken: { label: 'Plain text', cls: 'bg-night text-ink' },
    unknown: { label: 'Unknown', cls: 'bg-ground text-soft' },
}

const EXAMPLES = [
    { label: 'Slack channel', url: 'slack://channel?team=T0001&id=C0001' },
    { label: 'Obsidian note', url: 'obsidian://open?vault=Notes&file=Roadmap' },
    { label: 'Zoom meeting', url: 'zoommtg://zoom.us/join?action=join&confno=123456789' },
]

export default function CheckerClient() {
    const [input, setInput] = useState('')

    const scheme = useMemo(() => extractScheme(input), [input])
    const results = useMemo(
        () => (scheme ? PLATFORMS.map(p => check(scheme, p)) : null),
        [scheme]
    )

    const trimmed = input.trim()
    const showCannotDetect = trimmed.length >= 4 && !scheme
    const broken = results ? results.filter(r => r.status === 'broken').length : 0
    // The converter takes the same link prefilled (see /integrations/prefill-link)
    const convertHref = isOpenableUrl(trimmed) && !isWebUrl(trimmed) ? `/?url=${encodeURIComponent(trimmed)}` : null

    return (
        <div data-ui className="bg-deep p-5 sm:p-8">
            <label htmlFor="checker-input" className="field-label">Any link</label>
            <input
                id="checker-input"
                type="text"
                inputMode="url"
                value={input}
                onChange={e => setInput(e.target.value)}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                placeholder="slack://channel?team=T0001&id=C0001"
                aria-describedby="checker-message"
                aria-invalid={showCannotDetect}
                className="field text-lead min-h-16"
            />
            <div id="checker-message" className="mt-3 min-h-7" aria-live="polite">
                {scheme ? (
                    <p>
                        Scheme: <code className="bg-ground px-1.5 py-0.5">{scheme}:</code>{' '}
                        {broken > 0 ? `${broken} of ${results.length} apps turn it into plain text.` : 'Every app below keeps it clickable.'}
                    </p>
                ) : showCannotDetect ? (
                    <p className="font-semibold">That doesn’t start with a scheme. Try a link like slack://… or obsidian://…</p>
                ) : (
                    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="text-soft">Try an example:</span>
                        {EXAMPLES.map(ex => (
                            <button key={ex.label} type="button" onClick={() => setInput(ex.url)} className="link font-semibold py-1">
                                {ex.label}
                            </button>
                        ))}
                    </p>
                )}
            </div>

            {results && (
                <div className="mt-8">
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {results.map(r => {
                            const style = STATUS[r.status]
                            return (
                                <li key={r.platform.id} className="bg-ground p-4 sm:p-5">
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="font-semibold">{r.platform.name}</span>
                                        <span className={`text-small font-semibold px-2.5 py-1 ${style.cls}`}>{style.label}</span>
                                    </div>
                                    <p className="mt-2 text-small text-soft">{r.notes}</p>
                                </li>
                            )
                        })}
                    </ul>
                    {broken > 0 && convertHref && (
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
                            <p className="max-w-[48ch]">Wrap it in an https link and it stays clickable in every one of them.</p>
                            <a href={convertHref} className="btn btn-primary">
                                Make an https link
                                <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                            </a>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
