import Header from 'components/header'
import Footer from 'components/footer'

// Server component: the frame of every inner page. A green band with the header,
// a breadcrumb, the title and one sentence about the page; `aside` fills the
// right of that band (links to the page's parts, a piece of the product), and
// `band` puts the page's working tool on the same green ground under the title.

export default function PageShell({ current, crumbs, title, intro, aside, band, children }) {
    return (
        <main className="min-h-[100dvh] flex flex-col">
            <div className="ground-main">
                <Header current={current} />
                <div className="frame pt-4 sm:pt-10 pb-16 sm:pb-24">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-end">
                        <div className={aside ? 'lg:col-span-8' : 'lg:col-span-12'}>
                            {crumbs && (
                                <nav aria-label="Breadcrumb" className="enter">
                                    <ol className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-small">
                                        {crumbs.map((c, i) => (
                                            <li key={c.label} className="flex items-baseline gap-2">
                                                {c.href
                                                    ? <a href={c.href} className="link">{c.label}</a>
                                                    : <span aria-current="page" className="text-soft">{c.label}</span>}
                                                {i < crumbs.length - 1 && <span aria-hidden="true" className="text-soft">/</span>}
                                            </li>
                                        ))}
                                    </ol>
                                </nav>
                            )}
                            <h1 className="display text-head mt-5 enter" style={{ '--i': 1 }}>{title}</h1>
                            {intro && <p className="text-lead mt-6 max-w-[46ch] enter" style={{ '--i': 2 }}>{intro}</p>}
                        </div>
                        {aside && <div className="lg:col-span-4 enter" style={{ '--i': 3 }}>{aside}</div>}
                    </div>
                    {band && <div className="mt-10 sm:mt-14 enter" style={{ '--i': 3 }}>{band}</div>}
                </div>
            </div>
            {children}
            <Footer />
        </main>
    )
}
