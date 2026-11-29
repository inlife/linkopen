import ToolShell from 'components/tools/tool-shell'
import Faq from 'components/tools/faq'
import CheckerClient from 'components/tools/checker-client'
import DocSection from 'components/doc-section'
import { PLATFORMS, check } from 'utils/data/platform-rules'

export const metadata = {
    title: 'URL Compatibility Checker',
    description: 'Paste a slack://, obsidian:// or zoommtg:// link and see whether Notion, Slack, Gmail, GitHub, Linear and Confluence will keep it clickable.',
    alternates: { canonical: '/tools/url-compatibility-checker' },
    openGraph: {
        title: 'URL Compatibility Checker | LinkOpen',
        description: 'See which apps keep a custom-scheme link clickable and which turn it into plain text.',
        url: 'https://linkopen.app/tools/url-compatibility-checker',
        images: ['/preview.png?v=2'],
    },
}

const FAQ_ITEMS = [
    {
        q: 'Why is my Slack link broken in Notion?',
        a: 'Notion only keeps links that start with http, https, mailto or tel. A slack:// link loses its link and stays as text. The easiest fix is Slack’s own "Copy link" option, which gives you an https://…slack.com/archives/… address that works in Notion and still opens the Slack app. If you need the slack:// form, wrap it with LinkOpen first.',
    },
    {
        q: 'Can I put a Zoom link in a Notion page?',
        a: 'Yes, if you use the https://zoom.us/j/… link from the invite. That one is a normal web link, and Zoom opens the app from it. The zoommtg:// form skips the browser step, but Notion strips it.',
    },
    {
        q: 'My obsidian:// link works inside Obsidian. Why not anywhere else?',
        a: 'Obsidian knows its own scheme, but Slack, Notion, Gmail and most other tools don’t make obsidian:// clickable. Wrapping it in an https link fixes that, and the person clicking still needs Obsidian and the same vault on their machine.',
    },
]

const MATRIX_SCHEMES = [
    ['slack', 'slack://'],
    ['obsidian', 'obsidian://'],
    ['zoommtg', 'zoommtg://'],
    ['notion', 'notion://'],
    ['figma', 'figma://'],
    ['vscode', 'vscode://'],
    ['msteams', 'msteams://'],
    ['mailto', 'mailto:'],
]

// Drawn marks, so the matrix reads the same in every font, with a word for screen readers
const MARKS = {
    works: { label: 'stays clickable', cls: 'text-ground', path: 'm5 12.5 4.5 4.5L19 7.5' },
    partial: { label: 'depends', cls: 'text-paper-soft', path: 'M5 12h14' },
    broken: { label: 'plain text', cls: 'text-night', path: 'M6 6l12 12M18 6 6 18' },
    unknown: { label: 'unknown', cls: 'text-paper-soft', path: 'M12 17h.01M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6' },
}

function Mark({ status, labelled = true }) {
    const m = MARKS[status]
    return (
        <>
            <svg className={`inline-block w-6 h-6 ${m.cls}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" aria-hidden="true">
                <path d={m.path} />
            </svg>
            {labelled && <span className="sr-only">{m.label}</span>}
        </>
    )
}

export default function UrlCompatibilityCheckerPage() {
    const matrix = MATRIX_SCHEMES.map(([scheme, display]) => ({
        scheme,
        display,
        cells: PLATFORMS.map(p => check(scheme, p)),
    }))

    const webAppLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'URL Compatibility Checker',
        url: 'https://linkopen.app/tools/url-compatibility-checker',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: metadata.description,
    }

    return (
        <ToolShell
            slug="url-compatibility-checker"
            title="URL Compatibility Checker"
            intro="Paste a link to see which apps will keep it clickable and which will turn it into plain text."
            tool={<CheckerClient />}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
            />

            <DocSection id="why" title="Why these links break">
                <p>
                    A link like <code>slack://channel?team=T0001&amp;id=C0001</code> is fine as far as your computer is concerned. Click it and the OS opens Slack. The trouble is the step before the click. Notion, Gmail, GitHub and most wikis check every link you paste against a short list of allowed schemes, usually just <code>http</code>, <code>https</code> and <code>mailto</code>. Anything else keeps its text and loses the link.
                </p>
                <p>
                    They do this on purpose. An unknown scheme could launch any app on the reader’s machine, so blocking them is the safe default.
                </p>
            </DocSection>

            <DocSection id="fixes" title="Ways around it" ground="main">
                <ol>
                    <li>
                        <span className="ui">Check whether the app has an https version.</span> Several do: <code>zoom.us/j/…</code> for Zoom, <code>teams.microsoft.com/l/…</code> for Teams, <code>wa.me/…</code> for WhatsApp, and Slack’s “Copy link”. Use those when you can.
                    </li>
                    <li>
                        <span className="ui">In Obsidian or other Markdown tools,</span> write it as <code>[label](scheme://…)</code> rather than pasting the bare URL. Some renderers will then keep it.
                    </li>
                    <li>
                        <span className="ui">Otherwise, wrap it.</span> <a href="/">LinkOpen</a> turns the custom-scheme URL into an https link. The original is encoded in the link itself, and opening it sends the browser on to the app.
                    </li>
                </ol>
            </DocSection>

            <section aria-labelledby="matrix-title" className="ground-paper py-20 sm:py-32">
                <div className="frame">
                    <h2 id="matrix-title" className="display text-head">Which apps keep which links</h2>
                    <p className="mt-8 max-w-[62ch]" data-rise>
                        <span className="inline-flex align-middle"><Mark status="works" labelled={false} /></span> stays clickable, <span className="inline-flex align-middle"><Mark status="partial" labelled={false} /></span> depends on how it’s written, <span className="inline-flex align-middle"><Mark status="broken" labelled={false} /></span> ends up as plain text. Apps change their link handling from time to time, so treat this as a starting point. If something here is wrong, <a href="/contact" className="link">let us know</a>.
                    </p>
                    <div className="relative mt-10 overflow-x-auto" data-rise>
                        {/* On a phone the platform names stand on end so all eight columns fit */}
                        <table className="data-table [&_td]:px-1 md:[&_td]:px-4">
                            <thead>
                                <tr>
                                    <th scope="col">Scheme</th>
                                    {PLATFORMS.map(p => (
                                        <th key={p.id} scope="col" className="text-center px-1 md:px-4">
                                            <span className="inline-block [writing-mode:vertical-rl] rotate-180 md:[writing-mode:horizontal-tb] md:rotate-0 whitespace-nowrap">{p.name}</span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {matrix.map(row => (
                                    <tr key={row.scheme}>
                                        <th scope="row" className="whitespace-nowrap px-2 md:px-4"><code>{row.display}</code></th>
                                        {row.cells.map(c => (
                                            <td key={c.platform.id} className="text-center align-middle">
                                                <Mark status={c.status} />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <dl className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                        {PLATFORMS.map(p => (
                            <div key={p.id} data-rise>
                                <dt className="font-semibold">{p.name}</dt>
                                <dd className="mt-1 max-w-[52ch] text-paper-soft">{p.notes}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <Faq items={FAQ_ITEMS} />
        </ToolShell>
    )
}
