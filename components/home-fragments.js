// Server components: small, real pieces of LinkOpen's interface and of the places
// its links end up. Each tool's piece is drawn on its own LCD screen; the shared
// doc is a page on a monitor's screen, the README a GitHub page. Every value in
// them is one the product really produces.
// utils/data/integrations.test.js reads the names exported here.

import Lcd from 'components/hifi/lcd'
import { PLATFORMS, check } from 'utils/data/platform-rules'
import { URL_SCHEMES } from 'utils/data/url-schemes'

const NOTE_LINK = 'obsidian://open?vault=Work&file=Meeting%20notes'
const NOTE_LINKOPEN = 'https://linkopen.app/s/1kAHHUPYE4NaPAHCyBTBAXAlgOwOYFIBMAGdMZBAZyA'

// A page in a shared doc, before and after: the same note pasted as an app link and
// as a LinkOpen link. Inside a monitor's A/B switch (components/home/monitor.js) it
// shows one case at a time; anywhere else, both.
export function PastedDoc(props) {
    return (
        <figure className="paper" aria-label="The same note pasted into a shared doc, before and after" {...props}>
            <div className="crumb">Team space / Weekly sync</div>
            <div className="title">Weekly sync, 14 November</div>
            <div className="case a">
                <b>Pasted as it is</b>
                <p className="line">Notes: <span className="dead">{NOTE_LINK}</span></p>
                <p className="note bad">Plain text. Clicking it does nothing.</p>
            </div>
            <div className="case b">
                <b>Through LinkOpen</b>
                <p className="line">Notes: <span className="alive">Meeting notes</span></p>
                <p className="note"><strong>Opens the note in Obsidian.</strong> {NOTE_LINKOPEN}</p>
            </div>
        </figure>
    )
}

// A README with "Open in VS Code" and "Open in Grok Build" badges, as GitHub shows it.
export function ReadmeBadge(props) {
    return (
        <figure className="readme" aria-label="A README on GitHub with Open in VS Code and Open in Grok Build badges" {...props}>
            <div className="bar">README.md</div>
            <div className="body">
                <div className="name">linkopen</div>
                <p>Clone it into your editor in one click:</p>
                <div className="badges">
                    <img src="/badge/vscode.svg" alt="Open in VS Code" width="110" height="20" />
                    <img src="/badge/cursor.svg" alt="Open in Grok Build" width="121" height="20" />
                </div>
                <p>Each badge is an https LinkOpen link, so GitHub keeps it clickable.</p>
            </div>
        </figure>
    )
}

const STATUS_WORD = {
    works: 'Clickable',
    partial: 'Depends',
    broken: 'Plain text',
    unknown: 'Unknown',
}

// The compatibility checker's answer for slack://
export function CheckerFragment() {
    const rows = PLATFORMS.filter(p => p.id !== 'markdown').slice(0, 6).map(p => check('slack', p))
    return (
        <Lcd>
            <div className="ask">Where does <code>slack://</code> stay clickable?</div>
            <ul className="rows">
                {rows.map(r => (
                    <li key={r.platform.id}>
                        <span>{r.platform.name}</span>
                        <span className={r.status === 'works' || r.status === 'partial' ? 'chip lit' : 'chip'}>{STATUS_WORD[r.status]}</span>
                    </li>
                ))}
            </ul>
        </Lcd>
    )
}

// The deep link builder, filled in for an Obsidian note
export function BuilderFragment() {
    return (
        <Lcd>
            <div className="tabs">
                <span>Slack</span>
                <span className="on">Obsidian</span>
                <span>Zoom</span>
            </div>
            <span className="lab">Vault name</span>
            <div className="inp">Work</div>
            <span className="lab">Note path</span>
            <div className="inp">Meeting notes</div>
            <code className="res">{NOTE_LINK}</code>
        </Lcd>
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
        <Lcd className="md">
            {rows.map(([name, value]) => (
                <div key={name}>
                    <span>{name} <i>Copy</i></span>
                    <code>{value}</code>
                </div>
            ))}
        </Lcd>
    )
}

// The URL scheme list, searched for a few common apps
export function RegistryFragment() {
    const rows = URL_SCHEMES.filter(s => ['Slack', 'Obsidian', 'Zoom', 'Things'].includes(s.app))
    return (
        <Lcd>
            <div className="inp">slack, obsidian, zoom, things</div>
            <ul className="rows reg">
                {rows.map(s => (
                    <li key={s.app}>
                        <span><b>{s.app}</b><code>{s.scheme}</code></span>
                        <code>{s.example}</code>
                    </li>
                ))}
            </ul>
        </Lcd>
    )
}

// Badges in the README badge maker's preview, light and dark
export function BadgeFragment() {
    return (
        <Lcd>
            <div className="badgebox">
                <div className="light">
                    <img src="/badge/obsidian.svg" alt="Open in Obsidian" width="112" height="20" />
                    <img src="/badge/slack.svg" alt="Open in Slack" width="93" height="20" />
                    <img src="/badge/zoom.svg" alt="Open in Zoom" width="95" height="20" />
                </div>
                <div className="dark">
                    <img src="/badge/vscode.svg" alt="Open in VS Code" width="110" height="20" />
                    <img src="/badge/figma.svg" alt="Open in Figma" width="97" height="20" />
                    <img src="/badge/notion.svg" alt="Open in Notion" width="100" height="20" />
                </div>
                <p>Same badge on GitHub’s light and dark themes.</p>
            </div>
        </Lcd>
    )
}

// Obsidian's command palette with the plugin's commands
export function PluginFragment() {
    return (
        <Lcd>
            <div className="palette">
                <div className="q">linkopen<i aria-hidden="true" /></div>
                <ul>
                    <li className="on"><b>LinkOpen:</b> Copy link to current note</li>
                    <li><b>LinkOpen:</b> Copy link to current heading or block</li>
                    <li><b>LinkOpen:</b> Copy Markdown link to current note</li>
                </ul>
            </div>
        </Lcd>
    )
}

// The link API from a terminal, with the answers it really gives
export function ApiFragment() {
    return (
        <Lcd className="term">
            <code><span className="p">$</span> curl -G https://linkopen.app/api/link --data-urlencode &quot;url={NOTE_LINK}&quot;</code>
            <code className="ok">{NOTE_LINKOPEN}</code>
            <code className="gap"><span className="p">$</span> … -d mode=manual -d format=json</code>
            <code className="dim">{`{"link":"https://linkopen.app/s/0kAHHUPYE4NaPAHCyBTBAXAlgOwOYFIBMAGdMZBAZyA","mode":"manual",…}`}</code>
        </Lcd>
    )
}
