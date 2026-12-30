import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { GET as api } from '../app/api/link/route'
import { GET as catalog } from '../app/.well-known/ai-catalog.json/route'
import * as route from '../app/mcp/route'
import { URL_SCHEMES } from './data/url-schemes'

const URL_MCP = 'https://linkopen.app/mcp'

const send = request => route[request.method](request)

// The official client, talking to the route without a server in between
async function connect(options) {
    const client = new Client({ name: 'test', version: '1.0.0' }, options)
    await client.connect(new StreamableHTTPClientTransport(new URL(URL_MCP), {
        fetch: (url, init) => send(new Request(url, init)),
    }))
    return client
}

const post = (body, headers) => send(new Request(URL_MCP, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, ...body }),
}))

// Clients from before the 2026-07-28 protocol open with initialize, newer ones don't
describe.each([
    ['2025', undefined],
    ['2026', { versionNegotiation: { mode: 'auto' } }],
])('/mcp for a client of %s', (year, options) => {
    let client
    beforeAll(async () => { client = await connect(options) })
    afterAll(() => client.close())

    const call = (name, args) => client.callTool({ name, arguments: args })
    const refusal = async (name, args) => {
        const result = await call(name, args)
        expect(result.isError, JSON.stringify(result)).toBe(true)
        return result.content[0].text
    }

    it('speaks that client’s protocol and says who it is', () => {
        expect(client.getNegotiatedProtocolVersion()).toMatch(new RegExp(`^${year}`))
        expect(client.getServerVersion()).toMatchObject({ name: 'linkopen', title: 'LinkOpen' })
        expect(client.getInstructions()).toContain('make_link')
    })

    it('lists three read-only tools that reach nothing outside the site', async () => {
        const { tools } = await client.listTools()
        expect(tools.map(tool => tool.name)).toEqual(['make_link', 'decode_link', 'list_app_link_formats'])
        for (const tool of tools) {
            expect(tool.annotations, tool.name).toEqual({ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false })
            expect(tool.title && tool.description && tool.outputSchema, tool.name).toBeTruthy()
            expect(tool.description, tool.name).not.toMatch(/offline/i)
        }
    })

    it('makes and reads the same links as /api/link', async () => {
        const urls = [...URL_SCHEMES.map(s => s.example), 'https://example.com/login', ' slack://open\n', 'obsidian://open?vault=Нотатки&file=日本 语']
        for (const url of urls) {
            for (const mode of ['auto', 'manual']) {
                const answer = await (await api(new Request(`https://linkopen.app/api/link?${new URLSearchParams({ url, mode, format: 'json' })}`))).json()
                const made = await call('make_link', { url, mode })
                expect(made.structuredContent).toEqual(answer)
                expect(JSON.parse(made.content[0].text)).toEqual(answer)
                expect((await call('decode_link', { link: answer.link })).structuredContent).toEqual(answer)
            }
        }
    })

    it('makes an auto link unless asked otherwise', async () => {
        expect((await call('make_link', { url: 'slack://open' })).structuredContent)
            .toEqual({ link: 'https://linkopen.app/1/slack%3A%2F%2Fopen', url: 'slack://open', mode: 'auto' })
    })

    it('says why it refuses', async () => {
        expect(await refusal('make_link', { url: 'javascript:alert(1)' })).toBe('javascript: links are not allowed')
        expect(await refusal('make_link', { url: 'open my note' })).toMatch(/must start with a scheme/)
        expect(await refusal('make_link', { url: '  ' })).toMatch(/empty/)
        expect(await refusal('make_link', { url: 'slack://open', mode: 'loud' })).toMatch(/mode/)
        expect(await refusal('decode_link', { link: 'https://example.com/1/slack%3A%2F%2Fopen' })).toBe('Not a valid LinkOpen link')
        expect(await refusal('decode_link', { link: 'https://linkopen.app/1/javascript%3Aalert(1)' })).toBe('Not a valid LinkOpen link')
    })

    it('takes links up to 2048 characters, like the site', async () => {
        const url = 'x://'.padEnd(2048, 'a')
        expect((await call('make_link', { url: ` ${url} ` })).structuredContent.url).toBe(url)
        expect(await refusal('make_link', { url: `${url}a` })).toMatch(/2048/)
        expect(await refusal('decode_link', { link: `https://linkopen.app/1/${url}` })).toMatch(/2048/)
    })

    it('lists the app link formats of the site', async () => {
        expect((await call('list_app_link_formats')).structuredContent).toEqual({ schemes: URL_SCHEMES })
    })
})

