// Server component: the tools as modules for the same rack, each a unit with a
// working piece of the tool on its small screen, a title, a sentence and a push
// button. Used on the home page and on /tools.

import {
    CheckerFragment,
    BuilderFragment,
    MarkdownFragment,
    RegistryFragment,
    BadgeFragment,
    PluginFragment,
    ApiFragment,
} from 'components/home-fragments'
import Unit from 'components/hifi/unit'
import PushButton from 'components/hifi/push-button'
import cx from 'components/hifi/cx'
import { URL_SCHEMES } from 'utils/data/url-schemes'

export const TOOL_ROWS = [
    {
        title: 'Check where a link will break',
        text: 'Paste any link and see whether Notion, Slack, Gmail, GitHub, Linear and Confluence keep it clickable.',
        href: '/tools/url-compatibility-checker',
        action: 'Open the checker',
        Fragment: CheckerFragment,
    },
    {
        title: 'Build a link from a form',
        text: 'Fill in a vault and a note, a Slack channel or a Zoom meeting, and get the exact app link, plus its https version.',
        href: '/tools/deep-link-builder',
        action: 'Open the builder',
        Fragment: BuilderFragment,
    },
    {
        title: 'Copy it as Markdown or HTML',
        text: 'One link with a label, written out for Markdown, HTML, Slack’s API and reStructuredText.',
        href: '/tools/markdown-link-generator',
        action: 'Open the generator',
        Fragment: MarkdownFragment,
    },
    {
        title: 'Look up an app’s link format',
        text: `Deep link formats for Slack, Obsidian, Zoom, Things and ${URL_SCHEMES.length - 4} more apps, each with an example and the app’s own docs.`,
        href: '/tools/url-scheme-registry',
        action: 'Open the list',
        Fragment: RegistryFragment,
    },
    {
        title: 'Put an Open in VS Code badge in a README',
        text: 'Badges for VS Code, Grok Build, Obsidian, Slack, Zoom and more, linked through LinkOpen so GitHub keeps them working.',
        href: '/tools/readme-badge',
        action: 'Make a badge',
        Fragment: BadgeFragment,
    },
    {
        title: 'Copy links straight from Obsidian',
        text: 'The LinkOpen plugin copies a link to the note, heading or block you’re in. Install it from Obsidian’s community plugins.',
        href: '/obsidian-links',
        action: 'Read the Obsidian guide',
        Fragment: PluginFragment,
    },
    {
        title: 'Make links from Shortcuts, Raycast or a script',
        text: 'A plain https API returns the same link the converter makes, as text or JSON.',
        href: '/integrations',
        action: 'See the integrations',
        Fragment: ApiFragment,
        wide: true,
    },
]

// Two modules to a row; a `wide` one takes a row of its own, screen beside the words
export default function ToolRows({ rows = TOOL_ROWS }) {
    return (
        <ul className="catalogue">
            {rows.map((row, i) => <ToolModule key={row.href} {...row} seed={i + 3} column={i % 2} />)}
        </ul>
    )
}

function ToolModule({ title, text, href, action, Fragment, wide, seed, column }) {
    const words = (
        <>
            <h3 className="subheading"><a href={href}>{title}</a></h3>
            <p>{text}</p>
            <PushButton href={href}>{action}</PushButton>
        </>
    )
    return (
        <Unit as="li" seed={seed} className={cx('module', wide && 'wide')} data-rise style={column ? { '--i': 1 } : undefined}>
            <Fragment />
            {wide ? <div>{words}</div> : words}
        </Unit>
    )
}
