import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import Snippet from 'components/tools/snippet'
import { PluginFragment } from 'components/home-fragments'

export const metadata = {
    title: 'Integrations',
    description: 'Make LinkOpen links from your own tools: an HTTP API, a prefill link for the converter, and recipes for Apple Shortcuts, Raycast and the shell.',
    alternates: { canonical: '/integrations' },
    openGraph: {
        title: 'Integrations | LinkOpen',
        description: 'An HTTP API and recipes for Apple Shortcuts, Raycast and the shell.',
        url: 'https://linkopen.app/integrations',
        images: ['/preview.png?v=2'],
    },
}

// Every snippet below was run against the API before publishing. If you change
// one, run it again: the responses shown are real output.

const CURL = `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'url=obsidian://open?vault=Notes&file=Projects%2FRoadmap'`

const CURL_OUT = 'https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA'

const CURL_JSON = `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'url=slack://channel?team=T0001&id=C0001' \\
  -d mode=manual -d format=json`

const CURL_JSON_OUT = '{"link":"https://linkopen.app/0/slack%3A%2F%2Fchannel%3Fteam%3DT0001%26id%3DC0001","url":"slack://channel?team=T0001&id=C0001","mode":"manual"}'

const FETCH = `const params = new URLSearchParams({ url: 'obsidian://open?vault=Notes&file=Roadmap' })
const res = await fetch(\`https://linkopen.app/api/link?\${params}\`)
const link = await res.text()`

const PREFILL = 'https://linkopen.app/?url=obsidian%3A%2F%2Fopen%3Fvault%3DNotes%26file%3DProjects%252FRoadmap'

const SHORTCUT_URL = 'https://linkopen.app/api/link?url='

const RAYCAST = `#!/bin/bash

# Required parameters:
# @raycast.schemaVersion 1
# @raycast.title Copy LinkOpen Link
# @raycast.mode silent

# Optional parameters:
# @raycast.packageName LinkOpen
# @raycast.argument1 { "type": "text", "placeholder": "App link" }

# Documentation:
# @raycast.description Turn an app link into an https link and copy it.

link=$(curl -sS -G https://linkopen.app/api/link --data-urlencode "url=$1")

case "$link" in
  https://*)
    printf '%s' "$link" | pbcopy
    echo "Copied $link"
    ;;
  *)
    echo "$link"
    exit 1
    ;;
esac`

const SHELL = `# Usage: linkopen 'obsidian://open?vault=Notes&file=Roadmap' [manual]
linkopen() {
  local link
  link=$(curl -sS -G https://linkopen.app/api/link \\
    --data-urlencode "url=$1" \\
    --data-urlencode "mode=\${2:-auto}") || return 1
  case "$link" in
    https://*) ;;
    *) echo "linkopen: $link" >&2; return 1 ;;
  esac
  if [ -t 1 ]; then echo "$link"; else printf '%s' "$link"; fi
}`

const SHELL_USAGE = `linkopen 'obsidian://open?vault=Notes&file=Roadmap'
linkopen 'slack://channel?team=T0001&id=C0001' manual
linkopen 'zoommtg://zoom.us/join?action=join&confno=123456789' | pbcopy`

const PARAMS = [
    { name: 'url', values: 'required', notes: 'The app link, up to 2048 characters. URL-encode it; curl’s --data-urlencode does that for you.' },
    { name: 'mode', values: 'auto | manual', notes: 'auto (the default) opens the app as soon as the link is clicked. manual shows a page with an Open link button first. Links to websites (http, https) always come back as manual.' },
    { name: 'format', values: 'text | json', notes: 'text (the default) returns just the link. json returns {"link", "url", "mode"}, where mode is the one the link actually got.' },
]

const SECTIONS = [
    ['api', 'API'],
    ['prefill', 'Prefill link'],
    ['shortcuts', 'Apple Shortcuts'],
    ['raycast', 'Raycast'],
    ['shell', 'Shell'],
    ['obsidian', 'Obsidian'],
]