describe('/mcp over HTTP', () => {
    const list = { method: 'tools/list' }

    it('answers pages on any https site, extensions, desktop apps and local pages', async () => {
        for (const origin of [
            'https://example.com', 'chrome-extension://abc', 'app://obsidian.md', 'vscode-webview://abc', 'null',
            'http://tauri.localhost', 'http://localhost:6274', 'http://127.0.0.1:6274',
        ]) {
            const res = await post(list, { Origin: origin })
            expect(res.status, origin).toBe(200)
            expect(res.headers.get('access-control-allow-origin'), origin).toBe('*')
        }
    })

    it('refuses plain http pages from elsewhere', async () => {
        for (const origin of ['http://example.com', 'http://localhost.example.com', 'HTTP://example.com']) {
            expect((await post(list, { Origin: origin })).status, origin).toBe(403)
        }
    })

    // One request could otherwise hold thousands of calls, or a call and its
    // own cancellation, which left the answer open for good
    it('refuses batches', async () => {
        const body = ` [${JSON.stringify({ jsonrpc: '2.0', id: 1, ...list })}]`
        const res = await send(new Request(URL_MCP, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
            body,
        }))
        expect(res.status).toBe(400)
        expect(res.headers.get('access-control-allow-origin')).toBe('*')
        expect((await res.json()).error).toEqual({ code: -32600, message: 'Send one message per request' })
    })

    it('answers a browser’s preflight', async () => {
        const res = await send(new Request(URL_MCP, { method: 'OPTIONS', headers: { Origin: 'https://example.com' } }))
        expect(res.status).toBe(204)
        expect(res.headers.get('access-control-allow-origin')).toBe('*')
        expect(res.headers.get('access-control-allow-methods')).toContain('POST')
        expect(res.headers.get('access-control-allow-headers')).toBe('*')
    })

    it('has no sessions and no stream to open', async () => {
        for (const method of ['GET', 'DELETE']) {
            const res = await send(new Request(URL_MCP, { method }))
            expect(res.status, method).toBe(405)
            // Without this a browser client sees a network error, not a 405
            expect(res.headers.get('access-control-allow-origin'), method).toBe('*')
        }
        expect((await post(list)).headers.get('mcp-session-id')).toBeNull()
    })

    it('never logs what it gets', async () => {
        const spies = ['log', 'info', 'warn', 'error', 'debug'].map(name => vi.spyOn(console, name))
        for (const args of [{ url: 'obsidian://open?vault=Secret' }, { url: 'javascript:secret' }, { url: 7 }]) {
            await post({ method: 'tools/call', params: { name: 'make_link', arguments: args } })
        }
        await post({ method: 'nope', params: { secret: 1 } })
        for (const spy of spies) expect(spy).not.toHaveBeenCalled()
        vi.restoreAllMocks()
    })
})

describe('/.well-known/ai-catalog.json', () => {
    it('describes the server at /mcp', async () => {
        const res = catalog()
        expect(res.headers.get('content-type')).toBe('application/ai-catalog+json')
        expect(res.headers.get('access-control-allow-origin')).toBe('*')

        const { specVersion, entries } = await res.json()
        expect(specVersion).toBe('1.0')
        expect(entries).toHaveLength(1)
        expect(entries[0].type).toBe('application/mcp-server-card+json')

        const client = await connect()
        const { title, version, websiteUrl, icons } = client.getServerVersion()
        await client.close()
        const card = entries[0].data
        expect(card).toMatchObject({ title, version, websiteUrl, icons, remotes: [{ type: 'streamable-http', url: URL_MCP }] })
        // Limits of the server card schema
        expect(card.name).toMatch(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/)
        expect(card.description.length).toBeLessThanOrEqual(100)
    })
})
