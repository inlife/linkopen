'use client'

import Led from 'components/hifi/led'

// Latching keys of a tape deck in a dark frame, with a printed label before them.
// The key whose `value` equals `value` stays down and lights its LED.
// keys: [{ value, label, legend }] — `legend` is the small orange line.
//
// All the keys in one row on a desktop; below that at most three to a row, the rows
// as even as they can be (six keys go 3 + 3, four go 2 + 2); two to a row on a phone.
const perRow = (n, most) => Math.ceil(n / Math.ceil(n / most))

export default function TransportKeys({ label, keys, value, onPress }) {
    return (
        <div className="transport">
            <span className="print">{label}</span>
            <div className="keys" role="group" aria-label={label} style={{ '--keys': keys.length, '--keys-md': perRow(keys.length, 3) }}>
                {keys.map(k => (
                    <button key={k.value} className="tkey" type="button" aria-pressed={k.value === value} onClick={() => onPress(k.value)}>
                        <b>{k.label}</b>
                        {k.legend && <code>{k.legend}</code>}
                        <Led />
                    </button>
                ))}
            </div>
        </div>
    )
}
