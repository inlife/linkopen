import Header from 'components/header'
import Footer from 'components/footer'
import Unit from 'components/hifi/unit'

// Server component: the frame of every inner page, on the wall. The breadcrumb
// as printed labels, the title and one sentence about the page; `aside` sits
// beside them in a small unit (links to the page's parts, a piece of the
// product), and `band` puts the page's working tool in a large unit under them.

export default function PageShell({ current, crumbs, title, intro, aside, band, children }) {
    return (
        <>
            <Header current={current} />
            <main>
                <div className="hifi rack shell">
                    <div className="shell-head">
                        <div>
                            {crumbs && (
                                <nav aria-label="Breadcrumb" className="enter">
                                    <ol className="crumbs print">
                                        {crumbs.map((c, i) => (
                                            <li key={c.label} className="flex gap-2.5">
                                                {c.href
                                                    ? <a href={c.href}>{c.label}</a>
                                                    : <span aria-current="page">{c.label}</span>}
                                                {i < crumbs.length - 1 && <span aria-hidden="true">/</span>}
                                            </li>
                                        ))}
                                    </ol>
                                </nav>
                            )}
                            <h1 className="heading enter" style={{ '--i': 1 }}>{title}</h1>
                            {intro && <p className="lede enter" style={{ '--i': 2 }}>{intro}</p>}
                        </div>
                        {aside && <Unit seed={1} className="enter" style={{ '--i': 3 }}>{aside}</Unit>}
                    </div>
                    {band && <Unit seed={2} className="bench enter" style={{ '--i': 3 }}>{band}</Unit>}
                </div>
                {children}
            </main>
            <Footer />
        </>
    )
}
