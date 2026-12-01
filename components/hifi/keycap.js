import cx from 'components/hifi/cx'
import Led from 'components/hifi/led'

// A sculpted keycap: facet walls on every side, a soft dish, legends printed on.
// White by default; `orange` for the one thing a part of the page wants done most.
// `name` goes on the face (with an LED when `led`), `note` under it, and `legend`
// as the small orange legend, lit softly on hover and fully when `live`.
// A link with `href`, a button without.
export default function Keycap({ href, orange = false, name, note, legend, led = false, live = false, className, children, ...props }) {
    const Tag = href ? 'a' : 'button'
    return (
        <Tag className={cx('cap', orange && 'hot', live && 'live', className)} {...(href ? { href } : { type: 'button' })} {...props}>
            <span className="face">
                {name && <b>{name}{led && <Led />}</b>}
                {note && <em>{note}</em>}
                {legend && <code>{legend}</code>}
                {children}
            </span>
        </Tag>
    )
}
