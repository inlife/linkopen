'use client'

import { useState, useMemo } from 'react'
import { makeLink } from 'utils/make-link'
import { extractScheme } from 'utils/data/platform-rules'
import Lcd from 'components/hifi/lcd'
import SlideSwitch from 'components/hifi/slide-switch'
import Readout from 'components/tools/readout'

// The Markdown link generator as a unit: the link and its text on one screen, a
// slide switch for the https version of an app link, then each format on its own
// screen with a copy key. Markdown, the one most people want, gets the orange key.

function buildShortlink(url) {
    try {
        return makeLink(url)
    } catch {
        // Empty, or refused by the link policy: keep the original URL
        return ''
    }
}

export default function MarkdownClient() {
    const [url, setUrl] = useState('')
    const [label, setLabel] = useState('')
    const [useShortlink, setUseShortlink] = useState(false)

    const detectedScheme = useMemo(() => extractScheme(url), [url])
    const isCustomScheme = detectedScheme && detectedScheme !== 'https' && detectedScheme !== 'http' && detectedScheme !== 'mailto' && detectedScheme !== 'tel'

    const finalUrl = useMemo(() => {
        if (!url) return ''
        if (useShortlink && isCustomScheme) {
            return buildShortlink(url) || url
        }
        return url
    }, [url, useShortlink, isCustomScheme])

    const finalLabel = label || finalUrl || 'link'

    const formats = useMemo(() => {
        if (!finalUrl) return []
        // Spaces or parentheses break a plain (url) target; CommonMark allows <url> instead
        const mdTarget = /[\s()]/.test(finalUrl) ? `<${finalUrl}>` : finalUrl
        const mdLabel = finalLabel.replace(/([[\]])/g, '\\$1')
        const htmlHref = finalUrl.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
        const htmlLabel = finalLabel.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        return [
            {
                id: 'markdown',
                name: 'Markdown',
                value: `[${mdLabel}](${mdTarget})`,
                hint: 'Notion, Obsidian, GitHub, Bear, Logseq and most other Markdown editors.',
            },
            {
                id: 'slack',
                name: 'Slack mrkdwn',
                value: `<${finalUrl}|${finalLabel}>`,
                hint: 'For messages sent through the Slack API or Block Kit. The Slack message box doesn’t read this; there, select text and use the link button.',
            },
            {
                id: 'html',
                name: 'HTML',
                value: `<a href="${htmlHref}">${htmlLabel}</a>`,
                hint: 'Email signatures, HTML emails, web pages.',
            },
            {
                id: 'rst',
                name: 'reStructuredText',
                value: `\`${finalLabel} <${finalUrl}>\`_`,
                hint: 'Sphinx and other reStructuredText docs.',
            },
            {
                id: 'plain',
                name: 'Plain URL',
                value: finalUrl,
                hint: 'For places that turn bare URLs into links on their own, like Slack, Discord or GitHub comments.',
            },
        ]
    }, [finalUrl, finalLabel])

    const [main, ...others] = formats

    return (
        <div className="grid gap-7">
            <Lcd className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                <div className="md:col-span-7">
                    <label htmlFor="md-url" className="lab mt-0">Link</label>
                    <input
                        id="md-url"
                        type="text"
                        inputMode="url"
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        placeholder="https://example.com or slack://channel?team=…"
                        className="inp block w-full font-mono text-[16px] text-lcd-ink"
                    />
                </div>
                <div className="md:col-span-5">
                    <label htmlFor="md-label" className="lab mt-0">Text people see</label>
                    <input
                        id="md-label"
                        type="text"
                        value={label}
                        onChange={e => setLabel(e.target.value)}
                        placeholder="Project notes"
                        className="inp block w-full text-[16px] text-lcd-ink"
                    />
                </div>
            </Lcd>

            {isCustomScheme && (
                <div className="flex items-start gap-4 px-1.5">
                    <SlideSwitch
                        checked={useShortlink}
                        onChange={setUseShortlink}
                        label={`Use an https version of this ${detectedScheme}: link`}
                        aria-describedby="md-shortlink-note"
                        className="mt-0.5"
                    />
                    <div>
                        <p className="font-medium">Use an https version of this <code>{detectedScheme}:</code> link</p>
                        <p id="md-shortlink-note" className="mt-0.5 max-w-[60ch] text-[14px] leading-[1.45] text-graphite-2">Notion, Gmail, GitHub and most wikis drop {detectedScheme}: links. The https version stays clickable and opens the same app.</p>
                    </div>
                </div>
            )}

            {!main ? (
                <Lcd>
                    <p className="text-[14px] text-lcd-dim">Type a link above to see it in each format.</p>
                </Lcd>
            ) : (
                <div className="grid gap-6">
                    <Readout id={`md-out-${main.id}`} label={main.name} value={main.value} hint={main.hint} main />
                    <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                        {others.map(f => (
                            <li key={f.id}>
                                <Readout id={`md-out-${f.id}`} label={f.name} value={f.value} hint={f.hint} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
