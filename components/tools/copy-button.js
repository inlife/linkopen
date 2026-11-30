'use client'

import { useEffect, useRef, useState } from 'react'

// Copy-to-clipboard button in the site's primary style. The default size="sm"
// sits beside an output; any other size gives a full-size button. describedBy
// points at the output's visible label, so it's announced as "Copy, Markdown".
// onCopy runs on each click that has something to copy.

export default function CopyButton({ value, label = 'Copy', size = 'sm', className = '', disabled = false, describedBy, onCopy }) {
    const [state, setState] = useState('idle') // idle | copied | failed
    const timer = useRef(null)

    useEffect(() => () => clearTimeout(timer.current), [])

    const handleClick = async () => {
        if (!value) return
        onCopy?.()
        try {
            await navigator.clipboard.writeText(value)
            setState('copied')
        } catch {
            setState('failed')
        }
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setState('idle'), 2000)
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled || !value}
            aria-describedby={describedBy}
            className={`btn btn-primary ${size === 'sm' ? 'btn-sm' : ''} ${className}`}
        >
            {state === 'copied' ? (
                <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                    Copied
                </>
            ) : state === 'failed' ? 'Couldn’t copy' : (
                <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true"><rect x="8" y="8" width="12" height="12" /><path d="M16 8V4H4v12h4" /></svg>
                    {label}
                </>
            )}
            <span className="sr-only" aria-live="polite">{state === 'copied' ? 'Copied to the clipboard' : ''}</span>
        </button>
    )
}
