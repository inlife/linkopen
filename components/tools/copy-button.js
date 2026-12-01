'use client'

import { useEffect, useRef, useState } from 'react'
import Led from 'components/hifi/led'
import CopyKey from 'components/hifi/copy-key'
import cx from 'components/hifi/cx'

// Copy to the clipboard, as a key beside an output. CopyButton is a compact
// keycap, the same facets as the big keys at a smaller scale: once it has copied
// it stays down for a moment with its LED lit (red when it couldn't). MainCopyKey
// is the unit's orange key, for a tool's one main output. describedBy points at
// the output's visible label, so either is announced as "Copy, Markdown". onCopy
// runs on each click that has something to copy.

const RED = '#ff5a3c'

const CopyIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
        <rect x="9" y="9" width="11" height="11" rx="1.5" />
        <path d="M15 9V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15H9" />
    </svg>
)
const CheckIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)

// idle | copied | failed, back to idle after two seconds. copy() resolves to whether it worked.
function useCopy(value, onCopy) {
    const [state, setState] = useState('idle')
    const timer = useRef(null)

    useEffect(() => () => clearTimeout(timer.current), [])

    const copy = async () => {
        onCopy?.()
        let ok = true
        try {
            await navigator.clipboard.writeText(value)
        } catch {
            ok = false
        }
        setState(ok ? 'copied' : 'failed')
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setState('idle'), 2000)
        return ok
    }
    return [state, copy]
}

const Announce = ({ state }) => <span className="sr-only" aria-live="polite">{state === 'copied' ? 'Copied to the clipboard' : ''}</span>

export default function CopyButton({ value, label = 'Copy', className, disabled = false, describedBy, onCopy }) {
    const [state, copy] = useCopy(value, onCopy)

    return (
        <button
            type="button"
            onClick={() => value && copy()}
            disabled={disabled || !value}
            aria-describedby={describedBy}
            className={cx('cap key', state !== 'idle' && 'live', className)}
        >
            <span className="face">
                {state === 'copied' ? <CheckIcon /> : <CopyIcon />}
                <b>{state === 'copied' ? 'Copied' : state === 'failed' ? 'Couldn’t copy' : label}</b>
                <Led on={state !== 'idle'} color={state === 'failed' ? RED : undefined} />
                <Announce state={state} />
            </span>
        </button>
    )
}

export function MainCopyKey({ value, label = 'Copy', className, describedBy, onCopy }) {
    const [state, copy] = useCopy(value, onCopy)
    const [press, setPress] = useState(0)
    const [flare, setFlare] = useState(0)

    const onClick = async () => {
        if (!value) return
        setPress(n => n + 1)
        if (await copy()) setFlare(n => n + 1)
    }

    return (
        <>
            <CopyKey
                ready={!!value}
                label={state === 'copied' ? 'Copied' : state === 'failed' ? 'Couldn’t copy' : label}
                onClick={onClick}
                press={press}
                flare={flare}
                aria-describedby={describedBy}
                className={className}
            />
            <Announce state={state} />
        </>
    )
}
