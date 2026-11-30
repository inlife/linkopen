import PageShell from 'components/page-shell'
import ToolRows from 'components/tool-rows'
import LottieLoop from 'components/lottie-loop'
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
        images: ['/preview.png?v=2'],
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
            <section aria-labelledby="tools-list-title" className="ground-main pb-28 sm:pb-44">
                <div className="frame">
                    <h2 id="tools-list-title" className="sr-only">What each tool does</h2>
                    <ToolRows aside={<LottieLoop name="toolkit" ratio="4 / 5" className="w-full max-w-[13rem] md:max-w-[24rem]" />} />
                </div>
            </section>
        </PageShell>
    )
}
