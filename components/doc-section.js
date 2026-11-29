// Server component: one section of an inner page. The heading runs the full
// width; the text sits on the left and its proof (a snippet, a table, an
// example) on the right, so neither half of the screen is left empty. Without
// an aside, the heading takes the left and the text the right.

export default function DocSection({ id, title, aside, ground = 'paper', children }) {
    const headingId = id ? `${id}-title` : undefined
    return (
        <section id={id} aria-labelledby={headingId} className={`ground-${ground} scroll-mt-4 py-20 sm:py-32`}>
            <div className="frame">
                {aside ? (
                    <>
                        <h2 id={headingId} className="display text-head">{title}</h2>
                        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-start">
                            <div className="prose lg:col-span-6 min-w-0" data-rise>{children}</div>
                            <div className="lg:col-span-6 min-w-0 grid gap-4" data-rise style={{ '--i': 1 }}>{aside}</div>
                        </div>
                    </>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
                        <h2 id={headingId} className="display text-head lg:col-span-5">{title}</h2>
                        <div className="prose lg:col-span-7 min-w-0" data-rise>{children}</div>
                    </div>
                )}
            </div>
        </section>
    )
}
