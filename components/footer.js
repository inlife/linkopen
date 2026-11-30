// Server component. The full footer is the close of a page: an invitation, the
// site's links, and the name cut off by the bottom edge. Pages people land on
// from a shared link use the compact one.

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

const Arrow = () => (
    <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

export default function Footer({ compact = false, invite = 'Got an app link to share?' }) {
    if (compact) {
        return (
            <footer className="ground-night">
                <div className="frame py-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between text-small">
                    <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
                        {[...LINKS.slice(0, 5), ...SMALL_PRINT.slice(0, 2)].map(l => (
                            <a key={l.href} href={l.href} className="link">{l.label}</a>
                        ))}
                    </nav>
                    <p className="text-soft">Free and open source. Made by <a href="https://twitter.com/inlife360" className="link" target="_blank" rel="noopener">inlife</a>.</p>
                </div>
            </footer>
        )
    }

    return (
        <footer className="ground-night relative overflow-hidden">
            <div className="frame pt-24 sm:pt-32">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-12">
                    <div className="md:col-span-7">
                        <h2 className="display text-head">{invite}</h2>
                        <a href="/#converter" className="btn btn-primary mt-10 w-full sm:w-auto">
                            Make a link
                            <Arrow />
                        </a>
                    </div>
                    <nav aria-label="Footer" className="md:col-span-3 md:col-start-10">
                        <ul className="flex flex-wrap gap-x-6 gap-y-3 md:flex-col">
                            {LINKS.map(l => (
                                <li key={l.href}>
                                    <a
                                        href={l.href}
                                        className="link"
                                        {...(l.external ? { target: '_blank', rel: 'noopener' } : {})}
                                    >
                                        {l.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <div className="mt-24 sm:mt-32 flex flex-col sm:flex-row gap-x-8 gap-y-3 sm:justify-between text-small text-soft">
                    <p>Free and open source under the MIT licence. No accounts, no database.</p>
                    <nav aria-label="Small print" className="flex flex-wrap gap-x-5 gap-y-2">
                        {SMALL_PRINT.map(l => (
                            <a key={l.href} href={l.href} className="link">{l.label}</a>
                        ))}
                        <span>Made by <a href="https://twitter.com/inlife360" className="link" target="_blank" rel="noopener">inlife</a></span>
                    </nav>
                </div>
            </div>

            {/* The name fills the content box exactly from md up (cqi is the frame's inner width;
                3.72em is the word's measured width), and bleeds off the right edge on phones. */}
            <div className="frame [container-type:inline-size]">
                <div
                    aria-hidden="true"
                    className="display text-ground-lift whitespace-nowrap leading-[0.8] text-[calc(100cqi/2.8)] md:text-[calc(100cqi/3.72)] mt-4 translate-y-[28%] select-none"
                >
                    LinkOpen
                </div>
            </div>
        </footer>
    )
}
