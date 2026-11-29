import PageShell from 'components/page-shell'
import { PastedDoc } from 'components/home-fragments'

export const metadata = {
    title: 'About',
    description: 'How LinkOpen turns slack://, obsidian:// and zoommtg:// links into https links that stay clickable, what it stores (nothing) and what the site tracks.',
    alternates: {
        canonical: '/about',
    },
    openGraph: {
        title: 'About LinkOpen',
        description: 'How LinkOpen turns custom scheme links into https links that stay clickable.',
        url: 'https://linkopen.app/about',
    },
}

const SECTIONS = [
    {
        id: 'why',
        title: 'Why it exists',
        body: (
            <>
                <p>Custom scheme URLs break in almost every cross-app context. LinkOpen exists because these workflows are common and painful:</p>
                <ul>
                    <li>Documentation teams embedding <code>slack://</code> channel links inside Notion wikis or Confluence pages, only to find they render as plain text.</li>
                    <li>Obsidian users sharing <code>obsidian://</code> vault links in team chats where the protocol is stripped or blocked by IT policy.</li>
                    <li>Zoom meeting links using <code>zoommtg://</code> pasted into project management tools like Linear, Jira or Asana that refuse to parse non-HTTP schemes.</li>
                    <li>Any cross-app workflow where a deep link needs to survive being pasted into a medium that only understands HTTPS.</li>
                </ul>
            </>
        ),
    },
    {
        id: 'how',
        title: 'How it works',
        body: (
            <>
                <ol>
                    <li>Paste your custom scheme URL.</li>
                    <li>Choose whether the app opens right away or after an Open link button.</li>
                    <li>Copy the https link.</li>
                </ol>
                <p>Under the hood, LinkOpen uses LZ-based compression with dictionary substitution to encode your original URL directly into the https link path. There is no database, no server storage and no lookup table. The entire payload lives in the URL itself, and the page you land on decodes it and passes it to the app. This means links never expire and don’t depend on a database staying online.</p>
            </>
        ),
    },
    {
        id: 'uses',
        title: 'What people use it for',
        body: (
            <ul>
                <li><span className="ui">Internal documentation:</span> deep links in Notion, Confluence or Google Docs that don’t break.</li>
                <li><span className="ui">Knowledge management:</span> Obsidian vault links and Roam Research graph links shared with teammates who use different tools.</li>
                <li><span className="ui">Team communication:</span> Slack deep links and Zoom meeting links that survive being pasted into any chat or email client.</li>
                <li><span className="ui">Developer workflows:</span> custom protocol handlers, IDE deep links and local dev-server URLs wrapped in a shareable https link.</li>
            </ul>
        ),
    },
    {
        id: 'privacy',
        title: 'Privacy',
        body: (
            <>
                <p>LinkOpen doesn’t store links. There is no database, no server-side storage and no user accounts: your URL is compressed into the link itself, and the page you land on decodes it.</p>
                <p>The site does use analytics, but never on the link itself. Shared-link pages don’t load Google Analytics, and Vercel Analytics records them with the link replaced by the app it opens, for example /s/obsidian. The rest of the site uses both; Google Analytics sets cookies to count visits. The code is open source, so you can check all of this yourself.</p>
            </>
        ),
    },
    {
        id: 'name',
        title: 'The name',
        body: <p>LinkOpen used to be called Shortlink, at shortlink.studio. Links made there still work: shortlink.studio forwards every one of them here. Before that it was SPX, short for scheme proxy.</p>,
    },
    {
        id: 'source',
        title: 'Source and stack',
        body: <p>Next.js 15, React 19 and Tailwind CSS, hosted on Vercel. The code is on GitHub at <a href="https://github.com/inlife/linkopen" target="_blank" rel="noopener">github.com/inlife/linkopen</a>, under the MIT licence.</p>,
    },
]

export default function AboutPage() {
    return (
        <PageShell
            current="/about"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'About' }]}
            title="About LinkOpen"
            intro="Apps like Slack, Obsidian and Zoom have their own links, and most wikis, emails and chats turn them into plain text. LinkOpen makes them normal https links that those tools keep."
            aside={<PastedDoc />}
        >
            <section aria-label="About LinkOpen" className="ground-paper py-20 sm:py-32">
                <div className="frame grid gap-16 sm:gap-24">
                    {SECTIONS.map(sec => (
                        <section key={sec.id} id={sec.id} aria-labelledby={`${sec.id}-title`} className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-5 scroll-mt-4">
                            <h2 id={`${sec.id}-title`} className="md:col-span-5 text-lead font-semibold">{sec.title}</h2>
                            <div className="prose md:col-span-7 min-w-0" data-rise>{sec.body}</div>
                        </section>
                    ))}
                </div>
            </section>
        </PageShell>
    )
}
