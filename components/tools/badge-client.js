'use client'

import { useState, useMemo } from 'react'
import Lcd from 'components/hifi/lcd'
import Led from 'components/hifi/led'
import cx from 'components/hifi/cx'
import Readout from 'components/tools/readout'
import {
    BADGES,
    badgeAlt,
    badgeById,
    badgeForScheme,
    buildBadgeLink,
    badgeMarkdown,
    badgeHtml,
} from 'utils/readme-badge'

// The README badge maker as a unit: the app link and the badge on screens on the
// left; on the right the badge as GitHub shows it, light and dark, and the
// snippets to copy. The Markdown, the one most READMEs want, gets the orange key.

const EXAMPLE = 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Fspx'
const RED = '#ff5a3c'

const THEMES = [
    { id: 'light', label: 'Light theme', className: 'light text-[#59636e]' },
    { id: 'dark', label: 'Dark theme', className: 'dark text-[#9198a1]' },
]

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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-7 items-start">
            <div className="lg:col-span-5 min-w-0 grid gap-5 content-start">
                <Lcd>
                    <label htmlFor="badge-url" className="print">
                        App link
                        <Led on={!!link || !!error} color={error ? RED : undefined} />
                    </label>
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
                        className="entry lg:text-[18px]"
                    />
                    <p id="badge-url-status" role="status" className={cx('status', error && 'text-[#ff8a70]')}>
                        {error || 'A vscode://, obsidian://, slack:// or other app link.'}
                    </p>
                </Lcd>

                <button type="button" onClick={() => setUrl(EXAMPLE)} className={cx('cap key justify-self-start ml-1.5', url === EXAMPLE && 'live')}>
                    <span className="face">
                        <b>Use an example</b>
                        <Led on={url === EXAMPLE} />
                    </span>
                </button>

                <Lcd>
                    <label htmlFor="badge-choice" className="lab mt-0">Badge</label>
                    <div className="relative">
                        <select
                            id="badge-choice"
                            value={choice}
                            onChange={e => setChoice(e.target.value)}
                            aria-describedby="badge-choice-hint"
                            className="inp block w-full appearance-none pr-10 text-[16px] text-lcd-ink cursor-pointer [&_option]:bg-white [&_option]:text-graphite"
                        >
                            <option value="auto">Auto ({badgeAlt(autoBadge)})</option>
                            {BADGES.map(b => (
                                <option key={b.id} value={b.id}>{badgeAlt(b)}</option>
                            ))}
                        </select>
                        <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-lcd-soft" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                    </div>
                    <p id="badge-choice-hint" className="mt-1.5 text-[13.5px] leading-[1.45] text-lcd-soft">Auto picks the badge from the link’s scheme.</p>
                </Lcd>

                {result.keptByGitHub && (
                    <div className="flex items-start gap-3 px-1.5">
                        <Led on className="mt-2.5" />
                        <div>
                            <div className="font-medium">
                                GitHub keeps <code>{result.scheme}:</code> links
                            </div>
                            <p className="mt-0.5 text-[14px] leading-[1.45] text-graphite-2">
                                You can put this link in your README as it is. The badge below works too
                                {result.type === '0' ? ', but it opens a LinkOpen page that asks people to confirm before going to the site.' : '.'}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <div className="lg:col-span-7 min-w-0 grid gap-5 content-start">
                <Lcd>
                    <div><span className="print">Preview</span>{link && <span className="text-[13.5px] text-lcd-soft">: click it to try the link</span>}</div>
                    <div className="badgebox mt-3 grid grid-cols-1 sm:grid-cols-2">
                        {THEMES.map(theme => (
                            <div key={theme.id} className={`${theme.className} items-center justify-between gap-4`}>
                                {link ? (
                                    <a href={link} target="_blank" rel="noopener noreferrer" data-preview={theme.id}>
                                        <img src={previewSrc} alt={badgeAlt(badge)} height="20" className="block h-5 w-auto" />
                                    </a>
                                ) : (
                                    <img src={previewSrc} alt={badgeAlt(badge)} height="20" className="block h-5 w-auto opacity-60" data-preview={theme.id} />
                                )}
                                <span className="text-[13.5px]">{theme.label}</span>
                            </div>
                        ))}
                    </div>
                </Lcd>

                {outputs.map((o, i) => (
                    <Readout
                        key={o.id}
                        id={`badge-out-${o.id}`}
                        label={o.name}
                        value={o.value}
                        empty="Paste an app link on the left."
                        hint={o.hint}
                        main={i === 0}
                        data-output={o.id}
                    />
                ))}
            </div>
        </div>
    )
}
