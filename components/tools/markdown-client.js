'use client'

import { useState, useMemo } from 'react'
import { makeLink } from 'utils/make-link'
import { extractScheme } from 'utils/data/platform-rules'
import CopyButton from 'components/tools/copy-button'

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

    return (
        <div data-ui className="bg-deep p-5 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-6">
                <div className="md:col-span-7">
                    <label htmlFor="md-url" className="field-label">Link</label>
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
                        className="field"
                    />
                </div>
                <div className="md:col-span-5">
                    <label htmlFor="md-label" className="field-label">Text people see</label>
                    <input
                        id="md-label"
                        type="text"
                        value={label}
                        onChange={e => setLabel(e.target.value)}
                        placeholder="Project notes"
                        className="field"
                    />
                </div>
            </div>

            {isCustomScheme && (
                <label className="check mt-6">
                    <input
                        type="checkbox"
                        checked={useShortlink}
                        onChange={() => setUseShortlink(!useShortlink)}
                    />
                    <span>
                        <span className="block font-semibold">Use an https version of this <code className="bg-ground px-1">{detectedScheme}:</code> link</span>
                        <span className="block text-small mt-0.5 text-soft max-w-[60ch]">Notion, Gmail, GitHub and most wikis drop {detectedScheme}: links. The https version stays clickable and opens the same app.</span>
                    </span>
                </label>
            )}

            <div className="mt-8">
                {formats.length === 0 ? (
                    <p className="output" data-empty="true">Type a link above to see it in each format.</p>
                ) : (
                    <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-8">
                        {formats.map(f => (
                            <li key={f.id} className={f.id === 'plain' ? 'lg:col-span-2' : ''}>
                                <div className="flex items-end justify-between gap-4 mb-3">
                                    <span className="field-label mb-0" id={`md-out-${f.id}`}>{f.name}</span>
                                    <CopyButton value={f.value} describedBy={`md-out-${f.id}`} />
                                </div>
                                <code className="output">{f.value}</code>
                                <p className="field-hint">{f.hint}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
