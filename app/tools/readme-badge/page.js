import ToolShell from 'components/tools/tool-shell'
import Faq from 'components/tools/faq'
import BadgeClient from 'components/tools/badge-client'
import DocSection from 'components/doc-section'
import Snippet from 'components/tools/snippet'
import { BADGES, badgeAlt, badgeById, badgeImageUrl, buildBadgeLink, badgeMarkdown } from 'utils/readme-badge'

export const metadata = {
    title: 'README Badge Maker',
    description: 'Make an Open in VS Code, Obsidian or Slack badge for a GitHub README. The badge links through https, so GitHub keeps the link to the app.',
    alternates: { canonical: '/tools/readme-badge' },
    openGraph: {
        title: 'README Badge Maker | LinkOpen',
        description: 'Open in VS Code, Obsidian or Slack badges for GitHub READMEs, linked through https.',
        url: 'https://linkopen.app/tools/readme-badge',
        images: ['/preview.png?v=2'],
    },
}

const FAQ_ITEMS = [
    {
        q: 'What happens when someone clicks the badge?',
        a: 'Their browser opens a page on linkopen.app, which passes the original link to the app. Most browsers ask before they open an app. If the app isn’t installed, nothing opens, and the page shows the original link with a note that the app may be missing.',
    },
    {
        q: 'Can I change where a badge points after I publish it?',
        a: 'Not in place. The app link is stored inside the badge’s address, not in a database, so there’s nothing to edit. Make a new badge and replace the snippet in your README.',
    },
    {
        q: 'Can I use my own badge image?',
        a: 'Yes. The link makes the button work, not the image. Copy the “Link only” output and put any image in front of it: [![Open in my app](https://example.com/badge.svg)](https://linkopen.app/…)',
    },
]

const EXAMPLE_URL = 'vscode://vscode.git/clone?url=https%3A%2F%2Fgithub.com%2Finlife%2Fspx'


export default function ReadmeBadgePage() {
    const webAppLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'README Badge Maker',
        url: 'https://linkopen.app/tools/readme-badge',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: metadata.description,
    }

    const example = badgeMarkdown(buildBadgeLink(EXAMPLE_URL).link, badgeById('vscode'))

    return (
        <ToolShell
            slug="readme-badge"
            title="README Badge Maker"
            intro="Paste an app link, like vscode:// or obsidian://, and get an “Open in …” badge for your README that GitHub keeps clickable."
            tool={<BadgeClient />}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
            />

            <DocSection id="why" title="Why README buttons break">
                <p>
                    When GitHub renders Markdown, it keeps link targets that start with <code>http</code>, <code>https</code> or <code>mailto</code>. It removes targets with app schemes such as <code>vscode://</code>, <code>obsidian://</code> or <code>slack://</code>.
                </p>
                <p>
                    So a badge written as <code>[![Open in VS Code](badge.svg)](vscode://…)</code> still shows the image, but clicking it doesn’t open VS Code. Point the badge at an https link that opens the app link, and GitHub leaves it alone.
                </p>
                <p>
                    Need to write the app link first? The <a href="/tools/deep-link-builder">deep link builder</a> makes Slack, Obsidian, Zoom, Notion and Figma links, and the <a href="/tools/url-scheme-registry">URL scheme list</a> has formats for more apps.
                </p>
            </DocSection>

            <DocSection
                id="how"
                title="How it works"
                ground="main"
                aside={<Snippet label="Example: clone this repository in VS Code" value={example} />}
            >
                <ol>
                    <li>
                        Paste the app link. The badge is picked from its scheme: <code>vscode://</code> gets “Open in VS Code”, and a scheme without its own badge gets “Open in app”. You can pick a different one.
                    </li>
                    <li>Copy the Markdown or HTML into your README.</li>
                    <li>
                        The badge links to linkopen.app. The app link is compressed into that address, so nothing is stored on a server. Clicking it opens a short page that passes the link on to the app.
                    </li>
                </ol>
                <p>
                    Links to websites (http and https) open a page that asks people to confirm instead of redirecting straight away. GitHub keeps those links anyway, so you can use them in a README directly.
                </p>
            </DocSection>

            <section aria-labelledby="badges-title" className="ground-paper py-20 sm:py-32">
                <div className="frame">
                    <h2 id="badges-title" className="display text-head">Badges</h2>
                    <p className="mt-8 max-w-[62ch]" data-rise>
                        Each one is a static SVG, 20px tall, in the flat style shields.io uses, so it lines up with other README badges. Text only, no logos.
                    </p>
                    <div className="relative mt-10 overflow-x-auto" data-rise>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th scope="col">Badge</th>
                                    <th scope="col">Image URL</th>
                                    <th scope="col">Picked for</th>
                                </tr>
                            </thead>
                            <tbody>
                                {BADGES.map(b => (
                                    <tr key={b.id}>
                                        <td className="align-middle">
                                            <img src={`/badge/${b.id}.svg`} alt={badgeAlt(b)} height="20" className="block h-5 w-auto max-w-none" />
                                        </td>
                                        <td className="min-w-[16rem]"><code className="break-all">{badgeImageUrl(b)}</code></td>
                                        <td className="min-w-[10rem]">
                                            {b.schemes.length > 0 ? b.schemes.map(s => `${s}:`).join(', ') : 'any other scheme'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <Faq items={FAQ_ITEMS} />
        </ToolShell>
    )
}
