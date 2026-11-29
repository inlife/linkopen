'use client'

import { useState, useMemo } from 'react'
import CopyButton from 'components/tools/copy-button'
import {
    BADGES,
    badgeAlt,
    badgeById,
    badgeForScheme,
    buildBadgeLink,
    badgeMarkdown,
    badgeHtml,
} from 'utils/readme-badge'

const EXAMPLE = 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Fspx'

const ERRORS = {
    'no-scheme': 'That doesn’t look like an app link. It should start with a scheme, like vscode:// or obsidian://.',
    blocked: 'javascript:, data: and vbscript: links can’t be shared through LinkOpen.',
}

export default function BadgeClient() {
    const [url, setUrl] = useState('')
    const [choice, setChoice] = useState('auto')

    const result = useMemo(() => buildBadgeLink(url), [url])
    const link = result.link || ''
    const error = result.error && result.error !== 'empty' ? ERRORS[result.error] : ''

    const autoBadge = badgeForScheme(result.scheme)
    const badge = choice === 'auto' ? autoBadge : badgeById(choice)

    const markdown = link ? badgeMarkdown(link, badge) : ''
    const html = link ? badgeHtml(link, badge) : ''
    const previewSrc = `/badge/${badge.id}.svg`

    const outputs = [
        { id: 'markdown', name: 'Markdown', value: markdown, hint: 'For README.md and other Markdown files on GitHub.' },
        { id: 'html', name: 'HTML', value: html, hint: 'For an HTML block in a README, or a web page.' },
        { id: 'link', name: 'Link only', value: link, hint: 'The https link on its own, if you already have a badge image.' },
    ]

    return (
        <div data-ui className="bg-deep p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
            <div className="lg:col-span-5 min-w-0 grid gap-6 content-start">
                <div>
                    <div className="flex items-end justify-between gap-4 mb-2.5">
                        <label htmlFor="badge-url" className="field-label mb-0">App link</label>
                        <button type="button" onClick={() => setUrl(EXAMPLE)} className="link font-semibold text-small">
                            Use an example
                        </button>
                    </div>
                    <input
                        id="badge-url"
                        type="text"
                        inputMode="url"
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        placeholder="vscode://vscode.git/clone?url=…"
                        aria-describedby="badge-url-status"
                        aria-invalid={!!error}
                        className="field"
                    />
                    <p id="badge-url-status" role="status" className={`field-hint ${error ? 'font-semibold text-ink' : ''}`}>
                        {error || 'A vscode://, obsidian://, slack:// or other app link.'}
                    </p>
                </div>

                <div>
                    <label htmlFor="badge-choice" className="field-label">Badge</label>
                    <select
                        id="badge-choice"
                        value={choice}
                        onChange={e => setChoice(e.target.value)}
                        aria-describedby="badge-choice-hint"
                        className="field"
                    >
                        <option value="auto">Auto ({badgeAlt(autoBadge)})</option>
                        {BADGES.map(b => (
                            <option key={b.id} value={b.id}>{badgeAlt(b)}</option>
                        ))}
                    </select>
                    <p id="badge-choice-hint" className="field-hint">Auto picks the badge from the link’s scheme.</p>
                </div>

                {result.keptByGitHub && (
                    <div className="bg-ground p-4 sm:p-5">
                        <div className="font-semibold">
                            GitHub keeps <code>{result.scheme}:</code> links
                        </div>
                        <p className="mt-1 text-small text-soft">
                            You can put this link in your README as it is. The badge below works too
                            {result.type === '0' ? ', but it opens a LinkOpen page that asks people to confirm before going to the site.' : '.'}
                        </p>
                    </div>
                )}
            </div>

            <div className="lg:col-span-7 min-w-0 grid gap-8 content-start">
                <div>
                    <div className="field-label">Preview{link ? ': click it to try the link' : ''}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2">
                        {[
                            { id: 'light', label: 'Light theme', className: 'bg-white text-[#59636e]' },
                            { id: 'dark', label: 'Dark theme', className: 'bg-[#0d1117] text-[#9198a1]' },
                        ].map(theme => (
                            <div key={theme.id} className={`${theme.className} px-5 py-6 flex items-center justify-between gap-4`}>
                                {link ? (
                                    <a href={link} target="_blank" rel="noopener noreferrer" data-preview={theme.id}>
                                        <img src={previewSrc} alt={badgeAlt(badge)} height="20" className="block h-5 w-auto" />
                                    </a>
                                ) : (
                                    <img src={previewSrc} alt={badgeAlt(badge)} height="20" className="block h-5 w-auto opacity-60" data-preview={theme.id} />
                                )}
                                <span className="text-small">{theme.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {outputs.map(o => (
                    <div key={o.id}>
                        <div className="flex items-end justify-between gap-4 mb-3">
                            <span className="field-label mb-0" id={`badge-out-${o.id}`}>{o.name}</span>
                            <CopyButton value={o.value} disabled={!o.value} describedBy={`badge-out-${o.id}`} />
                        </div>
                        <code data-output={o.id} className="output" data-empty={!o.value}>
                            {o.value || 'Paste an app link on the left.'}
                        </code>
                        <p className="field-hint">{o.hint}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}
