import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import Snippet from 'components/tools/snippet'
import CopyButton from 'components/tools/copy-button'
import { PluginFragment } from 'components/home-fragments'
import { Steps } from 'components/integrations'
import Unit from 'components/hifi/unit'
import Lcd from 'components/hifi/lcd'
import { makeLink } from 'utils/make-link'

export const metadata = {
    title: 'How to Share Obsidian Links',
    description: 'Copy an obsidian:// link to a note, link to a heading or block, and make the link clickable in Notion, Slack, GitHub or email.',
    alternates: { canonical: '/obsidian-links' },
    openGraph: {
        title: 'How to Share Obsidian Links | LinkOpen',
        description: 'Copy an obsidian:// link to a note and make it clickable in Notion, Slack, GitHub or email.',
        url: 'https://linkopen.app/obsidian-links',
        images: ['/brand/preview-1200x630.png'],
    },
}

const NOTE = 'obsidian://open?vault=Notes&file=Projects%2FRoadmap'
const HEADING = 'obsidian://open?vault=Notes&file=Projects%2FRoadmap%23Q3'
const BLOCK = 'obsidian://open?vault=Notes&file=Projects%2FRoadmap%23%5Eabc123'
const ADV_URI = 'obsidian://adv-uri?vault=Notes&filepath=Roadmap&heading=Q3'

const EXAMPLES = [
    { label: 'A heading', link: HEADING },
    { label: 'A block', link: BLOCK },
    { label: 'Advanced URI', link: ADV_URI },
]

export default function ObsidianLinksPage() {
    return (
        <PageShell
            current="/obsidian-links"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Obsidian links' }]}
            title="Sharing Obsidian links"
            intro="An obsidian:// link opens a specific note in a vault. Inside Obsidian it just works; in Notion, Slack, Gmail or a GitHub README it turns into plain text."
            aside={<PluginFragment />}
        >
            <DocSection id="copy" title="Copy a note’s link" aside={<Snippet label="What you get" value={NOTE} />}>
                <p>Obsidian builds the link for you. Any of these works:</p>
                <ul>
                    <li>Command palette: <span className="ui">Copy Obsidian URL for current file</span>.</li>
                    <li>In the note, open <span className="ui">More options</span> and choose <span className="ui">Copy path › as Obsidian URL</span>.</li>
                    <li>On desktop, right-click the note in the file explorer and choose <span className="ui">Copy path › as Obsidian URL</span>.</li>
                </ul>
                <p>
                    Spaces become <code>%20</code> and slashes become <code>%2F</code>. If you edit the link by hand, keep that encoding or Obsidian may not find the note.
                </p>
            </DocSection>

            {/* The examples as a bank of presets: what each opens, the link on its screen, a key to
                copy it. On phones a row stacks: the name and the key, then the screen. The rows keep
                their roles, which some browsers drop from a table row laid out as a grid. */}
            <DocSection id="headings" title="Headings and blocks" aside={
                <Unit seed={3} className="px-[22px] pt-[26px] pb-[30px] sm:px-[30px]">
                    <table className="w-full border-collapse text-left">
                        <thead className="max-sm:sr-only">
                            <tr className="print">
                                <th scope="col" className="font-medium pb-1 pr-3">Opens</th>
                                <th scope="col" className="font-medium pb-1 pl-[11px]">Link</th>
                                <th scope="col"><span className="sr-only">Copy</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {EXAMPLES.map(ex => (
                                <tr key={ex.label} role="row" className="max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:items-center max-sm:gap-x-3 max-sm:[&+tr]:mt-4">
                                    <th scope="row" role="rowheader" className="font-medium align-middle pr-3 sm:whitespace-nowrap max-sm:pl-1">{ex.label}</th>
                                    <td role="cell" className="w-full py-1 max-sm:col-span-2 max-sm:row-start-2 max-sm:p-0">
                                        <Lcd className="px-4 py-3"><code className="block text-[14px] leading-snug break-all">{ex.link}</code></Lcd>
                                    </td>
                                    <td role="cell" className="align-middle pl-2 max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0">
                                        <CopyButton value={ex.link} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Unit>
            }>
                <p>
                    Add the heading to the end of the <code>file</code> value, after an encoded <code>#</code> (<code>%23</code>). For a block, use <code>%23%5E</code> (an encoded <code>#^</code>) and the block ID.
                </p>
                <p>
                    The <a href="/tools/deep-link-builder">deep link builder</a> does this encoding for you. If you use the Advanced URI community plugin, it has its own format with separate parameters, and it can also open a note at a given line.
                </p>
            </DocSection>

            <DocSection id="clickable" title="Make it clickable" aside={<Snippet label="In Markdown" value={`[Open in Obsidian](${makeLink(NOTE)})`} />}>
                <p>
                    Notion, Slack, Gmail, GitHub, Linear and Confluence all drop <code>obsidian://</code> links. The <a href="/tools/url-compatibility-checker">compatibility checker</a> has the details for each. To get around it, wrap the link in an https address:
                </p>
                <Steps items={[
                    <>Paste the Obsidian link into the <a href="/">LinkOpen converter</a> and copy the result.</>,
                    'Paste that https link wherever you need it.',
                    'Clicking it opens a page on linkopen.app, which passes the original link on to Obsidian.',
                ]} />
                <p>
                    To skip the converter, the <a href="/integrations/obsidian">LinkOpen plugin</a> copies the https link straight from Obsidian, for a note, a heading or a block. Find it under Settings › Community plugins by searching for LinkOpen.
                </p>
            </DocSection>

            <DocSection id="who" title="Who can open it">
                <p>
                    The link only names a vault and a note, so it works for someone who has Obsidian installed, a vault with the same name, and the note at the same path. In practice that means a shared vault, kept in sync through Obsidian Sync, iCloud or git.
                </p>
                <p>
                    Links written with a vault ID (<code>vault=ef6ca3e3b524d22f</code>) instead of a name may not match on someone else’s computer, so use the name for links you share. For people who don’t have the vault at all, an Obsidian link can’t help; publishing the note as a web page, with Obsidian Publish or an export, is the way to go.
                </p>
            </DocSection>
        </PageShell>
    )
}
