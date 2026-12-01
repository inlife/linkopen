'use client'

import { useEffect, useRef } from 'react'
import cx from 'components/hifi/cx'

// The orange key, after a matte PBT keycap in a cut-out in the faceplate. Its
// legends (a glyph, hazard stripes, the label, a small spec line) shine through
// in warm white when it's `ready`, i.e. has something to do.
//
// `press` and `flare` are counters: each time one goes up, the key plays it once.
// Raise `press` when the action starts (Enter in a field presses the key too),
// and `flare` when it worked. A link with `href`, a button without.

const GLYPHS = {
    copy: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
            <rect x="9" y="9" width="11" height="11" rx="1.5" />
            <path d="M15 9V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15H9" />
        </svg>
    ),
    arrow: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    ),
}

export default function CopyKey({ label, spec, glyph = 'copy', ready = false, href, press = 0, flare = 0, className, ...props }) {
    const ref = useRef(null)

    // Pressed: the cap sinks for a moment
    useEffect(() => {
        if (!press) return
        const key = ref.current
        key.dataset.pressed = ''
        const t = setTimeout(() => delete key.dataset.pressed, 150)
        return () => {
            clearTimeout(t)
            delete key.dataset.pressed
        }
    }, [press])

    // The legends flare once, restarting if it acts again
    useEffect(() => {
        if (!flare) return
        const key = ref.current
        delete key.dataset.flash
        void key.offsetWidth
        key.dataset.flash = ''
        const t = setTimeout(() => delete key.dataset.flash, 1000)
        return () => clearTimeout(t)
    }, [flare])

    const Tag = href ? 'a' : 'button'
    return (
        <Tag
            ref={ref}
            className={cx('copy', ready && 'ready', className)}
            {...(href ? { href } : { type: 'button', 'aria-disabled': !ready })}
            {...props}
        >
            <span className="skirt">
                <span className="face">
                    <span className="marks" aria-hidden="true">
                        <i className="glyph">{GLYPHS[glyph]}</i>
                        <i className="hazard" />
                    </span>
                    <span className="legend">{label}</span>
                    {spec && <small aria-hidden="true">{spec}</small>}
                </span>
            </span>
        </Tag>
    )
}
