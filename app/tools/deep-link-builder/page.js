import ToolShell from 'components/tools/tool-shell'
import Faq from 'components/tools/faq'
import BuilderClient from 'components/tools/builder-client'
import TableSection from 'components/tools/table-section'

export const metadata = {
    title: 'Deep Link Builder',
    description: 'Build slack://, obsidian://, zoommtg://, notion:// and figma:// deep links from a form, and get an https version for tools that strip custom schemes.',
    alternates: { canonical: '/tools/deep-link-builder' },
    openGraph: {
        title: 'Deep Link Builder | LinkOpen',
        description: 'Build Slack, Obsidian, Zoom, Notion and Figma deep links from a form.',
        url: 'https://linkopen.app/tools/deep-link-builder',
        images: ['/brand/preview-1200x630.png'],
    },
}

const FAQ_ITEMS = [
    {
        q: 'Where do I find my Slack team and channel IDs?',
        a: 'Open Slack in a browser. The address looks like app.slack.com/client/T0123ABCD/C0456EFGH: the part starting with T is the team ID and the part starting with C is the channel. In the desktop app, open the channel details; the channel ID is at the bottom of the About tab.',
    },
    {
        q: 'How do I get a Notion page ID?',
        a: 'Copy the page link (Share › Copy link, or the browser address). The ID is the 32 hex characters at the end, after the page title. You can paste the whole URL into the builder and it will pull the ID out.',
    },
    {
        q: 'Can I link to a heading inside an Obsidian note?',
        a: 'Yes. The heading goes inside the file value with a #, encoded as %23: obsidian://open?vault=Notes&file=Roadmap%23Q3. Don’t tack the # onto the end of the whole URL; it has to be part of file. The builder handles the encoding when you fill in the Heading field.',
    },
]

const FORMATS = [
    { app: 'Slack', format: 'slack://channel?team={TEAM_ID}&id={CHANNEL_ID}', notes: 'slack://user and slack://file use the same pattern. There’s no app-scheme link to a single message.' },
    { app: 'Obsidian', format: 'obsidian://open?vault={vault}&file={path}', notes: 'URL-encode both values. Heading: file=Note%23Heading.' },
    { app: 'Zoom', format: 'zoommtg://zoom.us/join?action=join&confno={meeting_id}', notes: 'Add &pwd={passcode} to skip the passcode prompt.' },
    { app: 'Notion', format: 'notion://www.notion.so/{page_id}', notes: 'The 32-character ID from the end of the page URL.' },
    { app: 'Figma', format: 'figma://file/{file_key}', notes: 'Add ?node-id={id} to open at a frame.' },
    { app: 'VS Code', format: 'vscode://file/{path}:{line}:{column}', notes: 'Line and column are optional.' },
]

export default function DeepLinkBuilderPage() {
    const webAppLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Deep Link Builder',
        url: 'https://linkopen.app/tools/deep-link-builder',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: metadata.description,
    }

    return (
        <ToolShell
            slug="deep-link-builder"
            title="Deep Link Builder"
            intro="Fill in a couple of IDs and get a working deep link for Slack, Obsidian, Zoom, Notion or Figma, plus an https version for tools that strip custom schemes."
            tool={<BuilderClient />}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppLd) }}
            />

            <TableSection
                titleId="formats-title"
                title="Formats"
                intro={<>
                    If you’d rather write the link by hand. More apps are in the <a href="/tools/url-scheme-registry" className="link">URL scheme list</a>, and the <a href="/tools/url-compatibility-checker" className="link">compatibility checker</a> shows where each kind of link will end up as plain text.
                </>}
            >
                {/* On phones a row stacks instead of scrolling sideways; the rows keep their roles,
                    which some browsers drop from a table row laid out as a grid */}
                <div className="relative mt-10 overflow-x-auto" data-rise>
                    <table className="data-table">
                        <thead className="max-sm:sr-only">
                            <tr>
                                <th scope="col">App</th>
                                <th scope="col">Format</th>
                                <th scope="col">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {FORMATS.map(row => (
                                <tr key={row.app} role="row" className="max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)]">
                                    <th scope="row" role="rowheader" className="font-semibold whitespace-nowrap">{row.app}</th>
                                    <td role="cell" className="md:min-w-[16rem]"><code className="break-all">{row.format}</code></td>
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
