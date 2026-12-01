import cx from 'components/hifi/cx'

// Printed panel lettering: uppercase, small, spaced, as on the front of an amplifier.
// Keep it to a word or two.
export default function PrintLabel({ as: Tag = 'span', className, children, ...props }) {
    return <Tag className={cx('print', className)} {...props}>{children}</Tag>
}
