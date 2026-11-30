import { notFound } from 'next/navigation'
import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import { CardGrid, IntegrationFacts, SectionAside, SectionBody } from 'components/integrations'
import { INTEGRATIONS, integrationBySlug } from 'utils/data/integrations'

// One page per entry in utils/data/integrations.js, built at deploy time.

export const dynamicParams = false

export function generateStaticParams() {
    return INTEGRATIONS.map(i => ({ slug: i.slug }))
}

export async function generateMetadata({ params }) {
    const integration = integrationBySlug((await params).slug)
    if (!integration) return {}
    const { slug, name, summary } = integration
    return {
        title: `${name} integration`,
        description: summary,
        alternates: { canonical: `/integrations/${slug}` },
        openGraph: {
            title: `${name} integration | LinkOpen`,
            description: summary,
            url: `https://linkopen.app/integrations/${slug}`,
            images: ['/preview.png?v=2'],
        },
    }
}

// The same group first, then the rest, in the hub's order
function others(integration) {
    const rest = INTEGRATIONS.filter(i => i.slug !== integration.slug)
    return [
        ...rest.filter(i => i.group === integration.group),
        ...rest.filter(i => i.group !== integration.group),
    ].slice(0, 4)
}

export default async function IntegrationPage({ params }) {
    const integration = integrationBySlug((await params).slug)
    if (!integration) notFound()

    const { name, summary, sections } = integration
    // Paper first, so the body stands apart from the green title band; the closing list takes the other ground
    const groundOf = i => (i % 2 === 0 ? 'paper' : 'main')
    const closing = groundOf(sections.length)

    return (
        <PageShell
            current="/integrations"
            crumbs={[{ href: '/', label: 'Home' }, { href: '/integrations', label: 'Integrations' }, { label: name }]}
            title={name}
            intro={summary}
            aside={<IntegrationFacts integration={integration} />}
        >
            {sections.map((section, i) => (
                <DocSection
                    key={section.title}
                    id={section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                    title={section.title}
                    ground={groundOf(i)}
                    aside={section.aside && <SectionAside items={section.aside} />}
                >
                    <SectionBody blocks={section.body} />
                </DocSection>
            ))}

            <section aria-labelledby="more-title" className={`ground-${closing} py-20 sm:py-32`}>
                <div className="frame">
                    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                        <h2 id="more-title" className="display text-head">More integrations</h2>
                        <a href="/integrations" className="link font-semibold">All integrations</a>
                    </div>
                    <div className="mt-10 sm:mt-14">
                        <CardGrid integrations={others(integration)} ground={closing} wide />
                    </div>
                </div>
            </section>
        </PageShell>
    )
}
