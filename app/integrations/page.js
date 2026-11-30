import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import LottieLoop from 'components/lottie-loop'
import { CardGrid } from 'components/integrations'
import { GROUPS, INTEGRATIONS, anchorRedirects } from 'utils/data/integrations'

export const metadata = {
    title: 'Integrations',
    description: 'Make LinkOpen links from the tools you already use: Apple Shortcuts, Raycast, Obsidian, the shell, and an HTTP API for everything else.',
    alternates: { canonical: '/integrations' },
    openGraph: {
        title: 'Integrations | LinkOpen',
        description: 'Make LinkOpen links from Apple Shortcuts, Raycast, Obsidian, the shell and an HTTP API.',
        url: 'https://linkopen.app/integrations',
        images: ['/preview.png?v=2'],
    },
}

// This page used to hold every integration, so older links point at its
// sections (/integrations#raycast). Send those to the section's own page. It
// runs before the page paints; without JavaScript the anchor still lands on
// the integration's card, which carries the old id.
const redirectScript = `(function(){var m=${JSON.stringify(anchorRedirects())};var id=location.hash.slice(1);if(Object.prototype.hasOwnProperty.call(m,id))location.replace('/integrations/'+m[id])})()`

export default function IntegrationsPage() {
    const groups = GROUPS
        .map(group => ({ ...group, items: INTEGRATIONS.filter(i => i.group === group.id) }))
        .filter(group => group.items.length)

    return (
        <PageShell
            current="/integrations"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Integrations' }]}
            title="Integrations"
            intro="Make LinkOpen links from the tools you already use, without opening the site. Each one has its own page with the setup and the code."
            aside={<LottieLoop name="apps" className="w-full max-w-[14rem] lg:max-w-[20rem] lg:ml-auto" />}
        >
            <script dangerouslySetInnerHTML={{ __html: redirectScript }} />

            <section aria-label="All integrations" className="ground-paper py-20 sm:py-32">
                <div className="frame grid gap-16 sm:gap-24">
                    {groups.map(group => (
                        <section key={group.id} aria-labelledby={`${group.id}-title`} className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6">
                            <h2 id={`${group.id}-title`} className="lg:col-span-4 display text-head" data-rise>{group.title}</h2>
                            <div className="lg:col-span-8 min-w-0">
                                <CardGrid integrations={group.items} ground="paper" anchors />
                            </div>
                        </section>
                    ))}
                </div>
            </section>

            <DocSection id="your-own" title="Make your own" ground="main">
                <p>
                    The shortcuts and scripts here run on one free <a href="/integrations/api">API</a>: send it an app link and it returns the https link, the same one the <a href="/">converter</a> makes.
                </p>
                <p>
                    The API is described in OpenAPI 3.1 at <a href="/openapi.json">/openapi.json</a>, and the app link formats from the <a href="/tools/url-scheme-registry">URL scheme list</a> are at <a href="/schemes.json">/schemes.json</a>. Listing an integration in a store? The icon, store tiles and listing text are in the <a href="/brand">brand kit</a>.
                </p>
            </DocSection>
        </PageShell>
    )
}
