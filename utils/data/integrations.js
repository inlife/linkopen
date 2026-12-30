// Every integration on linkopen.app. The hub (/integrations), each page
// (/integrations/<slug>) and the sitemap are built from this list, so a new
// integration needs only a new entry here, plus its screenshots in
// public/integrations/<slug>/. utils/data/integrations.test.js checks every entry.
//
// An entry:
//
//   slug       The page's address, /integrations/<slug>: lowercase words and hyphens.
//              Never change it once the page is live.
//   name       The page and card title: 'Raycast', 'VS Code', 'Apple Shortcuts'.
//   group      Where the card sits on the hub: one of the GROUPS ids below.
//   summary    One sentence, at most 160 characters. The card's text, the line under the
//              page title, and the page's description for search engines.
//   platforms  Where it runs, in a few words: 'macOS', 'iPhone and iPad', 'Any language'.
//   sends      What leaves the user's device, in one sentence. Integrations send nothing
//              except the call to the LinkOpen API (see /privacy), so this is either the
//              API call or nothing.
//   install    Optional { label, url }: where to get it, usually its store listing. The
//              label is the button's words: 'Get it from the Raycast Store'. A list of
//              them when it's in several stores.
//   source     Optional: the URL of its source code.
//   anchors    Optional: old /integrations#<id> anchors that should open this page.
//   sections   The page body, in order. Each section is { title, body, aside }:
//
//     body   A list of blocks. A string is a paragraph; { steps: [...] } is a numbered
//            list; { list: [...] } a bulleted one; { table: { head: [...], rows: [[...]] } }
//            a table. Text can use `code`, [a link](/path) and **a button or menu name**.
//     aside  Optional list of what sits beside the text:
//              { code, label }              a snippet with a copy button
//              { response }                 the output of the snippet before it
//              { image, alt, width, height } a screenshot, image path under public/
//              { fragment }                 a drawn piece of an app's interface from
//                                           components/home-fragments.js, by name
//
// Every response shown is real output: the snippet above it was run against the live
// API. If you change a snippet, run it again and paste what it prints.

export const GROUPS = [
    { id: 'mac', title: 'Mac and iPhone' },
    { id: 'notes', title: 'Notes apps' },
    { id: 'editors', title: 'Code editors' },
    { id: 'browsers', title: 'Browsers' },
    { id: 'automation', title: 'Automation' },
    { id: 'ai', title: 'AI assistants' },
    { id: 'chat', title: 'Chat and docs' },
    { id: 'build', title: 'Build your own' },
]

const API_CALL = 'The app link, to the LinkOpen API. Nothing else.'

