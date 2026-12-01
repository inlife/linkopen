import Lcd from 'components/hifi/lcd'

// Server component: a page of plain text on the wall, read like an owner's manual.
// One row per section: the heading on the left, staying in view while its text
// runs on the right. Used by About, Privacy and Terms.

export default function TextSections({ label, sections }) {
    return (
        <section aria-label={label} className="hifi rack grid gap-[clamp(72px,11vh,128px)] pt-[clamp(32px,5vh,64px)] pb-[clamp(96px,15vh,170px)]">
            {sections.map(sec => (
                <section key={sec.id} id={sec.id} aria-labelledby={`${sec.id}-title`} className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6 scroll-mt-6">
                    <h2 id={`${sec.id}-title`} className="heading lg:col-span-5 lg:sticky lg:top-16 self-start" data-rise>{sec.title}</h2>
                    <div className="prose lg:col-start-6 lg:col-span-7 min-w-0" data-rise style={{ '--i': 1 }}>{sec.body}</div>
                </section>
            ))}
        </section>
    )
}

// The short facts beside a text page's title, read off a display
export function Facts({ items }) {
    return (
        <Lcd as="dl" className="grid gap-4">
            {items.map(([term, value]) => (
                <div key={term}>
                    <dt className="print">{term}</dt>
                    <dd className="mt-1 text-[16px] leading-snug">{value}</dd>
                </div>
            ))}
        </Lcd>
    )
}
