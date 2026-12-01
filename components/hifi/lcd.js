import cx from 'components/hifi/cx'

// An LCD: a dark recessed screen in a dark bezel ring. Light text on it,
// amber (text-amber-lit, .out.live) for what the machine puts out.
export default function Lcd({ as: Tag = 'div', className, children, ...props }) {
    return <Tag className={cx('lcd', className)} {...props}>{children}</Tag>
}
