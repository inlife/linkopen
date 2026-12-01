import { notFound } from 'next/navigation'
import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import PushButton from 'components/hifi/push-button'
import { IntegrationFacts, IntegrationModules, SectionAside, SectionBody } from 'components/integrations'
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
            images: ['/brand/preview-1200x630.png'],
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

    return (
        <PageShell
            current="/integrations"
            crumbs={[{ href: '/', label: 'Home' }, { href: '/integrations', label: 'Integrations' }, { label: name }]}
            title={name}
            intro={summary}
            aside={<IntegrationFacts integration={integration} />}
        >
            {sections.map(section => (
                <DocSection
                    key={section.title}
                    id={section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                    title={section.title}
                    aside={section.aside && <SectionAside items={section.aside} />}
                >
                    <SectionBody blocks={section.body} />
                </DocSection>
            ))}

            <section aria-labelledby="more-title" className="hifi room">
                <div className="rack">
                    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                        <h2 id="more-title" className="heading" data-rise>More integrations</h2>
                        <PushButton href="/integrations" className="mt-0" data-rise style={{ '--i': 1 }}>All integrations</PushButton>
                    </div>
                    <IntegrationModules integrations={others(integration)} wide className="mt-[clamp(40px,6vh,64px)]" />
                </div>
            </section>
        </PageShell>
    )
}
