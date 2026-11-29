'use client'

import { useState, useMemo } from 'react'

// Search box + table for the scheme list. Next.js renders the full table on
// the server, so the page works (and is readable) without JavaScript.

export default function RegistryClient({ schemes }) {
    const [query, setQuery] = useState('')

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return schemes
        return schemes.filter(s =>
            s.app.toLowerCase().includes(q) ||
            s.scheme.toLowerCase().includes(q)
        )
    }, [query, schemes])

    return (
        <div className="bg-deep p-5 sm:p-8">
            <label htmlFor="registry-search" className="field-label">Find an app</label>
            <input
                id="registry-search"
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="slack, obsidian, vscode…"
                aria-describedby="registry-count"
                className="field text-lead min-h-16 max-w-2xl"
            />
            <p id="registry-count" className="field-hint" aria-live="polite">
                {query ? `${filtered.length} of ${schemes.length} apps` : `${schemes.length} apps. Search by name or scheme.`}
            </p>

            <div className="relative mt-8 overflow-x-auto">
                <table className="data-table [--table-head:var(--color-ground)]">
                    <thead>
                        <tr>
                            <th scope="col">App</th>
                            <th scope="col">Scheme</th>
                            <th scope="col">Example</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(s => (
                            <tr key={s.app}>
                                <td className="whitespace-nowrap">
                                    <span className="font-semibold">{s.app}</span>
                                    {s.docs && (
                                        <a href={s.docs} target="_blank" rel="noopener noreferrer" className="link block mt-1">
                                            Docs
                                        </a>
                                    )}
                                </td>
                                <td className="whitespace-nowrap"><code>{s.scheme}</code></td>
                                <td className="min-w-[18rem]">
                                    <code className="break-all">{s.example}</code>
                                    {s.note && <p className="mt-1.5 text-soft">{s.note}</p>}
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={3} className="py-8">
                                    Nothing matches &ldquo;{query}&rdquo;. <a href="/contact" className="link">Ask for it to be added</a>.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
