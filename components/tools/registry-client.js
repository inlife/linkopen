'use client'

import { useState, useMemo, useRef } from 'react'
import Lcd from 'components/hifi/lcd'

// The scheme list as a unit: the search on one screen, the apps on a second.
// Next.js renders the full table on the server, so the page works (and is
// readable) without JavaScript.

export default function RegistryClient({ schemes }) {
    const [query, setQuery] = useState('')
    const inputRef = useRef(null)

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return schemes
        return schemes.filter(s =>
            s.app.toLowerCase().includes(q) ||
            s.scheme.toLowerCase().includes(q)
        )
    }, [query, schemes])

    return (
        <div className="grid gap-5">
            <Lcd>
                <label htmlFor="registry-search" className="print">Find an app</label>
                {/* The screen's own clear key stands in for the browser's */}
                <div className="entry-line">
                    <input
                        ref={inputRef}
                        id="registry-search"
                        type="search"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="slack, obsidian, vscode…"
                        aria-describedby="registry-count"
                        className="entry [&::-webkit-search-cancel-button]:appearance-none"
                    />
                    {query && (
                        <button type="button" className="clear" onClick={() => { setQuery(''); inputRef.current?.focus() }} aria-label="Clear the search">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                        </button>
                    )}
                </div>
                <p id="registry-count" className="status" aria-live="polite">
                    {query ? `${filtered.length} of ${schemes.length} apps` : `${schemes.length} apps. Search by name or scheme.`}
                </p>
            </Lcd>

            {/* On phones a row stacks instead of scrolling sideways: the app and its scheme on
                one line, the example under them. The rows keep their roles, which some browsers
                drop from a table row laid out as a grid. */}
            <Lcd className="px-2 sm:px-3">
                <div className="relative overflow-x-auto">
                    <table className="data-table">
                        <thead className="max-sm:sr-only">
                            <tr>
                                <th scope="col" className="print">App</th>
                                <th scope="col" className="print">Scheme</th>
                                <th scope="col" className="print">Example</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(s => (
                                <tr key={s.app} role="row" className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto]">
                                    <td role="cell" className="lg:whitespace-nowrap">
                                        <span className="font-medium text-lcd-ink">{s.app}</span>
                                        {s.docs && (
                                            <a href={s.docs} target="_blank" rel="noopener noreferrer" className="link block mt-1 w-fit">
                                                Docs
                                            </a>
                                        )}
                                    </td>
                                    <td role="cell" className="whitespace-nowrap max-sm:text-right"><code className="text-amber-lit">{s.scheme}</code></td>
                                    <td role="cell" className="lg:min-w-[18rem] max-sm:col-span-full max-sm:border-t-0 max-sm:pt-0">
                                        <code className="break-all text-lcd-ink">{s.example}</code>
                                        {s.note && <p className="mt-1.5 text-lcd-soft">{s.note}</p>}
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="py-8 text-lcd-ink">
                                        Nothing matches &ldquo;{query}&rdquo;. <a href="/contact" className="link">Ask for it to be added</a>.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Lcd>
        </div>
    )
}
