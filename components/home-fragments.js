// Server components: small, real pieces of LinkOpen's interface and of the places
// its links end up, used as the pictures on the home page. Every value in them is
// one the product really produces.

import { PLATFORMS, check } from 'utils/data/platform-rules'
import { URL_SCHEMES } from 'utils/data/url-schemes'

const NOTE_LINK = 'obsidian://open?vault=Work&file=Meeting%20notes'
const NOTE_LINKOPEN = 'https://linkopen.app/s/1kAHHUPYE4NaPAHCyBTBAXAlgOwOYFIBMAGdMZBAZyA'

// A page in a shared doc, before and after: the same note pasted as an app link and as a LinkOpen link.
export function PastedDoc() {
    return (
        <div data-ui className="shutter bg-white text-night overflow-hidden">
            <div className="p-6 sm:p-8">
                <div className="text-small text-paper-soft">Team space / Weekly sync</div>
                <div className="mt-3 text-lead font-semibold">Weekly sync, 14 November</div>

                <div className="mt-7">
                    <div className="text-small font-semibold text-paper-soft">Pasted as it is</div>
                    <p className="mt-2 bg-paper px-4 py-3 break-all">
                        Notes: <span className="text-[#5b5f70]">{NOTE_LINK}</span>
                    </p>
                    <p className="mt-2 text-small text-danger-ink font-semibold">Plain text. Clicking it does nothing.</p>
                </div>

                <div className="mt-7">
                    <div className="text-small font-semibold text-paper-soft">Through LinkOpen</div>
                    <p className="mt-2 bg-paper px-4 py-3 relative">
                        Notes:{' '}
                        <span className="text-ground underline decoration-2 underline-offset-[0.2em]">Meeting notes</span>
                    </p>
                    <p className="mt-2 text-small break-all text-paper-soft">
                        <span className="font-semibold text-night">Opens the note in Obsidian.</span> {NOTE_LINKOPEN}
                    </p>
                </div>
            </div>
        </div>
    )
}

// A README with an "Open in VS Code" badge, as GitHub shows it.
export function ReadmeBadge() {
    return (
        <div data-ui className="bg-white text-night">
            <div className="px-5 py-3 bg-paper-2 text-small font-semibold">README.md</div>
            <div className="p-5 sm:p-6">
                <div className="text-lead font-semibold">linkopen</div>
                <p className="mt-2 text-small text-paper-soft">Clone it into your editor in one click:</p>
                <div className="mt-4 flex flex-wrap gap-2">
                    <img src="/badge/vscode.svg" alt="Open in VS Code" width="154" height="28" className="h-7 w-auto" />
                    <img src="/badge/cursor.svg" alt="Open in Cursor" height="28" className="h-7 w-auto" />
                </div>
                <p className="mt-5 text-small text-paper-soft">Each badge is an https LinkOpen link, so GitHub keeps it clickable.</p>
            </div>
        </div>
    )
}

const STATUS_WORD = {
    works: { word: 'Clickable', cls: 'bg-accent text-night' },
    partial: { word: 'Depends', cls: 'bg-paper-2 text-night' },
    broken: { word: 'Plain text', cls: 'bg-night text-ink' },
    unknown: { word: 'Unknown', cls: 'bg-paper-2 text-night' },
}