export default function IntegrationsPage() {
    return (
        <PageShell
            current="/integrations"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Integrations' }]}
            title="Integrations"
            intro="Make LinkOpen links without opening the site: a small API, a link that opens the converter filled in, and recipes for Apple Shortcuts, Raycast and the shell."
            aside={
                <nav aria-label="On this page">
                    <div className="text-soft text-small mb-3">On this page</div>
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
                        {SECTIONS.map(([id, name]) => (
                            <li key={id}><a href={`#${id}`} className="link font-semibold">{name}</a></li>
                        ))}
                    </ul>
                </nav>
            }
        >
            <DocSection
                id="api"
                title="API"
                aside={<>
                    <Snippet label="curl" value={CURL} />
                    <Snippet response value={CURL_OUT} />
                    <Snippet label="curl, a manual link as JSON" value={CURL_JSON} />
                    <Snippet response value={CURL_JSON_OUT} />
                    <Snippet label="JavaScript" value={FETCH} />
                </>}
            >
                <p>
                    Send an app link to <code>GET /api/link</code> and get the https link back as plain text. It follows the same rules as the <a href="/">converter</a>.
                </p>
                <div className="relative overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th scope="col">Parameter</th>
                                <th scope="col">Values</th>
                                <th scope="col">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {PARAMS.map(row => (
                                <tr key={row.name}>
                                    <th scope="row"><code>{row.name}</code></th>
                                    <td className="whitespace-nowrap">{row.values}</td>
                                    <td className="min-w-[14rem]">{row.notes}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>
                    Errors come back as status 400 with a short message, or as <code>{'{"error": "…"}'}</code> with <code>format=json</code>. That happens when <code>url</code> is missing, has no scheme, is longer than 2048 characters, or uses <code>javascript:</code>, <code>data:</code> or <code>vbscript:</code>, which LinkOpen refuses.
                </p>
                <p>
                    Responses send <code>Access-Control-Allow-Origin: *</code>, so a web page on any site can call the API with <code>fetch</code>. Successful responses may be cached for a day. The API doesn’t save the URL; the link is worked out from it on each request.
                </p>
            </DocSection>

            <DocSection id="prefill" title="Prefill link" ground="main" aside={<Snippet label="URL" value={PREFILL} />}>
                <p>
                    To send someone to the converter with a link already filled in, put the app link in <code>?url=</code>, URL-encoded.
                </p>
                <p>
                    Add <code>&amp;mode=manual</code> to turn off auto-redirect. Encode the whole app link: an unencoded <code>&amp;</code> inside it would cut it short.
                </p>
            </DocSection>

            <DocSection id="shortcuts" title="Apple Shortcuts" aside={<Snippet label="URL action, step 4" value={SHORTCUT_URL} />}>
                <p>
                    A shortcut for iPhone and iPad that takes an app link from the share sheet, or from the clipboard when nothing was shared, and copies the https link.
                </p>
                <ol>
                    <li>In the Shortcuts app, create a shortcut. Open its <span className="ui">Details</span> and turn on <span className="ui">Show in Share Sheet</span>. An input action appears at the top.</li>
                    <li>In the input action, tap <span className="ui">Any</span> and keep only text and URLs. Then tap <span className="ui">Continue</span> in the same action and choose <span className="ui">Get Clipboard</span>.</li>
                    <li>Add the action that URL-encodes text (search the actions for “encode”) and give it the shortcut’s input.</li>
                    <li>Add a <span className="ui">URL</span> action: the address shown here, followed by the encoded text from step 3. For links that ask first, add <code>&amp;mode=manual</code> at the end.</li>
                    <li>Add <span className="ui">Get Contents of URL</span>. It calls the URL from step 4 and gets the link back.</li>
                    <li>Add <span className="ui">Copy to Clipboard</span>.</li>
                </ol>
                <p>
                    Use it from the share sheet on a selected app link, or copy an app link and run the shortcut from the Shortcuts app.
                </p>
            </DocSection>

            <DocSection id="raycast" title="Raycast" ground="main" aside={<Snippet label="linkopen.sh" value={RAYCAST} />}>
                <p>
                    A <a href="https://github.com/raycast/script-commands">Script Command</a> for Raycast on a Mac. Save it as <code>linkopen.sh</code> in a folder of its own. In Raycast settings, open Extensions, click the plus button, choose <span className="ui">Add Script Directory</span> and pick that folder.
                </p>
                <p>
                    Run <span className="ui">Copy LinkOpen Link</span>, paste an app link, press Enter, and the https link is on your clipboard. If Raycast can’t run the script, make it executable with <code>chmod +x linkopen.sh</code>.
                </p>
            </DocSection>

            <DocSection id="shell" title="Shell" aside={<>
                <Snippet label="zsh / bash" value={SHELL} />
                <Snippet label="Usage" value={SHELL_USAGE} />
            </>}>
                <p>
                    For macOS and Linux. Add the function to <code>~/.zshrc</code> or <code>~/.bashrc</code>.
                </p>
                <p>
                    Keep the app link in single quotes so the shell leaves <code>&amp;</code> and <code>?</code> alone. When piped, the output has no trailing newline, so <code>pbcopy</code> on macOS, or <code>xclip -selection clipboard</code> or <code>wl-copy</code> on Linux, copies just the link.
                </p>
            </DocSection>

            <DocSection id="obsidian" title="Obsidian" ground="main" aside={<PluginFragment />}>
                <p>
                    The LinkOpen plugin for Obsidian adds three commands: copy a link to the current note, to the heading or block under the cursor, or a Markdown link to the note. It also adds a “Copy LinkOpen link” item to the file menu. Links are built on your device; the plugin makes no network calls.
                </p>
                <p>
                    Install it from Obsidian’s community plugins: open Settings › Community plugins, select Browse and search for LinkOpen. It also has a page in the <a href="https://community.obsidian.md/plugins/linkopen">community directory</a>. The source is at <a href="https://github.com/inlife/obsidian-linkopen">github.com/inlife/obsidian-linkopen</a>. For more on the links themselves, see <a href="/obsidian-links">Sharing Obsidian links</a>.
                </p>
            </DocSection>
        </PageShell>
    )
}
