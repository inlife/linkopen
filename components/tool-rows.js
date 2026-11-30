// Server component: one row per tool, with a working piece of the tool at the
// right margin, beside an aside in the left third. Used on the home page and on /tools.

import {
    CheckerFragment,
    BuilderFragment,
    MarkdownFragment,
    RegistryFragment,
    BadgeFragment,
    PluginFragment,
    ApiFragment,
} from 'components/home-fragments'
import { URL_SCHEMES } from 'utils/data/url-schemes'

export const TOOL_ROWS = [
    {
        title: 'Check where a link will break',
        text: 'Paste any link and see whether Notion, Slack, Gmail, GitHub, Linear and Confluence keep it clickable.',
        href: '/tools/url-compatibility-checker',
        action: 'Open the checker',
        Fragment: CheckerFragment,
        width: 'max-w-[22rem]',
    },
    {
        title: 'Build a link from a form',
        text: 'Fill in a vault and a note, a Slack channel or a Zoom meeting, and get the exact app link, plus its https version.',
        href: '/tools/deep-link-builder',
        action: 'Open the builder',
        Fragment: BuilderFragment,
        width: 'max-w-[19rem]',
    },
    {
        title: 'Copy it as Markdown or HTML',
        text: 'One link with a label, written out for Markdown, HTML, Slack’s API and reStructuredText.',
        href: '/tools/markdown-link-generator',
        action: 'Open the generator',
        Fragment: MarkdownFragment,
        width: 'max-w-[25rem]',
    },
    {
        title: 'Look up an app’s link format',
        text: `Deep link formats for Slack, Obsidian, Zoom, Things and ${URL_SCHEMES.length - 4} more apps, each with an example and the app’s own docs.`,
        href: '/tools/url-scheme-registry',
        action: 'Open the list',
        Fragment: RegistryFragment,
        width: 'max-w-[23rem]',
    },
    {
        title: 'Put an Open in VS Code badge in a README',
        text: 'Badges for VS Code, Cursor, Obsidian, Slack, Zoom and more, linked through LinkOpen so GitHub keeps them working.',
        href: '/tools/readme-badge',
        action: 'Make a badge',
        Fragment: BadgeFragment,
        width: 'max-w-[20rem]',
    },
    {
        title: 'Copy links straight from Obsidian',
        text: 'The LinkOpen plugin copies a link to the note, heading or block you’re in. Install it from Obsidian’s community plugins.',
        href: '/obsidian-links',
        action: 'Read the Obsidian guide',
        Fragment: PluginFragment,
        width: 'max-w-[24rem]',
    },
    {
        title: 'Make links from Shortcuts, Raycast or a script',
        text: 'A plain https API returns the same link the converter makes, as text or JSON.',
        href: '/integrations',
        action: 'See the integrations',
        Fragment: ApiFragment,
        width: 'max-w-[26rem]',
    },
]

const Arrow = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

// The aside (a picture: the toolkit loop on both pages) holds the left third
// of the frame and stays in view while the rows scroll past it.
export default function ToolRows({ rows = TOOL_ROWS, aside }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-10 gap-y-14">
            <div className="md:col-span-4">
                <div className="md:sticky md:top-10">{aside}</div>
            </div>
            <ul className="md:col-span-8 grid gap-24 sm:gap-28">
                {rows.map(row => <ToolRow key={row.href} {...row} />)}
            </ul>
        </div>
    )
}

function ToolRow({ title, text, href, action, Fragment, width }) {
    return (
        <li className="grid grid-cols-1 lg:grid-cols-8 gap-x-10 gap-y-8 items-start">
            <div className="lg:col-span-4">
                <h3 className="text-lead font-semibold" data-rise>
                    <a href={href} className="hover:text-accent transition-colors">{title}</a>
                </h3>
                <p className="mt-3 max-w-[34ch]" data-rise style={{ '--i': 1 }}>{text}</p>
                <div className="mt-5" data-rise style={{ '--i': 2 }}>
                    <a href={href} className="link font-semibold inline-flex items-center gap-2 [&>svg]:w-[1.1em] [&>svg]:h-[1.1em]">
                        {action}
                        <Arrow />
                    </a>
                </div>
            </div>
            <div className={`lg:col-span-4 lg:justify-self-end w-full ${width}`} data-rise style={{ '--i': 1 }}>
                <Fragment />
            </div>
        </li>
    )
}
