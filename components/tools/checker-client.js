'use client'

import { useMemo, useState } from 'react'
import { PLATFORMS, check, extractScheme } from 'utils/data/platform-rules'
import { isOpenableUrl, isWebUrl } from 'utils/link-policy'
import Lcd from 'components/hifi/lcd'
import Led from 'components/hifi/led'
import TransportKeys from 'components/hifi/transport-keys'
import CopyKey from 'components/hifi/copy-key'
import cx from 'components/hifi/cx'

// The compatibility checker as a unit: the link on a screen, examples on latching
// keys, each app's answer on a second screen, and the orange key to the converter
// when some of them would turn the link into plain text.

// The answer's chip lights for a link that stays clickable; its lamp is amber
// then, red for plain text, dark when it depends
const STATUS = {
    works: { label: 'Clickable', chip: 'chip lit', lamp: true },
    partial: { label: 'Depends', chip: 'chip', lamp: false },
    broken: { label: 'Plain text', chip: 'chip', lamp: true, color: '#ff5a3c' },
    unknown: { label: 'Unknown', chip: 'chip', lamp: false },
}
const RED = '#ff5a3c'

const EXAMPLES = [
    { label: 'Slack channel', legend: 'slack://', value: 'slack://channel?team=T0001&id=C0001' },
    { label: 'Obsidian note', legend: 'obsidian://', value: 'obsidian://open?vault=Notes&file=Roadmap' },
    { label: 'Zoom meeting', legend: 'zoommtg://', value: 'zoommtg://zoom.us/join?action=join&confno=123456789' },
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
        <div className="grid gap-7">
            <Lcd>
                <label htmlFor="checker-input" className="print">
                    Any link
                    <Led on={!!scheme || showCannotDetect} color={showCannotDetect ? RED : undefined} />
                </label>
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
                    className="entry"
                />
                <div id="checker-message" className={cx('status', showCannotDetect && 'text-[#ff8a70]')} aria-live="polite">
                    {scheme ? (
                        <p>
                            Scheme: <code className="text-lcd-ink">{scheme}:</code>{' '}
                            {broken > 0 ? `${broken} of ${results.length} apps turn it into plain text.` : 'Every app below keeps it clickable.'}
                        </p>
                    ) : showCannotDetect ? (
                        <p>That doesn’t start with a scheme. Try a link like slack://… or obsidian://…</p>
                    ) : null}
                </div>
            </Lcd>

            <TransportKeys label="Try an example" keys={EXAMPLES} value={input} onPress={setInput} />

            {results && (
                <Lcd>
                    <ul className="rows mt-0 grid-cols-1 md:grid-cols-2 gap-x-2">
                        {results.map(r => {
                            const status = STATUS[r.status]
                            return (
                                <li key={r.platform.id} className="block px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="flex items-center gap-2.5 font-medium text-lcd-ink">
                                            <Led on={status.lamp} color={status.color} />
                                            {r.platform.name}
                                        </span>
                                        <span className={status.chip}>{status.label}</span>
                                    </div>
                                    <p className="mt-1.5 text-[13.5px] leading-[1.45] text-lcd-soft">{r.notes}</p>
                                </li>
                            )
                        })}
                    </ul>
                </Lcd>
            )}

            {results && broken > 0 && convertHref && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:justify-between px-1.5">
                    <p className="max-w-[48ch]">Wrap it in an https link and it stays clickable in every one of them.</p>
                    <CopyKey href={convertHref} glyph="arrow" label="Make an https link" ready className="w-[244px] h-[118px] shrink-0" />
                </div>
            )}
        </div>
    )
}
