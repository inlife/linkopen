// Server component: a page of plain text on paper, one row per section, the
// heading on the left and the text on the right. Used by About, Privacy and Terms.

export default function TextSections({ label, sections }) {
    return (
        <section aria-label={label} className="ground-paper py-20 sm:py-32">
            <div className="frame grid gap-16 sm:gap-24">
                {sections.map(sec => (
                    <section key={sec.id} id={sec.id} aria-labelledby={`${sec.id}-title`} className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-5 scroll-mt-4">
                        <h2 id={`${sec.id}-title`} className="md:col-span-5 text-lead font-semibold">{sec.title}</h2>
                        <div className="prose md:col-span-7 min-w-0" data-rise>{sec.body}</div>
                    </section>
                ))}
            </div>
        </section>
    )
}

// The short facts beside a text page's title
export function Facts({ items }) {
    return (
        <dl className="grid gap-5">
            {items.map(([term, value]) => (
                <div key={term}>
                    <dt className="text-soft text-small">{term}</dt>
                    <dd className="font-semibold">{value}</dd>
                </div>
            ))}
        </dl>
    )
}
