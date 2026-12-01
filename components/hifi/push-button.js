import cx from 'components/hifi/cx'

// A push button: a round cap in a recessed well, its label printed beside it.
// For "go to" actions: a link with `href`, a button without.
export default function PushButton({ href, className, children, ...props }) {
    const Tag = href ? 'a' : 'button'
    return (
        <Tag className={cx('push', className)} {...(href ? { href } : { type: 'button' })} {...props}>
            <span className="well" aria-hidden="true">
                <i>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                </i>
            </span>
            <span>{children}</span>
        </Tag>
    )
}
