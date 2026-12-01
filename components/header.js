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

export function Logo({ className = '' }) {
    return (
        <svg className={className} width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M8 11.5C8 10.6716 8.67157 10 9.5 10H13.5C14.3284 10 15 10.6716 15 11.5V12.5C15 13.3284 14.3284 14 13.5 14H9.5C8.67157 14 8 13.3284 8 12.5V11.5Z" fill="currentColor"/>
            <path d="M17 19.5C17 18.6716 17.6716 18 18.5 18H22.5C23.3284 18 24 18.6716 24 19.5V20.5C24 21.3284 23.3284 22 22.5 22H18.5C17.6716 22 17 21.3284 17 20.5V19.5Z" fill="currentColor"/>
            <path d="M14.5 12H17.5C17.7761 12 18 12.2239 18 12.5V19.5C18 19.7761 17.7761 20 17.5 20H14.5C14.2239 20 14 19.7761 14 19.5V12.5C14 12.2239 14.2239 12 14.5 12Z" fill="currentColor"/>
        </svg>
    )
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
