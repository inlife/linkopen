import cx from 'components/hifi/cx'

// An LED: a lens in a bezel ring. Lit (`on`), it glows amber, or in `color`.
// `power` is the red power lamp, always lit.
export default function Led({ on = false, power = false, color, className }) {
    return (
        <i
            className={cx('led', on && 'on', power && 'power', className)}
            style={color ? { '--lit': color } : undefined}
            aria-hidden="true"
        />
    )
}
