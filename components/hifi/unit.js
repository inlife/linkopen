import cx from 'components/hifi/cx'

// A component of the stack: an ivory faceplate with a screw in each corner.
// `seed` turns the screws a little differently from one unit to the next; give
// units that sit together different seeds (their index will do).

const CORNERS = ['tl', 'tr', 'bl', 'br']

export default function Unit({ as: Tag = 'div', seed = 0, className, children, ...props }) {
    return (
        <Tag className={cx('unit', className)} {...props}>
            {children}
            {CORNERS.map((corner, k) => (
                <i key={corner} className={`screw ${corner}`} aria-hidden="true" style={{ '--r': `${(seed * 47 + k * 71) % 180}deg` }} />
            ))}
        </Tag>
    )
}
