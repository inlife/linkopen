import Header from 'components/header'
import Footer from 'components/footer'
import HomeHero from 'components/home-hero'
import ToolRows from 'components/tool-rows'
import LottieLoop from 'components/lottie-loop'
import { PastedDoc, ReadmeBadge } from 'components/home-fragments'

const APPS = [
    { app: 'Slack', scheme: 'slack://', opens: 'Channels, DMs and files' },
    { app: 'Obsidian', scheme: 'obsidian://', opens: 'Notes, headings and blocks' },
    { app: 'Zoom', scheme: 'zoommtg://', opens: 'Meetings, with the passcode' },
    { app: 'Notion', scheme: 'notion://', opens: 'Pages in the desktop app' },
    { app: 'Figma', scheme: 'figma://', opens: 'Files and single frames' },
    { app: 'VS Code', scheme: 'vscode://', opens: 'Repos to clone, files to open' },
    { app: 'Microsoft Teams', scheme: 'msteams://', opens: 'Chats, channels and calls' },
    { app: 'Things', scheme: 'things:///', opens: 'New to-dos and lists' },
    { app: 'Any other app', scheme: 'its-name://', opens: 'Whatever its links open' },
]

const STAGES = [
    { grow: 1.3, time: 'A second', cls: 'bg-accent text-night', text: 'First, paste the app link into the box at the top of this page.' },
    { grow: 1, time: 'Instantly', cls: 'bg-ink text-night', text: 'Then LinkOpen packs it into an https link, right in your browser.' },
    { grow: 4, time: 'As long as you like', cls: 'bg-night text-ink', text: 'Next, share it: a Notion page, a README, an email, a chat. It never expires.' },
    { grow: 1.5, time: 'Under a second', cls: 'bg-deep text-ink', text: 'Finally, someone clicks it, and the page hands the link to their app.' },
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

const Arrow = () => (
    <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

export default function HomePage() {
    return (
        <main className="min-h-[100dvh] flex flex-col">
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

            <div className="ground-main">
                <Header current="/" />
                <HomeHero />
            </div>

            {/* Why: a pasted app link next to the same link through LinkOpen */}
            <section aria-labelledby="why-title" className="ground-paper pt-28 sm:pt-44 pb-16 sm:pb-24">
                <div className="frame grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-12 items-start">
                    <div className="lg:col-span-6">
                        <h2 id="why-title" className="display text-head">App links don’t survive a paste</h2>
                        <p className="mt-8 max-w-[44ch]" data-rise style={{ '--i': 1 }}>
                            Notion, GitHub, Gmail, Slack and most wikis only keep links that start with https or mailto. An obsidian:// or slack:// link loses its link and sits there as text.
                        </p>
                        <p className="mt-5 max-w-[44ch]" data-rise style={{ '--i': 2 }}>
                            A LinkOpen link is a normal https link, so it stays clickable. Opening it hands the original link to the app.
                        </p>
                        <div className="mt-10" data-rise style={{ '--i': 3 }}>
                            <a href="#converter" className="btn btn-ground">
                                Make one now
                                <Arrow />
                            </a>
                        </div>
                    </div>
                    {/* The doc is staged on a green field, so the white page reads as a page */}
                    <div className="lg:col-span-6 bg-ground p-5 sm:p-10">
                        <PastedDoc />
                    </div>
                </div>
            </section>

            {/* Which apps: a table of schemes beside many shapes answering one link, and a README badge */}
            <section aria-labelledby="apps-title" className="ground-paper pt-16 sm:pt-24 pb-28 sm:pb-36">
                <div className="frame">
                    <h2 id="apps-title" className="display text-head">Works with any app link</h2>
                    <div className="mt-16 sm:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-14">
                        <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col gap-10">
                            <LottieLoop name="apps" className="w-full max-w-[18rem] sm:max-w-[28rem]" />
                            <div className="bg-ground p-5 sm:p-8 max-w-[28rem]" data-rise>
                                <ReadmeBadge />
                            </div>
                        </div>
                        <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
                            <ul>
                                {APPS.map((a, i) => (
                                    <li key={a.app} className={i % 4 === 0 && i ? 'mt-10' : i ? 'mt-1' : ''} data-rise>
                                        <a
                                            href="/tools/url-scheme-registry"
                                            className="group grid grid-cols-[1fr_auto] sm:grid-cols-[10rem_1fr_auto] gap-x-4 gap-y-0.5 items-baseline py-2.5 -mx-3 px-3 hover:bg-paper-2 transition-colors"
                                        >
                                            <span className="font-semibold">{a.app}</span>
                                            <span className="order-3 col-span-2 sm:order-none sm:col-span-1 text-paper-soft">{a.opens}</span>
                                            <code className="order-2 sm:order-none text-ground text-right">{a.scheme}</code>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <a href="/tools/url-scheme-registry" className="link font-semibold inline-flex items-center gap-2 mt-10">
                                See the formats for each app
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* How: the four stages as one bar, each as wide as it takes */}
            <section aria-labelledby="how-title" className="ground-main py-28 sm:py-44">
                <div className="frame">
                    <h2 id="how-title" className="display text-head">Paste, share, open</h2>
                    <ol data-ui className="mt-16 flex flex-col md:flex-row gap-1.5" aria-label="How a LinkOpen link works">
                        {STAGES.map((s, i) => (
                            <li key={s.time} className="md:min-w-[12%] flex flex-col" style={{ flexGrow: s.grow, flexBasis: 0, '--i': i, '--g': s.grow }} data-rise>
                                {/* On phones the bar stands up: each block keeps its share as height */}
                                <div className={`shutter ${s.cls} h-[calc(var(--g)*3.5rem+2.5rem)] md:h-[22vh] md:min-h-44 p-5 text-lead font-semibold`}>
                                    {s.time}
                                </div>
                                <p className="mt-4 max-w-[24ch] pr-2">{s.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* More tools: one row each, with a piece of the tool beside it, and a link being
                assembled from parts that stays in view while the rows go by */}
            <section aria-labelledby="tools-title" className="ground-main pb-28 sm:pb-44">
                <div className="frame">
                    <h2 id="tools-title" className="display text-head max-w-[14ch] py-16 sm:py-28">More tools for app links</h2>
                    <ToolRows aside={<LottieLoop name="toolkit" ratio="4 / 5" className="w-full max-w-[13rem] md:max-w-[24rem]" />} />
                </div>
            </section>

            {/* Questions: every answer open, questions large on the left */}
            <section aria-labelledby="faq-title" className="ground-paper py-28 sm:py-44">
                <div className="frame">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10">
                        <h2 id="faq-title" className="md:col-span-6 display text-head">Questions</h2>
                    </div>
                    <dl className="mt-10 sm:mt-14 grid gap-14 sm:gap-20">
                        {FAQ.map(item => (
                            <div key={item.q} className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-3" data-rise>
                                <dt className="md:col-span-6 text-lead font-semibold max-w-[24ch]">{item.q}</dt>
                                <dd className="md:col-span-5 md:col-start-8 max-w-[42ch] [overflow-wrap:anywhere]">{item.a}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <Footer />
        </main>
    )
}
