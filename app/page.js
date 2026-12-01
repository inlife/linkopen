import Header from 'components/header'
import Footer from 'components/footer'
import ToolRows from 'components/tool-rows'
import Converter from 'components/home/converter'
import Monitor from 'components/home/monitor'
import Keycap from 'components/hifi/keycap'
import Tuner from 'components/hifi/tuner'
import { PastedDoc, ReadmeBadge } from 'components/home-fragments'

// `key` names the scheme: the converter presses that keycap down when it's the one typed
const APPS = [
    { app: 'Slack', key: 'slack', scheme: 'slack://', opens: 'Channels, DMs and files' },
    { app: 'Obsidian', key: 'obsidian', scheme: 'obsidian://', opens: 'Notes, headings and blocks' },
    { app: 'Zoom', key: 'zoommtg', scheme: 'zoommtg://', opens: 'Meetings, with the passcode' },
    { app: 'Notion', key: 'notion', scheme: 'notion://', opens: 'Pages in the desktop app' },
    { app: 'Figma', key: 'figma', scheme: 'figma://', opens: 'Files and single frames' },
    { app: 'VS Code', key: 'vscode', scheme: 'vscode://', opens: 'Repos to clone, files to open' },
    { app: 'Microsoft Teams', key: 'msteams', scheme: 'msteams://', opens: 'Chats, channels and calls' },
    { app: 'Things', key: 'things', scheme: 'things:///', opens: 'New to-dos and lists' },
    { app: 'Any other app', key: '*', scheme: 'its-name://', opens: 'Whatever its links open' },
]

const STAGES = [
    { grow: 1.3, time: 'A second', text: 'First, paste the app link into the box at the top of this page.' },
    { grow: 1, time: 'Instantly', text: 'Then LinkOpen packs it into an https link, right in your browser.' },
    { grow: 4, time: 'As long as you like', text: 'Next, share it: a Notion page, a README, an email, a chat. It never expires.' },
    { grow: 1.5, time: 'Under a second', text: 'Finally, someone clicks it, and the page hands the link to their app.' },
]

const FAQ = [
    {
        q: 'What is an app link?',
        a: 'A link that starts with an app’s own name instead of https://, like slack://, obsidian:// or zoommtg://. Apps register these schemes so a link can open a channel, a note or a meeting in the app itself.',
    },
    {
        q: 'Why do slack:// and obsidian:// links break in Notion?',
        a: 'Notion, like most web apps, only keeps links that start with http, https, mailto or tel. A pasted slack:// or obsidian:// link loses its link and stays as plain text. LinkOpen wraps it in an https address that Notion accepts, and opening that address hands the original link to the app.',
    },
    {
        q: 'What does the person who clicks it see?',
        a: 'With “Open the app right away”, a LinkOpen page that opens the app at once. With “Ask first”, the same page with an Open link button. Links to websites always get the second kind, with the address shown, so nobody is sent to a site without seeing where.',
    },
    {
        q: 'Does LinkOpen store my links?',
        a: 'No. The app link is packed into the LinkOpen link itself, and there is no database behind it, so links never expire. It is compressed, not encrypted: anyone who has the link can read what’s inside. Shared-link pages don’t load Google Analytics, and Vercel Analytics records them with the link replaced by the app it opens, for example /s/obsidian.',
    },
    {
        q: 'Is it free?',
        a: 'Yes. No limits, no account, no paid plan. The code is open source under the MIT licence, on GitHub.',
    },
    {
        q: 'How does the shortening work?',
        a: 'Common pieces such as obsidian://open?vault= are swapped for single characters from a small dictionary, then the result is compressed with LZ-string into URL-safe text. When that wouldn’t make the link shorter, LinkOpen uses the plain form instead, and the checkbox says so.',
    },
]

const ArrowUp = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
)
const ArrowRight = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

