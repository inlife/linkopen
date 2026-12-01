// Server component: a reference table of a tool page, printed on the wall like a
// page of the manual: the heading, a sentence about it, then the table (children).

export default function TableSection({ titleId, title, intro, children }) {
    return (
        <section aria-labelledby={titleId} className="hifi room">
            <div className="rack">
                <h2 id={titleId} className="heading" data-rise>{title}</h2>
                <p className="mt-8 max-w-[62ch] text-graphite-2" data-rise>{intro}</p>
                {children}
            </div>
        </section>
    )
}
