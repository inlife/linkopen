// Server component: the owner's manual, as on the home page. The heading on the
// left, every question and answer open on the right, so the answer is always one
// glance away.

export default function Faq({ items, heading = 'Questions' }) {
    if (!items || items.length === 0) return null

    return (
        <section aria-labelledby="faq-title" className="hifi room">
            <div className="rack manual">
                <h2 id="faq-title" className="heading" data-rise>{heading}</h2>
                <dl>
                    {items.map(item => (
                        <div key={item.q} data-rise>
                            <dt>{item.q}</dt>
                            <dd className="whitespace-pre-line">{item.a}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