export const INTEGRATIONS = [
    {
        slug: 'apple-shortcuts',
        name: 'Apple Shortcuts',
        group: 'mac',
        summary: 'Copy as LinkOpen Link, a shortcut for iPhone, iPad and Mac: share or copy an app link, run it, and the https link is on your clipboard.',
        platforms: 'iPhone, iPad and Mac',
        sends: API_CALL,
        install: { label: 'Get it from RoutineHub', url: 'https://routinehub.co/shortcut/27232/' },
        anchors: ['shortcuts'],
        sections: [
            {
                title: 'Use it',
                body: [
                    {
                        list: [
                            '**Share sheet:** select or share an app link in Safari, Notes, Mail or any other app, tap **Share**, then **Copy as LinkOpen Link**.',
                            '**Services menu on a Mac:** select an app link in any app, then choose **Services › Copy as LinkOpen Link** from the app menu or the right-click menu. To give it a key, open **System Settings › Keyboard › Keyboard Shortcuts › Services**.',
                            '**Clipboard:** copy an app link, then run the shortcut from the Shortcuts app, a widget, Siri, Spotlight or the Action button.',
                        ],
                    },
                    'The https link is on your clipboard, with a “Copied” notification. If what you gave it isn’t an app link, nothing is copied.',
                ],
            },
            {
                title: 'Install',
                body: [
                    {
                        steps: [
                            'On your iPhone, iPad or Mac, open the shortcut’s [RoutineHub page](https://routinehub.co/shortcut/27232/) and tap **Get Shortcut**, or open its [iCloud link](https://www.icloud.com/shortcuts/e0871f40587c4df584b04f816b52dc26).',
                            'Tap **Add Shortcut**. iCloud syncs it to your other devices.',
                            'On a Mac, open the shortcut’s details and check that **Use as Quick Action** and **Services Menu** are on, so it shows in the Services menu.',
                        ],
                    },
                    'It needs iOS 17 or later on iPhone and iPad.',
                ],
            },
            {
                title: 'Links that ask first',
                body: [
                    'The shortcut makes links that open the app as soon as they’re clicked. For links that show an Open link button first, edit the shortcut and add `&mode=manual` to the end of the address in its **URL** action.',
                    'The shortcut is small enough to read: it URL-encodes what it gets, sends it to the [LinkOpen API](/integrations/api) and copies the answer.',
                ],
                aside: [
                    { label: 'End of the URL action', code: '&mode=manual' },
                ],
            },
        ],
    },
    {
        slug: 'raycast-script',
        name: 'Raycast script',
        group: 'mac',
        summary: 'A Raycast Script Command for the Mac: paste an app link, press Enter, and the https link is on your clipboard.',
        platforms: 'macOS',
        sends: API_CALL,
        anchors: ['raycast'],
        sections: [
            {
                title: 'Add the script',
                body: [
                    'A [Script Command](https://github.com/raycast/script-commands) for Raycast on a Mac. Save it as `linkopen.sh` in a folder of its own. In Raycast settings, open Extensions, click the plus button, choose **Add Script Directory** and pick that folder.',
                    'Run **Copy LinkOpen Link**, paste an app link, press Enter, and the https link is on your clipboard. If Raycast can’t run the script, make it executable with `chmod +x linkopen.sh`.',
                ],
                aside: [
                    {
                        label: 'linkopen.sh',
                        code: `#!/bin/bash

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
esac`,
                    },
                ],
            },
        ],
    },
    {
        slug: 'obsidian',
        name: 'Obsidian',
        group: 'notes',
        summary: 'A community plugin that copies a LinkOpen link to the current note, heading or block, straight from Obsidian.',
        platforms: 'Desktop and mobile',
        sends: 'Nothing. Links are made on your device.',
        install: { label: 'Get it from Obsidian’s directory', url: 'https://community.obsidian.md/plugins/linkopen' },
        source: 'https://github.com/inlife/obsidian-linkopen',
        anchors: ['obsidian'],
        sections: [
            {
                title: 'What it does',
                body: [
                    'The plugin adds three commands: copy a link to the current note, to the heading or block under the cursor, or a Markdown link to the note. It also adds a “Copy LinkOpen link” item to the file menu. Links are built on your device; the plugin makes no network calls.',
                    'For more on the links themselves, see [Sharing Obsidian links](/obsidian-links).',
                ],
                aside: [{ fragment: 'PluginFragment' }],
            },
            {
                title: 'Install',
                body: [
                    'In Obsidian, open **Settings › Community plugins**, select **Browse** and search for LinkOpen. It also has a page in the [community directory](https://community.obsidian.md/plugins/linkopen).',
                    'The source is at [github.com/inlife/obsidian-linkopen](https://github.com/inlife/obsidian-linkopen).',
                ],
            },
        ],
    },
    {
        slug: 'zotero',
        name: 'Zotero',
        group: 'notes',
        summary: 'A Zotero plugin that copies an https link to any item. It stays clickable in Slack, Notion and email, and opens Zotero with the item selected.',
        platforms: 'Zotero 8 or newer',
        sends: 'Nothing. Links are made on your computer.',
        install: { label: 'Get it from GitHub', url: 'https://github.com/inlife/zotero-linkopen/releases/latest' },
        source: 'https://github.com/inlife/linkopen-integrations/tree/main/integrations/zotero',
        sections: [
            {
                title: 'Copy a link',
                body: [
                    'Right-click an item and choose **Copy LinkOpen Link**. With several items selected it’s **Copy LinkOpen Links**, and you get one link per line.',
                    'Clicking the link opens Zotero with the item selected. It points to the item; it doesn’t share the item’s file or details.',
                ],
                aside: [
                    { label: 'What the link opens', code: 'zotero://select/library/items/ABCD2345' },
                    { label: 'The link itself', code: 'https://linkopen.app/1/zotero%3A%2F%2Fselect%2Flibrary%2Fitems%2FABCD2345' },
                ],
            },
            {
                title: 'Who can open it',
                body: [
                    {
                        list: [
                            '**An item in My Library** opens for you, on any computer where Zotero syncs with your account.',
                            '**An item in a group library** opens for everyone in the group. To share an item with someone, put it in a group first.',
                        ],
                    },
                    'Items in feeds have no link, so the command isn’t in their menu.',
                ],
            },
            {
                title: 'Install',
                body: [
                    {
                        steps: [
                            'Download `zotero-linkopen.xpi` from the [latest release](https://github.com/inlife/zotero-linkopen/releases/latest). In Firefox, right-click the file and choose **Save Link As…**, or Firefox tries to install it itself.',
                            'In Zotero, open **Tools › Plugins** and drag the file into that window.',
                            'Right-click an item and choose **Copy LinkOpen Link**.',
                        ],
                    },
                    'Zotero installs updates by itself.',
                ],
            },
        ],
    },
    {
        slug: 'vscode',
        name: 'VS Code',
        group: 'editors',
        summary: 'An extension that copies an https link to the line you’re on. It stays clickable in Slack, Notion and GitHub, and opens that line in VS Code.',
        platforms: 'macOS, Windows and Linux',
        sends: 'Nothing. Links are made on your machine.',
        install: { label: 'Get it from the VS Code Marketplace', url: 'https://marketplace.visualstudio.com/items?itemName=linkopen.linkopen' },
        source: 'https://github.com/inlife/linkopen-integrations/tree/main/integrations/vscode',
        sections: [
            {
                title: 'Copy a link to a line',
                body: [
                    'Right-click a line, or select a few lines and right-click them, then pick one of two links:',
                    {
                        list: [
                            '**Copy LinkOpen Link to This Line** is for yourself: your notes, tasks or a daily log. It opens the file at that line, or where your selection starts.',
                            '**Copy LinkOpen Team Link to This Line** is for other people. It opens the line, or all the lines you selected, in their own copy of the project.',
                        ],
                    },
                    'Both are in the Command Palette too: type `LinkOpen` there.',
                ],
                aside: [
                    { image: '/integrations/vscode/menu.webp', alt: 'The right-click menu in VS Code, with Copy LinkOpen Link to This Line and Copy LinkOpen Team Link to This Line under Paste.', width: 1280, height: 800 },
                ],
            },
            {
                title: 'Links for a team',
                body: [
                    'A link to this line holds the file’s full path on your machine. A teammate usually keeps the project somewhere else, so it won’t open for them, and it shows them your folder names.',
                    'A team link holds the project’s name and the path inside it, so it opens wherever they keep the project. They need VS Code and two more things:',
                    {
                        list: [
                            'This extension. If it’s missing, VS Code offers to install it, then opens the link.',
                            'The project, or the folder it’s kept in, open in the VS Code window they used last. If it isn’t, the extension says which project to open.',
                        ],
                    },
                    'VS Code asks before it lets the extension open a team link. Tick **Do not ask me again for this extension** to be asked only once.',
                    'The project’s name comes from the address of the Git remote `origin`, so renamed clones, worktrees and forks match. Without Git, it’s the name of the open folder.',
                    'The link opens the file as it is in their copy, so on another branch the lines can differ. For code people only need to read, a link from GitHub or GitLab is the better choice.',
                ],
                aside: [
                    { image: '/integrations/vscode/team-link.webp', alt: 'VS Code after opening a team link: utils/codec.js is open with lines 12 to 20 selected.', width: 1280, height: 800 },
                    { label: 'What a link to this line opens', code: 'vscode://file/Users/you/linkopen/utils/codec.js:12' },
                    { label: 'What a team link opens', code: 'vscode://linkopen.linkopen/linkopen/utils/codec.js#L12-L20' },
                    { label: 'The team link itself', code: 'https://linkopen.app/1/vscode%3A%2F%2Flinkopen.linkopen%2Flinkopen%2Futils%2Fcodec.js%23L12-L20' },
                ],
            },
            {
                title: 'Convert an app link',
                body: [
                    'Two more commands turn any app link, such as `obsidian://open?vault=Notes`, into its https link:',
                    {
                        list: [
                            '**Convert Selection to LinkOpen Link** replaces the app link you selected. It’s in the right-click menu when something is selected.',
                            '**Convert Clipboard to LinkOpen Link** does the same for an app link you copied. Run it from the Command Palette.',
                        ],
                    },
                ],
                aside: [
                    { image: '/integrations/vscode/palette.webp', alt: 'The Command Palette in VS Code with LinkOpen typed in, listing the extension’s four commands.', width: 1280, height: 800 },
                ],
            },
            {
                title: 'Install',
                body: [
                    {
                        steps: [
                            'In VS Code 1.90 or later, open **Extensions** and search for LinkOpen. It’s also on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=linkopen.linkopen).',
                            'Select **Install**.',
                            'Right-click a line and choose **Copy LinkOpen Link to This Line**.',
                        ],
                    },
                    'No keys are set. To add one, open **Keyboard Shortcuts** and search for LinkOpen.',
                ],
            },
        ],
    },
    {
        slug: 'n8n',
        name: 'n8n',
        group: 'automation',
        summary: 'A community node for n8n that turns app links into LinkOpen links inside a workflow, and reads the app link back out of one.',
        platforms: 'Self-hosted n8n',
        sends: 'The link you give it, to the LinkOpen API. Nothing else.',
        install: { label: 'Get it from npm', url: 'https://www.npmjs.com/package/n8n-nodes-linkopen' },
        source: 'https://github.com/inlife/linkopen-integrations/tree/main/integrations/n8n',
        sections: [
            {
                title: 'Install',
                body: [
                    'The node is on npm as `n8n-nodes-linkopen`. It needs no credentials: the LinkOpen API has no account or key.',
                    {
                        steps: [
                            'n8n installs nodes from npm only when `N8N_UNVERIFIED_PACKAGES_ENABLED` is `true`, and it’s off by default. Set it where you run n8n, then restart n8n.',
                            'As the owner or an admin, open **Settings › Community Nodes** and select **Install**.',
                            'Enter `n8n-nodes-linkopen`, tick **I understand the risks of installing unverified code from a public source**, and select **Install**.',
                        ],
                    },
                    'n8n Cloud runs only the community nodes n8n has verified, and LinkOpen’s isn’t verified yet.',
                ],
                aside: [
                    { label: 'npm package', code: 'n8n-nodes-linkopen' },
                    { label: 'Environment variable', code: 'N8N_UNVERIFIED_PACKAGES_ENABLED=true' },
                ],
            },
            {
                title: 'Make a link',
                body: [
                    'Add the **LinkOpen** node and pick **Make Link**. Map the app link into **App Link** and choose a **Mode**: **Auto** opens the app as soon as the link is clicked, **Manual** shows a page with an Open link button first. Links to websites always come back as manual.',
                    'The node returns one item for each item it gets, with the LinkOpen link in `link`. Map it into the next node, such as a Slack message, a Notion page or an email.',
                    '**Decode Link** does the reverse: give it a LinkOpen link in **LinkOpen Link**, and `url` holds the app link inside it.',
                    'The node also works as a tool for n8n’s AI Agent.',
                ],
                aside: [
                    { label: 'App Link', code: 'obsidian://open?vault=Notes&file=Inbox' },
                    { response: '{"link":"https://linkopen.app/s/1kAHDkPYC4KYM6PAHBJAdgIzADyA","url":"obsidian://open?vault=Notes&file=Inbox","mode":"auto"}' },
                    { label: 'The link, in the next node', code: '{{ $json.link }}' },
                ],
            },
        ],
    },
    {
        slug: 'mcp',
        name: 'MCP server',
        group: 'ai',
        summary: 'Lets Claude, ChatGPT, Codex, VS Code and other AI assistants make LinkOpen links, so the app links they write for you stay clickable.',
        platforms: 'MCP clients on the web, computers and phones',
        sends: 'The links it makes or reads, to linkopen.app, which doesn’t keep them. If you run the server on your computer, nothing about your links.',
        install: { label: 'Get it from npm', url: 'https://www.npmjs.com/package/linkopen-mcp' },
        source: 'https://github.com/inlife/linkopen-integrations/tree/main/integrations/mcp',
        sections: [
            {
                title: 'Ask for a link',
                body: [
                    'Once the server is added, ask in your own words:',
                    {
                        list: [
                            '“Write a Slack update that links to my note `obsidian://open?vault=Notes&file=Roadmap`.”',
                            '“Make a link that opens `src/index.js` at line 12 in VS Code.”',
                            '“Which app does `https://linkopen.app/1/slack%3A%2F%2Fopen` open?”',
                        ],
                    },
                    'The server also tells the assistant to do this by itself whenever it puts an app link in a message, an issue, a pull request or an email. How well it keeps to that depends on the assistant.',
                    'It has three tools:',
                    {
                        list: [
                            '`make_link` makes a LinkOpen link from an app link. The link opens the app as soon as it’s clicked, or shows an Open link button first if you ask for that.',
                            '`decode_link` reads the app link inside a LinkOpen link, without opening it.',
                            '`list_app_link_formats` lists the link formats of about 30 apps, such as Slack, Zoom and Figma, so the assistant can write a link it doesn’t know.',
                        ],
                    },
                ],
                aside: [
                    { label: 'What the assistant gives make_link', code: '{"url":"obsidian://open?vault=Notes&file=Roadmap"}' },
                    { label: 'What it gets back', code: '{"link":"https://linkopen.app/s/1kAHDkPYC4KYM6PAHAlMBDAJgW2QByA","url":"obsidian://open?vault=Notes&file=Roadmap","mode":"auto"}' },
                ],
            },
            {
                title: 'Connect it',
                body: [
                    'There’s nothing to install. Give your assistant the address `https://linkopen.app/mcp`. It needs no account and no key.',
                    {
                        list: [
                            '**Claude:** open [Connectors](https://claude.ai/customize/connectors), select **Add**, then **Add custom connector**, and enter the address. It then works on the web, in the desktop app and on your phone. On Team and Enterprise plans, an owner adds it for everyone.',
                            '**ChatGPT:** open [Plugins](https://chatgpt.com/plugins), select the plus button, then **Add custom MCP server**, and enter a name and the address. Your plan or workspace may not allow this.',
                            '**VS Code:** run **Chat: Open Customizations** from the Command Palette, select **MCP Servers**, then **Add Server**. Choose **HTTP** and enter the address.',
                            '**Claude Code, Codex or Grok Build, formerly Cursor:** run its command in a terminal.',
                        ],
                    },
                    'Any other client that connects to remote servers over Streamable HTTP can use the address too.',
                ],
                aside: [
                    { label: 'The address', code: 'https://linkopen.app/mcp' },
                    { label: 'Claude Code', code: 'claude mcp add --transport http linkopen https://linkopen.app/mcp' },
                    { label: 'Codex', code: 'codex mcp add linkopen --url https://linkopen.app/mcp' },
                    { label: 'Grok Build', code: 'grok mcp add --transport http linkopen https://linkopen.app/mcp' },
                ],
            },
            {
                title: 'Run it on your computer',
                body: [
                    'This way links are made on your computer and aren’t sent to linkopen.app. The server only downloads the list of app link formats from there.',
                    'It needs [Node.js](https://nodejs.org) 20 or later, and works in desktop apps, editors and terminals, not in an assistant on the web or a phone.',
                    {
                        list: [
                            '**Claude Code or Codex:** run its command in a terminal.',
                            '**VS Code:** add a server as above, but choose **Command (stdio)** and enter `npx -y linkopen-mcp`.',
                            '**Claude Desktop:** open **Settings › Developer › Edit Config**, add the JSON to that file, then quit Claude and open it again.',
                            '**Grok Build, formerly Cursor:** add the same JSON to `~/.cursor/mcp.json`.',
                        ],
                    },
                    'If the file already has `mcpServers`, add only the `linkopen` part to it.',
                    'Any other client that runs local servers can start it with `npx -y linkopen-mcp`. It’s also in the [MCP Registry](https://registry.modelcontextprotocol.io/?q=io.github.inlife/linkopen), as `io.github.inlife/linkopen`.',
                ],
                aside: [
                    { label: 'Claude Code', code: 'claude mcp add linkopen -- npx -y linkopen-mcp' },
                    { label: 'Codex', code: 'codex mcp add linkopen -- npx -y linkopen-mcp' },
                    {
                        label: 'JSON, for Claude Desktop and others',
                        code: `{
  "mcpServers": {
    "linkopen": {
      "command": "npx",
      "args": ["-y", "linkopen-mcp"]
    }
  }
}`,
                    },
                ],
            },
        ],
    },
    {
        slug: 'docs-sites',
        name: 'Docs sites',
        group: 'chat',
        summary: 'Plugins for Docusaurus, Astro and VitePress that turn the app links in your Markdown into https links when the site is built.',
        platforms: 'Docusaurus, Astro and VitePress',
        sends: 'Nothing. Links are made while your site builds.',
        install: [
            { label: 'Get it for Docusaurus or Astro', url: 'https://www.npmjs.com/package/remark-linkopen' },
            { label: 'Get it for VitePress', url: 'https://www.npmjs.com/package/markdown-it-linkopen' },
        ],
        source: 'https://github.com/inlife/linkopen-integrations',
        sections: [
            {
                title: 'What it does',
                body: [
                    'Write app links in your Markdown as you do now. When the site is built, the plugin puts a LinkOpen link in place of each one. Your files don’t change.',
                    'An https link stays clickable where an app link doesn’t: in feeds and emails, and when someone copies the page to Slack, Notion or GitHub.',
                    'Web, `mailto:` and `tel:` links, code and HTML are left alone.',
                ],
                aside: [
                    { label: 'Your Markdown', code: 'See [the roadmap](obsidian://open?vault=Notes&file=Projects%2FRoadmap).' },
                    { label: 'The page', code: '<p>See <a href="https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA">the roadmap</a>.</p>' },
                ],
            },
            {
                title: 'Docusaurus',
                body: [
                    'Install `remark-linkopen` and add it to `docusaurus.config.js`. Docs, the blog and pages each have their own `remarkPlugins`.',
                ],
                aside: [
                    { label: 'Terminal', code: 'npm install remark-linkopen' },
                    {
                        label: 'docusaurus.config.js',
                        code: `import linkopen from 'remark-linkopen'

const remarkPlugins = [linkopen]

export default {
  presets: [
    ['classic', {
      docs: { remarkPlugins },
      blog: { remarkPlugins },
      pages: { remarkPlugins },
    }],
  ],
}`,
                    },
                ],
            },
            {
                title: 'Astro',
                body: [
                    'In Astro 7, install `remark-linkopen` and Astro’s own Markdown package, which takes the plugin in `astro.config.mjs`.',
                    'For Astro 6, Astro 7 with the unified processor, or `react-markdown`, the lines are in the [package’s README](https://www.npmjs.com/package/remark-linkopen).',
                ],
                aside: [
                    { label: 'Terminal', code: 'npm install remark-linkopen @astrojs/markdown-satteri' },
                    {
                        label: 'astro.config.mjs',
                        code: `import { satteri } from '@astrojs/markdown-satteri'
import { defineConfig } from 'astro/config'
import linkopen from 'remark-linkopen/satteri'

export default defineConfig({
  markdown: {
    processor: satteri({
      mdastPlugins: [linkopen()],
    }),
  },
})`,
                    },
                ],
            },
            {
                title: 'VitePress',
                body: [
                    'Install `markdown-it-linkopen` and add it to `.vitepress/config.js`. The same `md.use(linkopen)` works on any site built with markdown-it 14 or 15.',
                ],
                aside: [
                    { label: 'Terminal', code: 'npm install markdown-it-linkopen' },
                    {
                        label: '.vitepress/config.js',
                        code: `import linkopen from 'markdown-it-linkopen'
import { defineConfig } from 'vitepress'

export default defineConfig({
  markdown: {
    config: md => md.use(linkopen),
  },
})`,
                    },
                ],
            },
            {
                title: 'Options',
                body: [
                    {
                        table: {
                            head: ['Option', 'Default', 'What it does'],
                            rows: [
                                ['`auto`', 'true', 'Links open the app as soon as they’re clicked. With `false`, they show a page with an Open link button first.'],
                                ['`bare`', 'false', 'With `true`, app links written out in the text, such as `obsidian://open?vault=Notes`, become links too.'],
                            ],
                        },
                    },
                    'To change the links in the Markdown files themselves, use the [GitHub Action](/integrations/github-action).',
                ],
                aside: [
                    {
                        label: 'Docusaurus',
                        code: `const remarkPlugins = [
  [linkopen, { bare: true }],
]`,
                    },
                    { label: 'Astro', code: 'mdastPlugins: [linkopen({ bare: true })]' },
                    { label: 'VitePress', code: 'md.use(linkopen, { bare: true })' },
                ],
            },
        ],
    },
    {
        slug: 'github-action',
        name: 'GitHub Action',
        group: 'chat',
        summary: 'Finds app links in the Markdown a pull request changes, and suggests LinkOpen links that stay clickable on GitHub.',
        platforms: 'GitHub Actions',
        sends: 'Nothing to LinkOpen. The action makes the links itself and calls only GitHub’s API.',
        install: { label: 'Get it from the GitHub Marketplace', url: 'https://github.com/marketplace/actions/linkopen-for-markdown' },
        sections: [
            {
                title: 'What it does',
                body: [
                    'GitHub doesn’t make app links such as `obsidian://` and `slack://` clickable. When a pull request adds one to a Markdown file, the action comments on that line and suggests the LinkOpen link. Press **Commit suggestion** to take it.',
                    'It reads only the lines the pull request adds or changes, and leaves code, front matter and HTML alone. A line gets its comment once, not again on every push.',
                ],
                aside: [
                    { image: '/integrations/github-action/suggestion.webp', alt: 'A pull request on GitHub: under a line with an obsidian:// and a slack:// link, a comment from github-actions suggests the same line with two linkopen.app links.', width: 1000, height: 972 },
                ],
            },
            {
                title: 'Set it up',
                body: [
                    'Add this workflow to your repository. It needs no checkout step and no token of your own.',
                    'On a pull request from a fork, GitHub gives the action a read-only token, so it can’t comment. It leaves the links as annotations instead.',
                ],
                aside: [
                    {
                        label: '.github/workflows/linkopen.yml',
                        code: `name: LinkOpen

on:
  pull_request:
    paths: ['**.md', '**.mdx', '**.markdown']

permissions:
  contents: read
  pull-requests: write

jobs:
  links:
    runs-on: ubuntu-latest
    steps:
      - uses: inlife/linkopen-action@v1`,
                    },
                ],
            },
            {
                title: 'Commit instead',
                body: [
                    'With `mode: commit` the action changes the links itself, in one commit on the pull request’s branch. For that it needs `contents: write`.',
                    'The [README](https://github.com/inlife/linkopen-action#inputs) has the other inputs. To leave the files as they are and change the links only on your docs site, use a [docs site plugin](/integrations/docs-sites).',
                ],
                aside: [
                    {
                        label: 'linkopen.yml, from permissions down',
                        code: `permissions:
  contents: write
  pull-requests: read

jobs:
  links:
    runs-on: ubuntu-latest
    steps:
      - uses: inlife/linkopen-action@v1
        with:
          mode: commit`,
                    },
                    { image: '/integrations/github-action/commit.webp', alt: 'The action’s commit on GitHub: three app links in try.md replaced with linkopen.app links, the line without links unchanged.', width: 982, height: 814 },
                ],
            },
        ],
    },
    {
        slug: 'api',
        name: 'API',
        group: 'build',
        summary: 'Send an app link to GET /api/link and get the https link back, or send a LinkOpen link and get the app link. No key, no account.',
        platforms: 'Any language',
        sends: 'The app link or the LinkOpen link, to linkopen.app. The API works the answer out from it and stores nothing.',
        anchors: ['api'],
        sections: [
            {
                title: 'Make a link',
                body: [
                    'Send an app link to `GET /api/link` and get the https link back as plain text. It follows the same rules as the [converter](/).',
                    {
                        table: {
                            head: ['Parameter', 'Values', 'Notes'],
                            rows: [
                                ['`url`', 'required', 'The app link, up to 2048 characters. URL-encode it; curl’s `--data-urlencode` does that for you. To read a link back, send `link` instead.'],
                                ['`mode`', 'auto | manual', 'auto (the default) opens the app as soon as the link is clicked. manual shows a page with an Open link button first. Links to websites (http, https) always come back as manual.'],
                                ['`format`', 'text | json', 'text (the default) returns just the link. json returns `{"link", "url", "mode"}`, where mode is the one the link actually got.'],
                            ],
                        },
                    },
                ],
                aside: [
                    {
                        label: 'curl',
                        code: `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'url=obsidian://open?vault=Notes&file=Projects%2FRoadmap'`,
                    },
                    { response: 'https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA' },
                    {
                        label: 'curl, a manual link as JSON',
                        code: `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'url=slack://channel?team=T0001&id=C0001' \\
  -d mode=manual -d format=json`,
                    },
                    { response: '{"link":"https://linkopen.app/0/slack%3A%2F%2Fchannel%3Fteam%3DT0001%26id%3DC0001","url":"slack://channel?team=T0001&id=C0001","mode":"manual"}' },
                    {
                        label: 'JavaScript',
                        code: `const params = new URLSearchParams({ url: 'obsidian://open?vault=Notes&file=Roadmap' })
const res = await fetch(\`https://linkopen.app/api/link?\${params}\`)
const link = await res.text()`,
                    },
                ],
            },
            {
                title: 'Read a link back',
                body: [
                    'Send a LinkOpen link as `link` instead of `url` and get the app link inside it. Links on www.linkopen.app and the old shortlink.studio address work too.',
                    {
                        table: {
                            head: ['Parameter', 'Values', 'Notes'],
                            rows: [
                                ['`link`', 'required', 'The LinkOpen link, up to 2048 characters, URL-encoded. Send `url` or `link`, not both.'],
                                ['`format`', 'text | json', 'text (the default) returns just the app link. json returns `{"link", "url", "mode"}`, where mode says what the link does when clicked.'],
                            ],
                        },
                    },
                    '`mode` is ignored here: the link already has one. Website links always read back as manual, since their page asks before it goes on.',
                ],
                aside: [
                    {
                        label: 'curl',
                        code: `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'link=https://linkopen.app/0/slack%3A%2F%2Fopen'`,
                    },
                    { response: 'slack://open' },
                    {
                        label: 'curl, as JSON',
                        code: `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'link=https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA' \\
  -d format=json`,
                    },
                    { response: '{"link":"https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA","url":"obsidian://open?vault=Notes&file=Projects%2FRoadmap","mode":"auto"}' },
                ],
            },
            {
                title: 'Errors',
                body: [
                    'A request LinkOpen can’t make a link from, or read one from, gets status 400 and a short message, as plain text, or as `{"error": "…"}` with `format=json`. The messages:',
                    {
                        list: [
                            '`url is missing`',
                            '`url is longer than 2048 characters`',
                            '`url must start with a scheme, like obsidian:`, for stray text such as a note title',
                            '`javascript: links are not allowed`, and the same for `data:` and `vbscript:`',
                            '`mode must be auto or manual`',
                            '`format must be text or json`, always as plain text',
                            '`send url or link, not both`',
                            '`link is longer than 2048 characters`',
                            '`link is not a LinkOpen link`, for any other address, and for a LinkOpen link whose page would say it’s broken',
                        ],
                    },
                ],
                aside: [
                    {
                        label: 'curl, a link without a scheme',
                        code: `curl -G https://linkopen.app/api/link \\
  --data-urlencode 'url=Roadmap' -d format=json`,
                    },
                    { response: '{"error":"url must start with a scheme, like obsidian:"}' },
                ],
            },
            {
                title: 'CORS and caching',
                body: [
                    'Responses send `Access-Control-Allow-Origin: *`, so a web page on any site can call the API with `fetch`. Successful responses may be cached for a day. The API doesn’t save the links it’s sent; the answer is worked out on each request.',
                    'The API is described in OpenAPI 3.1 at [/openapi.json](/openapi.json), for GPT actions, automation platforms and API catalogs. The app link formats from the [URL scheme list](/tools/url-scheme-registry) are at [/schemes.json](/schemes.json).',
                ],
                aside: [
                    {
                        label: 'curl, the headers that matter',
                        code: `curl -sS -D - -o /dev/null -G https://linkopen.app/api/link \\
  --data-urlencode 'url=slack://open' | grep -iE '^(access-control|cache-control)'`,
                    },
                    { response: 'access-control-allow-origin: *\ncache-control: public, max-age=86400' },
                ],
            },
        ],
    },
    {
        slug: 'prefill-link',
        name: 'Prefill link',
        group: 'build',
        summary: 'A link that opens the LinkOpen converter with an app link already filled in, for docs, buttons and bookmarks.',
        platforms: 'Any browser',
        sends: 'The app link, in the converter’s address. The page makes the link in your browser.',
        anchors: ['prefill'],
        sections: [
            {
                title: 'Make one',
                body: [
                    'To send someone to the converter with a link already filled in, put the app link in `?url=`, URL-encoded.',
                    'Add `&mode=manual` to turn off auto-redirect. Encode the whole app link: an unencoded `&` inside it would cut it short.',
                ],
                aside: [
                    { label: 'URL', code: 'https://linkopen.app/?url=obsidian%3A%2F%2Fopen%3Fvault%3DNotes%26file%3DProjects%252FRoadmap' },
                ],
            },
        ],
    },
    {
        slug: 'shell',
        name: 'Shell',
        group: 'build',
        summary: 'A zsh and bash function that turns an app link into an https link from the terminal, ready to pipe to the clipboard.',
        platforms: 'macOS and Linux',
        sends: API_CALL,
        anchors: ['shell'],
        sections: [
            {
                title: 'Add the function',
                body: [
                    'For macOS and Linux. Add the function to `~/.zshrc` or `~/.bashrc`.',
                    'Keep the app link in single quotes so the shell leaves `&` and `?` alone. When piped, the output has no trailing newline, so `pbcopy` on macOS, or `xclip -selection clipboard` or `wl-copy` on Linux, copies just the link.',
                ],
                aside: [
                    {
                        label: 'zsh / bash',
                        code: `# Usage: linkopen 'obsidian://open?vault=Notes&file=Roadmap' [manual]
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
}`,
                    },
                    {
                        label: 'Usage',
                        code: `linkopen 'obsidian://open?vault=Notes&file=Roadmap'
linkopen 'slack://channel?team=T0001&id=C0001' manual
linkopen 'zoommtg://zoom.us/join?action=join&confno=123456789' | pbcopy`,
                    },
                ],
            },
        ],
    },
]

export function integrationBySlug(slug) {
    return INTEGRATIONS.find(i => i.slug === slug)
}

// Old /integrations#<id> anchors → the slug of the page that holds that section now
export function anchorRedirects() {
    return Object.fromEntries(INTEGRATIONS.flatMap(i => (i.anchors || []).map(a => [a, i.slug])))
}
