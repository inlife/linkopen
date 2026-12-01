import Led from 'components/hifi/led'

// Server component: the wordmark, and the index set out like indicator labels,
// each with its LED, lit for the page you're on. On phones the index takes a
// row of its own, and Contact (in the footer elsewhere) joins the wordmark's row.

const LINKS = [
    { href: '/tools', label: 'Tools' },
    { href: '/integrations', label: 'Integrations' },
    { href: '/obsidian-links', label: 'Obsidian' },
    { href: '/about', label: 'About' },
]

// The mark: an arrow lit on a dot-matrix display. Below about 40 px it's the
// coarser 5×5 cut (public/favicon.svg), larger the full 7×7 one (public/icon.svg).
export function Logo({ className, large = false }) {
    return <img className={className} src={large ? '/icon.svg' : '/favicon.svg'} width="26" height="26" alt="" />
}

function Lamp({ href, label, current, className }) {
    const here = current === href
    return (
        <a href={href} className={className} aria-current={here ? 'page' : undefined}>
            <span className="print">{label}</span>
            <Led on={here} />
        </a>
    )
}

export default function Header({ current }) {
    return (
        <header className="hifi rack masthead">
            <a href="/" className="wordmark" aria-label="LinkOpen, home">
                <Logo />
                LinkOpen
            </a>
            <Lamp href="/contact" label="Contact" current={current} className="contact" />
            <nav className="index" aria-label="Main">
                {LINKS.map(l => <Lamp key={l.href} {...l} current={current} />)}
            </nav>
        </header>
    )
}
