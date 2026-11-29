// Server component: questions large on the left, answers beside them, all open.
// Nothing collapses, so the answer is always one glance away.

export default function Faq({ items, heading = 'Questions' }) {
    if (!items || items.length === 0) return null

    return (
        <section aria-labelledby="faq-title" className="ground-paper py-20 sm:py-32">
            <div className="frame">
                <h2 id="faq-title" className="text-lead font-semibold text-paper-soft">{heading}</h2>
                <dl className="mt-10 sm:mt-14 grid gap-14 sm:gap-20">
                    {items.map(item => (
                        <div key={item.q} className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-3" data-rise>
                            <dt className="md:col-span-6 text-lead font-semibold max-w-[26ch]">{item.q}</dt>
                            <dd className="md:col-span-5 md:col-start-8 max-w-[44ch] whitespace-pre-line [overflow-wrap:anywhere]">{item.a}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
