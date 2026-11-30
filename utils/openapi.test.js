import { describe, it, expect } from 'vitest'
import { GET } from '../app/api/link/route'
import { EXAMPLES, OPENAPI } from './openapi'

const call = query => GET(new Request(`https://linkopen.app/api/link?${new URLSearchParams(query)}`))
const operation = OPENAPI.paths['/api/link'].get
const param = name => operation.parameters.find(p => p.name === name)

describe('/openapi.json describes /api/link as it behaves', () => {
    for (const [name, example] of Object.entries(EXAMPLES)) {
        it(`example ${name}`, async () => {
            const res = await call(example.query)
            expect(res.status).toBe(example.status)
            const json = typeof example.body === 'object'
            expect(res.headers.get('content-type')).toContain(json ? 'application/json' : 'text/plain')
            expect(res.headers.get('access-control-allow-origin')).toBe('*')
            expect(json ? await res.json() : await res.text()).toEqual(example.body)
        })
    }

    it('lists every example under its status and content type', () => {
        for (const [name, example] of Object.entries(EXAMPLES)) {
            const type = typeof example.body === 'object' ? 'application/json' : 'text/plain'
            expect(operation.responses[example.status].content[type].examples[name].value).toEqual(example.body)
        }
    })

    it('ignores mode when reading a link back', async () => {
        const res = await call({ link: 'https://linkopen.app/0/slack%3A%2F%2Fopen', mode: 'fast', format: 'json' })
        expect(await res.json()).toEqual({ link: 'https://linkopen.app/0/slack%3A%2F%2Fopen', url: 'slack://open', mode: 'manual' })
    })

    it('reads back every link it makes', async () => {
        for (const url of ['obsidian://open?vault=Notes&file=Inbox', 'slack://open', 'https://example.com/login', 'spotify:track:6rqhFgbbKwnb9MLmUQDhG6']) {
            for (const mode of ['auto', 'manual']) {
                const made = await (await call({ url, mode, format: 'json' })).json()
                const read = await (await call({ link: made.link, format: 'json' })).json()
                expect(read).toEqual(made)
            }
        }
    })

    it('rejects the values the parameters leave out', async () => {
        expect(param('mode').schema.enum).toEqual(['auto', 'manual'])
        expect(param('format').schema.enum).toEqual(['text', 'json'])
        expect((await call({ url: 'slack://open', mode: 'fast' })).status).toBe(400)
        expect(await (await call({ url: 'slack://open', format: 'xml' })).text()).toBe('format must be text or json')
    })

    it('has the length limit and every error message the route gives', async () => {
        const max = param('url').schema.maxLength
        expect(param('link').schema.maxLength).toBe(max)
        expect((await call({ url: 'x:' + 'a'.repeat(max - 2) })).status).toBe(200)
        expect((await call({ url: 'x:' + 'a'.repeat(max - 1) })).status).toBe(400)
        const link = 'https://linkopen.app/0/x%3A'
        expect((await call({ link: link + 'a'.repeat(max - link.length) })).status).toBe(200)
        expect((await call({ link: link + 'a'.repeat(max - link.length + 1) })).status).toBe(400)

        const messages = OPENAPI.components.schemas.ErrorMessage.examples
        const given = await Promise.all([
            {},
            { url: 'x:' + 'a'.repeat(max) },
            { url: 'Roadmap' },
            { url: 'javascript:alert(1)' },
            { url: 'slack://open', mode: 'fast' },
            { url: 'slack://open', format: 'xml' },
            { url: 'slack://open', link: 'https://linkopen.app/0/slack%3A%2F%2Fopen' },
            { link: 'https://linkopen.app/0/' + 'a'.repeat(max) },
            { link: 'https://example.com/0/slack%3A%2F%2Fopen' },
        ].map(async q => (await call(q)).text()))
        expect(given).toEqual(messages)
    })
})
