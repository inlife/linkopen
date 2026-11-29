// Server component: wordmark, four plain links, and a Menu on phones.
// <details> keeps the phone menu working without JavaScript.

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

export default function Header({ current }) {
    return (
        <header className="frame flex items-center justify-between gap-6 py-5 sm:py-6">
            <a href="/" className="group flex items-center gap-2 -ml-1 p-1" aria-label="LinkOpen, home">
                <Logo className="transition-transform duration-300 group-hover:rotate-90" />
                <span className="display text-[1.75rem] leading-none">LinkOpen</span>
            </a>

            <nav aria-label="Main" className="hidden sm:flex items-center gap-1">
                {LINKS.map(l => (
                    <a
                        key={l.href}
                        href={l.href}
                        aria-current={current === l.href ? 'page' : undefined}
                        className="px-3 py-2 font-semibold underline-offset-[0.3em] decoration-2 hover:underline hover:text-accent aria-[current=page]:underline transition-colors"
                    >
                        {l.label}
                    </a>
                ))}
            </nav>

            <details className="sm:hidden relative group/menu">
                <summary className="btn btn-secondary btn-sm list-none [&::-webkit-details-marker]:hidden">
                    <span className="group-open/menu:hidden">Menu</span>
                    <span className="hidden group-open/menu:inline">Close</span>
                </summary>
                <nav aria-label="Main" className="ground-night absolute right-0 top-full mt-2 z-30 w-56 py-2 flex flex-col">
                    {LINKS.map(l => (
                        <a
                            key={l.href}
                            href={l.href}
                            aria-current={current === l.href ? 'page' : undefined}
                            className="px-5 py-3 font-semibold hover:text-accent aria-[current=page]:underline decoration-2 underline-offset-[0.3em]"
                        >
                            {l.label}
                        </a>
                    ))}
                    <a href="/contact" className="px-5 py-3 font-semibold hover:text-accent">Contact</a>
                </nav>
            </details>
        </header>
    )
}
