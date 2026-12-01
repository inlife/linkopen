import ToolShell from 'components/tools/tool-shell'
import Faq from 'components/tools/faq'
import BadgeClient from 'components/tools/badge-client'
import DocSection from 'components/doc-section'
import Snippet from 'components/tools/snippet'
import TableSection from 'components/tools/table-section'
import { BADGES, badgeAlt, badgeById, badgeImageUrl, buildBadgeLink, badgeMarkdown } from 'utils/readme-badge'

export const metadata = {
    title: 'README Badge Maker',
    description: 'Make an Open in VS Code, Obsidian or Slack badge for a GitHub README. The badge links through https, so GitHub keeps the link to the app.',
    alternates: { canonical: '/tools/readme-badge' },
    openGraph: {
        title: 'README Badge Maker | LinkOpen',
        description: 'Open in VS Code, Obsidian or Slack badges for GitHub READMEs, linked through https.',
        url: 'https://linkopen.app/tools/readme-badge',
        images: ['/brand/preview-1200x630.png'],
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

            <TableSection
                titleId="badges-title"
                title="Badges"
                intro="Each one is a static SVG, 20px tall, in the flat style shields.io uses, so it lines up with other README badges. Text only, no logos."
            >
                {/* On phones a row stacks instead of scrolling sideways: the badge and what it's
                    picked for, the URL under them. The rows keep their roles, which some browsers
                    drop from a table row laid out as a grid. */}
                <div className="relative mt-10 overflow-x-auto" data-rise>
                    <table className="data-table">
                        <thead className="max-sm:sr-only">
                            <tr>
                                <th scope="col">Badge</th>
                                <th scope="col">Image URL</th>
                                <th scope="col">Picked for</th>
                            </tr>
                        </thead>
                        <tbody>
                            {BADGES.map(b => (
                                <tr key={b.id} role="row" className="max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)]">
                                    <td role="cell" className="align-middle">
                                        <img src={`/badge/${b.id}.svg`} alt={badgeAlt(b)} height="20" className="block h-5 w-auto max-w-none" />
                                    </td>
                                    <td role="cell" className="md:min-w-[16rem] max-sm:col-span-full max-sm:row-start-2 max-sm:border-t-0 max-sm:pt-0"><code className="break-all">{badgeImageUrl(b)}</code></td>
                                    <td role="cell" className="md:min-w-[10rem] max-sm:col-start-2 max-sm:row-start-1">
                                        {b.schemes.length > 0 ? b.schemes.map(s => `${s}:`).join(', ') : 'any other scheme'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </TableSection>

            <Faq items={FAQ_ITEMS} />
        </ToolShell>
    )
}