// The compatibility checker's answer for slack://
export function CheckerFragment() {
    const rows = PLATFORMS.filter(p => p.id !== 'markdown').slice(0, 6).map(p => check('slack', p))
    return (
        <div data-ui className="bg-white text-night p-5">
            <div className="text-small text-paper-soft">Where does <code className="text-night">slack://</code> stay clickable?</div>
            <ul className="mt-3 grid gap-1.5">
                {rows.map(r => (
                    <li key={r.platform.id} className="flex items-center justify-between gap-4 bg-paper px-3 py-2">
                        <span className="font-semibold">{r.platform.name}</span>
                        <span className={`text-small font-semibold px-2 py-0.5 ${STATUS_WORD[r.status].cls}`}>{STATUS_WORD[r.status].word}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

// The deep link builder, filled in for an Obsidian note
export function BuilderFragment() {
    return (
        <div data-ui className="bg-white text-night p-5">
            <div className="flex gap-1 text-small font-semibold">
                <span className="px-3 py-1.5 bg-paper">Slack</span>
                <span className="px-3 py-1.5 bg-ground text-ink">Obsidian</span>
                <span className="px-3 py-1.5 bg-paper">Zoom</span>
            </div>
            <div className="mt-4 text-small font-semibold">Vault name</div>
            <div className="mt-1 px-3 py-2 shadow-[inset_0_0_0_2px_#7d847c]">Work</div>
            <div className="mt-3 text-small font-semibold">Note path</div>
            <div className="mt-1 px-3 py-2 shadow-[inset_0_0_0_2px_#7d847c]">Meeting notes</div>
            <code className="mt-4 block bg-night text-ink px-3 py-2 text-small break-all">{NOTE_LINK}</code>
        </div>
    )
}

// The Markdown link generator's output
export function MarkdownFragment() {
    const rows = [
        ['Markdown', '[Meeting notes](https://linkopen.app/s/1kAH…)'],
        ['HTML', '<a href="https://linkopen.app/s/1kAH…">Meeting notes</a>'],
        ['Slack', '<https://linkopen.app/s/1kAH…|Meeting notes>'],
    ]
    return (
        <div data-ui className="bg-night text-ink p-5 grid gap-4">
            {rows.map(([name, value]) => (
                <div key={name}>
                    <div className="flex items-center justify-between text-small">
                        <span className="font-semibold">{name}</span>
                        <span className="bg-accent text-night font-semibold px-2.5 py-1">Copy</span>
                    </div>
                    <code className="mt-1.5 block text-small text-soft break-all">{value}</code>
                </div>
            ))}
        </div>
    )
}

// The URL scheme list, searched for a few common apps
export function RegistryFragment() {
    const rows = URL_SCHEMES.filter(s => ['Slack', 'Obsidian', 'Zoom', 'Things'].includes(s.app))
    return (
        <div data-ui className="bg-white text-night p-5">
            <div className="px-3 py-2 shadow-[inset_0_0_0_2px_#7d847c] text-paper-soft">slack, obsidian, zoom, things</div>
            <ul className="mt-3 grid gap-1.5">
                {rows.map(s => (
                    <li key={s.app} className="bg-paper px-3 py-2">
                        <div className="flex items-baseline justify-between gap-4">
                            <span className="font-semibold">{s.app}</span>
                            <code className="text-small text-ground">{s.scheme}</code>
                        </div>
                        <code className="block mt-0.5 text-small text-paper-soft break-all">{s.example}</code>
                    </li>
                ))}
            </ul>
        </div>
    )
}

// Badges in the README badge maker's preview, light and dark
export function BadgeFragment() {
    return (
        <div data-ui className="grid grid-cols-1">
            <div className="bg-white px-5 py-6 flex flex-wrap gap-2">
                <img src="/badge/obsidian.svg" alt="Open in Obsidian" height="28" className="h-7 w-auto" />
                <img src="/badge/slack.svg" alt="Open in Slack" height="28" className="h-7 w-auto" />
                <img src="/badge/zoom.svg" alt="Open in Zoom" height="28" className="h-7 w-auto" />
            </div>
            <div className="bg-[#0d1117] px-5 py-6 flex flex-wrap gap-2">
                <img src="/badge/vscode.svg" alt="Open in VS Code" height="28" className="h-7 w-auto" />
                <img src="/badge/figma.svg" alt="Open in Figma" height="28" className="h-7 w-auto" />
                <img src="/badge/notion.svg" alt="Open in Notion" height="28" className="h-7 w-auto" />
            </div>
            <div className="bg-white px-5 py-4 text-small text-paper-soft">Same badge on GitHub’s light and dark themes.</div>
        </div>
    )
}

// Obsidian's command palette with the plugin's commands
export function PluginFragment() {
    return (
        <div data-ui className="bg-[#1e1e1e] text-[#dcddde] p-3">
            <div className="bg-[#2b2b2b] px-3 py-2.5 text-[#dcddde]">linkopen<span className="caret inline-block w-[2px] h-[1em] align-middle bg-[#dcddde] ml-0.5" aria-hidden="true" /></div>
            <ul className="mt-2 grid text-small">
                <li className="px-3 py-2.5 bg-[#3a3a3a]"><span className="font-semibold">LinkOpen:</span> Copy link to current note</li>
                <li className="px-3 py-2.5"><span className="font-semibold">LinkOpen:</span> Copy link to current heading or block</li>
                <li className="px-3 py-2.5"><span className="font-semibold">LinkOpen:</span> Copy Markdown link to current note</li>
            </ul>
        </div>
    )
}

// The link API from a terminal, with the answers it really gives
export function ApiFragment() {
    return (
        <div data-ui className="bg-night text-ink p-5">
            <code className="block text-small break-all">
                <span className="text-soft">$</span> curl -G https://linkopen.app/api/link --data-urlencode &quot;url={NOTE_LINK}&quot;
            </code>
            <code className="mt-3 block text-small text-accent break-all">{NOTE_LINKOPEN}</code>
            <code className="mt-5 block text-small break-all">
                <span className="text-soft">$</span> … -d mode=manual -d format=json
            </code>
            <code className="mt-3 block text-small text-soft break-all">{`{"link":"https://linkopen.app/s/0kAHHUPYE4NaPAHCyBTBAXAlgOwOYFIBMAGdMZBAZyA","mode":"manual",…}`}</code>
        </div>
    )
}
