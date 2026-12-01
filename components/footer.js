import Led from 'components/hifi/led'
import CopyKey from 'components/hifi/copy-key'
import DotMatrix, { SIGN } from 'components/hifi/dot-matrix'

// Server component: the back panel. The full one closes a page: an invitation
// with the orange key, the site's links as jacks with LEDs, the small print,
// and the name on a dot-matrix sign. Pages people land on from a shared link
// use the compact one: the links and the small print.

const LINKS = [
    { href: '/tools', label: 'Tools' },
    { href: '/integrations', label: 'Integrations' },
    { href: '/obsidian-links', label: 'Obsidian guide' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
    { href: 'https://github.com/inlife/linkopen', label: 'Source on GitHub', external: true },
]

const SMALL_PRINT = [
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
    { href: '/brand', label: 'Brand kit' },
]

const external = { target: '_blank', rel: 'noopener' }

function Jacks({ links }) {
    return (
        <nav className="jacks" aria-label="Footer">
            <ul>
                {links.map(l => (
                    <li key={l.href}>
                        <a href={l.href} {...(l.external ? external : {})}>
                            <Led />
                            {l.label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

const Author = () => <a href="https://twitter.com/inlife360" {...external}>inlife</a>

export default function Footer({ compact = false, invite = 'Got an app link to share?' }) {
    if (compact) {
        return (
            <footer className="hifi back compact">
                <div className="rack">
                    <Jacks links={[...LINKS.slice(0, 5), ...SMALL_PRINT.slice(0, 2)]} />
                    <p className="fine">Free and open source. Made by <Author />.</p>
                </div>
            </footer>
        )
    }

    return (
        <footer className="hifi back">
            <div className="rack">
                <div className="panel">
                    <div className="invite">
                        <h2 className="heading" data-rise>{invite}</h2>
                        <CopyKey href="/#converter" ready glyph="arrow" label="Make a link" spec="LinkOpen" data-rise style={{ '--i': 1 }} />
                    </div>
                    <Jacks links={LINKS} />
                </div>
                <div className="fine">
                    <p>Free and open source under the MIT licence. No accounts, no database.</p>
                    <nav aria-label="Small print">
                        {SMALL_PRINT.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
                        <span>Made by <Author /></span>
                    </nav>
                </div>
                <div className="sign" aria-hidden="true">
                    <div className="glass">
                        <DotMatrix layouts={SIGN} lines={['LINKOPEN']} sweep={14} startInView />
                    </div>
                </div>
            </div>
        </footer>
    )
}
