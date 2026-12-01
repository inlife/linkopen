import ToolShell from 'components/tools/tool-shell'
import Faq from 'components/tools/faq'
import MarkdownClient from 'components/tools/markdown-client'
import TableSection from 'components/tools/table-section'

export const metadata = {
    title: 'Markdown Link Generator',
    description: 'Turn a URL and label into Markdown, Slack mrkdwn, HTML and reStructuredText links. Custom-scheme URLs can be swapped for an https version.',
    alternates: { canonical: '/tools/markdown-link-generator' },
    openGraph: {
        title: 'Markdown Link Generator | LinkOpen',
        description: 'One URL and label in, Markdown, Slack, HTML and reStructuredText links out.',
        url: 'https://linkopen.app/tools/markdown-link-generator',
        images: ['/brand/preview-1200x630.png'],
    },
}

const FAQ_ITEMS = [
    {
        q: 'How do I add a link in Notion?',
        a: 'Select the text, press Cmd+K (Ctrl+K on Windows) and paste the URL. Pasting a URL while text is selected does the same thing, and pasting Markdown like [label](url) works too. Notion drops links whose scheme isn’t http, https, mailto or tel.',
    },
    {
        q: 'How do I put a link on text in a Slack message?',
        a: 'In the message box, select the text, press Cmd+Shift+U (Ctrl+Shift+U on Windows) or click the link button, then paste the URL. The <url|label> format only applies to messages that apps and bots send through the Slack API.',
    },
    {
        q: 'Why does my link break when the URL has spaces?',
        a: 'In [label](url), a space ends the URL. Either encode spaces as %20 or wrap the target in angle brackets: [label](<My File.pdf>). The generator adds the angle brackets for you when it sees a space or a parenthesis.',
    },
]

const SYNTAX = [
    { surface: 'Markdown', syntax: '[Label](url)', notes: 'Notion, Obsidian, GitHub, GitLab, Bear, Logseq, most static site generators.' },
    { surface: 'Markdown, URL with spaces', syntax: '[Label](<url>)', notes: 'CommonMark lets you wrap the target in angle brackets.' },
    { surface: 'Markdown autolink', syntax: '<https://example.com>', notes: 'Shows the URL itself as the link text.' },
    { surface: 'Obsidian note link', syntax: '[[Note name|Label]]', notes: 'Only for notes inside the vault. Use regular Markdown for URLs.' },
    { surface: 'Slack mrkdwn', syntax: '<url|Label>', notes: 'API and Block Kit messages. Not typed into the message box.' },
    { surface: 'HTML', syntax: '<a href="url">Label</a>', notes: 'Escape & as &amp; inside href to be strict.' },
    { surface: 'reStructuredText', syntax: '`Label <url>`_', notes: 'Sphinx, Read the Docs.' },
    { surface: 'AsciiDoc', syntax: 'url[Label]', notes: 'No space between the URL and the brackets.' },
    { surface: 'BBCode', syntax: '[url=url]Label[/url]', notes: 'Older forum software.' },
]

export default function MarkdownLinkGeneratorPage() {
    const webAppLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Markdown Link Generator',
        url: 'https://linkopen.app/tools/markdown-link-generator',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: metadata.description,
    }

    return (
        <ToolShell
            slug="markdown-link-generator"
            title="Markdown Link Generator"
            intro="Type a link and the text you want people to see. You get it in each format, ready to copy."
            tool={<MarkdownClient />}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
            />

            <TableSection
                titleId="syntax-title"
                title="Link syntax by format"
                intro={<>
                    Pasting a slack://, obsidian:// or zoommtg:// link? Correct syntax won’t help if the app drops the scheme. The <a href="/tools/url-compatibility-checker" className="link">compatibility checker</a> shows which ones do.
                </>}
            >
                {/* On phones a row stacks instead of scrolling sideways; the rows keep their roles,
                    which some browsers drop from a table row laid out as a grid */}
                <div className="relative mt-10 overflow-x-auto" data-rise>
                    <table className="data-table">
                        <thead className="max-sm:sr-only">
                            <tr>
                                <th scope="col">Where</th>
                                <th scope="col">Syntax</th>
                                <th scope="col">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {SYNTAX.map(row => (
                                <tr key={row.surface} role="row" className="max-sm:grid max-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                                    <th scope="row" role="rowheader" className="font-semibold md:min-w-[10rem]">{row.surface}</th>
                                    <td role="cell" className="md:min-w-[12rem]"><code className="break-all">{row.syntax}</code></td>
                                    <td role="cell" className="md:min-w-[16rem] max-sm:col-span-full max-sm:border-t-0 max-sm:pt-0">{row.notes}</td>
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
