import { McpServer } from '@modelcontextprotocol/server'
import * as z from 'zod/v4'
import { URL_SCHEMES } from 'utils/data/url-schemes'
import { isWebUrl } from 'utils/link-policy'
import { LINK_ORIGIN, makeLink, readLink } from 'utils/make-link'

// The MCP server at /mcp (app/mcp/route.js). Its tools, texts and limits are
// those of the local server, linkopen-mcp on npm (integrations/mcp/server.js in
// github.com/inlife/linkopen-integrations): change both together. Only what's
// true of a local server alone is different here: "works offline", and that
// list_app_link_formats goes online. No link is ever logged or stored.

export const SERVER_INFO = {
    name: 'linkopen',
    title: 'LinkOpen',
    // The version of linkopen-mcp these tools match
    version: '0.1.0',
    websiteUrl: LINK_ORIGIN,
    icons: [{ src: `${LINK_ORIGIN}/brand/icon-256.png`, mimeType: 'image/png', sizes: ['256x256'] }],
}

// Trimmed and limited like GET /api/link and the converter
const linkText = z.string().trim().max(2048)
const linkMode = z.enum(['auto', 'manual'])

// The same answer as the API's format=json
const answer = z.object({
    link: z.string().describe('The LinkOpen link'),
    url: z.string().describe('The app link it opens'),
    mode: linkMode.describe('What the link does when clicked: auto opens the app at once, manual shows an Open button first'),
})

const formats = z.object({
    schemes: z.array(z.object({
        app: z.string(),
        scheme: z.string().describe('The prefix, exactly as the app expects it'),
        example: z.string().describe('A working example; IDs in it are placeholders'),
        note: z.string().optional(),
        docs: z.string().optional().describe('The app’s own documentation of its links'),
    })),
})

const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

export function createServer() {
    const server = new McpServer(SERVER_INFO, {
        // The tools never change while a client is connected. Saying so also
        // keeps clients from holding a stream open to hear about changes.
        capabilities: { tools: { listChanged: false } },
        instructions: 'Slack, Notion, GitHub, Gmail and many other apps only keep http and https links clickable. '
            + 'Before you put an app link (obsidian://, slack://, vscode:// and so on) in a message, issue, pull request or email, '
            + 'turn it into an https link with make_link. Never write a linkopen.app link yourself: the app link is compressed into it.',
    })

    server.registerTool('make_link', {
        title: 'Make a LinkOpen link',
        description: 'Turn an app link such as obsidian://open?vault=Notes&file=Inbox into an https link on linkopen.app '
            + 'that stays clickable where only web links are, and opens the app when clicked. Nothing is stored.',
        inputSchema: z.object({
            url: linkText.describe('The app link, starting with its scheme, such as slack:// or vscode://. '
                + 'At most 2048 characters. javascript:, data: and vbscript: links are refused.'),
            mode: linkMode.default('auto').describe('auto opens the app as soon as the link is clicked; manual shows a page with '
                + 'an Open button first. Links to websites always come back as manual.'),
        }),
        outputSchema: answer,
        annotations,
    }, ({ url, mode }) => {
        const auto = mode === 'auto'
        return {
            structuredContent: { link: makeLink(url, { auto }), url, mode: auto && !isWebUrl(url) ? 'auto' : 'manual' },
        }
    })

    server.registerTool('decode_link', {
        title: 'Read a LinkOpen link',
        description: 'Find out which app link is inside a LinkOpen link (https://linkopen.app/s/…, /0/… or /1/…) without opening it.',
        inputSchema: z.object({
            link: linkText.describe('The LinkOpen link. Links on the old address, shortlink.studio, work too.'),
        }),
        outputSchema: answer,
        annotations,
    }, ({ link }) => {
        const target = readLink(link)
        if (!target) throw new Error('Not a valid LinkOpen link')
        return { structuredContent: { link, ...target } }
    })

    server.registerTool('list_app_link_formats', {
        title: 'List app link formats',
        description: 'List the link formats of Slack, Obsidian, Zoom, VS Code and other apps, each with an example. '
            + 'Use it to write an app link for make_link when you don’t know the app’s format.',
        outputSchema: formats,
        annotations,
    }, () => ({ structuredContent: { schemes: URL_SCHEMES } }))

    return server
}
