import PageShell from 'components/page-shell'
import ToolRows from 'components/tool-rows'
import { ALL_TOOLS } from 'components/tools/tool-shell'

export const metadata = {
    title: 'Tools',
    description: 'Small tools for working with deep links: check where a link will break, build Slack or Obsidian links, format links for Markdown, and look up app URL schemes.',
    alternates: {
        canonical: '/tools',
    },
    openGraph: {
        title: 'Tools | LinkOpen',
        description: 'Small tools for working with deep links and custom URL schemes.',
        url: 'https://linkopen.app/tools',
        images: ['/brand/preview-1200x630.png'],
    },
}

export default function ToolsIndex() {
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'LinkOpen Tools',
        url: 'https://linkopen.app/tools',
        description: metadata.description,
        hasPart: ALL_TOOLS.map(t => ({
            '@type': 'WebApplication',
            name: t.name,
            url: `https://linkopen.app/tools/${t.slug}`,
            description: t.tagline,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        })),
    }

    return (
        <PageShell
            current="/tools"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Tools' }]}
            title="Tools for app links"
            intro="Small helpers for slack://, obsidian:// and other app links. Everything runs in your browser, and nothing you type is sent to a server."
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <section aria-labelledby="tools-list-title" className="hifi rack pb-[clamp(96px,15vh,170px)]">
                <h2 id="tools-list-title" className="sr-only">What each tool does</h2>
                <ToolRows />
            </section>
        </PageShell>
    )
}
