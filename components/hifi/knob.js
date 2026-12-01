'use client'

import Led from 'components/hifi/led'

// A two-position knob on a printed scale: a knurled skirt that turns, an aluminium
// cap whose light stays put, an engraved pointer, an LED by each position. It is a
// switch: `checked` is the right-hand position. Click turns it; arrow keys set it.
// `children` go under the scale (a short note on what the position does).
export default function Knob({ checked, onChange, label, labels = ['Off', 'On'], disabled = false, children }) {
    const [left, right] = labels

    const onKeyDown = e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault()
            onChange(true)
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault()
            onChange(false)
        }
    }

    return (
        <div className="dial">
            <div className="scale ticks">
                <span className="print l" aria-hidden="true">{left}</span>
                <span className="print r" aria-hidden="true">{right}</span>
                <Led className="l" on={!checked} />
                <Led className="r" on={checked} />
                <button
                    className="knob"
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={label}
                    disabled={disabled}
                    onClick={() => onChange(!checked)}
                    onKeyDown={onKeyDown}
                >
                    <i style={{ '--a': checked ? '45deg' : '-45deg' }} />
                </button>
            </div>
            {children}
        </div>
    )
}