export default function HomePage() {
    return (
        <>
            <Header current="/" />
            <main className="hifi">
                {/* WebSite gives Google the site name; WebApplication describes the converter */}
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify([
                            {
                                '@context': 'https://schema.org',
                                '@type': 'WebSite',
                                name: 'LinkOpen',
                                alternateName: ['linkopen.app', 'Shortlink', 'shortlink.studio'],
                                url: 'https://linkopen.app/',
                            },
                            {
                                '@context': 'https://schema.org',
                                '@type': 'WebApplication',
                                name: 'LinkOpen',
                                url: 'https://linkopen.app/',
                                description: 'Turns custom scheme links (slack://, obsidian://, zoommtg://, notion://) into https links that stay clickable in Notion, GitHub, email and chat.',
                                applicationCategory: 'UtilitiesApplication',
                                operatingSystem: 'Any',
                                browserRequirements: 'Requires JavaScript',
                                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                                author: { '@type': 'Person', name: 'inlife', url: 'https://github.com/inlife' },
                                isAccessibleForFree: true,
                            },
                        ]),
                    }}
                />

                <Converter />

                {/* Why: a monitor with an A/B switch, showing a shared page before and after */}
                <section className="room why" aria-labelledby="why-title">
                    <div className="rack split">
                        <div className="words">
                            <h2 id="why-title" className="heading" data-rise>App links don’t survive a paste</h2>
                            <p data-rise style={{ '--i': 1 }}>
                                Notion, GitHub, Gmail, Slack and most wikis only keep links that start with https or mailto. An obsidian:// or slack:// link loses its link and sits there as text.
                            </p>
                            <p data-rise style={{ '--i': 2 }}>
                                A LinkOpen link is a normal https link, so it stays clickable. Opening it hands the original link to the app.
                            </p>
                            <a className="more" href="#converter" data-rise style={{ '--i': 3 }}>
                                Make one now
                                <ArrowUp />
                            </a>
                        </div>
                        <Monitor data-rise>
                            <PastedDoc />
                        </Monitor>
                    </div>
                </section>

                {/* Apps: a keyboard with one keycap per app, beside a README with badges */}
                <section className="room apps" aria-labelledby="apps-title">
                    <div className="rack">
                        <div className="head">
                            <h2 id="apps-title" className="heading" data-rise>Works with any app link</h2>
                            <a className="more" href="/tools/url-scheme-registry" data-rise style={{ '--i': 1 }}>
                                See the formats for each app
                                <ArrowRight />
                            </a>
                        </div>
                        <div className="split">
                            <ul className="board" data-rise>
                                {APPS.map(a => (
                                    <li key={a.app}>
                                        <Keycap
                                            href="/tools/url-scheme-registry"
                                            data-scheme={a.key}
                                            orange={a.key === '*'}
                                            name={a.app}
                                            note={a.opens}
                                            legend={a.scheme}
                                            led={a.key !== '*'}
                                        />
                                    </li>
                                ))}
                            </ul>
                            <ReadmeBadge data-rise style={{ '--i': 1 }} />
                        </div>
                    </div>
                </section>

                {/* How: a tuning dial whose needle travels the four stages as you read */}
                <section className="room how" aria-labelledby="how-title">
                    <div className="rack">
                        <h2 id="how-title" className="heading" data-rise>Paste, share, open</h2>
                        <Tuner stages={STAGES} label="How a LinkOpen link works" data-rise />
                    </div>
                </section>

                {/* More tools: modules for the same rack, each with its small screen */}
                <section className="room tools" aria-labelledby="tools-title">
                    <div className="rack">
                        <h2 id="tools-title" className="heading" data-rise>More tools for app links</h2>
                        <ToolRows />
                    </div>
                </section>

                {/* Questions: the owner's manual, every answer open */}
                <section className="room faq" aria-labelledby="faq-title">
                    <div className="rack manual">
                        <h2 id="faq-title" className="heading" data-rise>Questions</h2>
                        <dl>
                            {FAQ.map(item => (
                                <div key={item.q} data-rise>
                                    <dt>{item.q}</dt>
                                    <dd>{item.a}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    )
}
