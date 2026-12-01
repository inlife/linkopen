// Server component: one section of an inner page, on the wall. With an aside,
// the heading runs the full width, the text sits on the left and its proof (a
// snippet, a table, an example) on the right. Without one, it reads like the
// manual: the heading on the left, the text in the column the questions use.

export default function DocSection({ id, title, aside, children }) {
    const headingId = id ? `${id}-title` : undefined
    return (
        <section id={id} aria-labelledby={headingId} className="hifi room scroll-mt-4">
            <div className="rack">
                {aside ? (
                    <>
                        <h2 id={headingId} className="heading max-w-[24ch]" data-rise>{title}</h2>
                        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-start">
                            <div className="prose lg:col-span-6 min-w-0" data-rise>{children}</div>
                            <div className="lg:col-span-6 min-w-0 grid gap-4" data-rise style={{ '--i': 1 }}>{aside}</div>
                        </div>
                    </>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
                        <h2 id={headingId} className="heading lg:col-span-5" data-rise>{title}</h2>
                        <div className="prose lg:col-start-6 lg:col-span-7 min-w-0" data-rise>{children}</div>
                    </div>
                )}
            </div>
        </section>
    )
}
