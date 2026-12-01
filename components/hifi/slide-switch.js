'use client'

import cx from 'components/hifi/cx'

// A slide switch: a ribbed slider in a slot, with printed labels at either end.
// `checked` slides it right. The printed labels are decoration: `label` names it.
export default function SlideSwitch({ checked, onChange, label, left, right, disabled = false, className, ...props }) {
    return (
        <button
            className={cx('toggle', className)}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            {...props}
        >
            {left && <span className="print" aria-hidden="true">{left}</span>}
            <span className="bat"><i /></span>
            {right && <span className="print" aria-hidden="true">{right}</span>}
        </button>
    )
}
