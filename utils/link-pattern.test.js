import { describe, it, expect } from 'vitest'
import { linkMadeEvent, linkPattern } from './link-pattern'
import { makeLink } from './make-link'
import { URL_SCHEMES } from './data/url-schemes'

const pattern = url => linkPattern(url).pattern

describe('linkPattern', () => {
    it('keeps the scheme, the host and the parameter names', () => {
        expect(linkPattern('obsidian://open?vault=Work&file=Plans%2FQ3')).toEqual({
            scheme: 'obsidian',
            host: 'open',
            app: 'obsidian://open',
            path: '',
            params: 'file&vault',
            pattern: 'obsidian://open?file&vault',
        })
        expect(pattern('slack://channel?team=T0001&id=C0001')).toBe('slack://channel?id&team')
        expect(pattern('shortcuts://x-callback-url/run-shortcut?name=Log&x-success=raycast%3A%2F%2F')).toBe('shortcuts://x-callback-url/:text?name&x-success')
        expect(pattern('figma://file/AbC123xYz?node-id=1-23')).toBe('figma://file/:id?node-id')
    })

    it('replaces every path segment with :id or :text', () => {
        expect(pattern('obsidian://adv-uri/My%20Vault/Projects/Roadmap')).toBe('obsidian://adv-uri/:text/:text/:text')
        expect(pattern('discord://discord.com/channels/1234/5678')).toBe('discord://discord.com/:text/:id/:id')
        expect(pattern('vscode://file/Users/me/project/src/index.js:12:4')).toBe('vscode://file/:text/:text/:text/:text/:id')
        expect(pattern('things:///show?id=today')).toBe('things:///:text?id')
        expect(pattern('https://example.com/')).toBe('https://example.com/')
    })

    it('replaces the whole path of a link without //', () => {
        expect(linkPattern('spotify:track:6rqhFgbbKwnb9MLmUQDhG6')).toMatchObject({ app: 'spotify:', host: '', path: ':id', pattern: 'spotify::id' })
        expect(pattern('mailto:someone@example.com?subject=Hi&body=Hello')).toBe('mailto::text?body&subject')
        expect(pattern('tel:+15551234567')).toBe('tel::id')
    })

    it('keeps a domain but not the account in front of it', () => {
        expect(pattern('https://acme.slack.com/archives/C0001')).toBe('https://*.slack.com/:text/:id')
        expect(pattern('https://www.notion.so/My-Page-0123abcd')).toBe('https://www.notion.so/:id')
        expect(pattern('zoommtg://acme.zoom.us/join?confno=1')).toBe('zoommtg://*.zoom.us/:text?confno')
        expect(pattern('https://me.example.github.io/notes')).toBe('https://*.*.github.io/:text')
    })

    it('replaces hosts that are values: ids, users, ports, addresses, machines', () => {
        expect(linkPattern('x-devonthink-item://8E3F2B1C-0000-4000-8000-000000000000').host).toBe(':host')
        expect(pattern('facetime://jane@icloud.com')).toBe('facetime://icloud.com')
        expect(pattern('zoommtg://user:secret@zoom.us:8443/join')).toBe('zoommtg://zoom.us/:text')
        expect(pattern('http://192.168.1.20/admin')).toBe('http://:host/:text')
        expect(pattern('http://[::1]:3000/')).toBe('http://:host/')
        expect(pattern('ssh://jane@my-nas')).toBe('ssh://:host')
        expect(pattern('vnc://studio-mac')).toBe('vnc://:host')
        expect(pattern('message://%3c1234@mail.example.com%3e')).toBe('message://:host')
    })

    it('keeps a host without dots only when the scheme list uses it as an action', () => {
        expect(pattern('drafts://open?uuid=0000')).toBe('drafts://open?uuid')
        expect(pattern('bear://x-callback-url/open-note?id=1')).toBe('bear://x-callback-url/:text?id')
        expect(pattern('myapp://Work/Plans')).toBe('myapp://:host/:text')
        expect(pattern('raycast://extensions/raycast/clipboard-history')).toBe('raycast://:host/:text/:text')
    })

    it('drops values and replaces names that look like values', () => {
        expect(pattern('myapp://open?Inbox')).toBe('myapp://open?:text')
        expect(pattern('myapp://open?a8F3kQ29=1&tag=x&tag=y&&page2=3')).toBe('myapp://open?:text&page2&tag')
        expect(pattern('myapp://open?q=caf%C3%A9#Heading')).toBe('myapp://open?q')
        expect(pattern('myapp://open?')).toBe('myapp://open')
    })

    it('never lets a value through', () => {
        const values = ['Work', 'Plans', 'T0001', 'C0001', 'jane', 'secret', '8443', 'acme', 'Roadmap', 'today', 'Hello', '6rqhFgbbKwnb9MLmUQDhG6']
        const urls = [
            'obsidian://open?vault=Work&file=Plans',
            'slack://channel?team=T0001&id=C0001',
            'zoommtg://jane:secret@acme.zoom.us:8443/join?confno=Roadmap',
            'things:///show?id=today',
            'mailto:jane@example.com?body=Hello',
            'spotify:track:6rqhFgbbKwnb9MLmUQDhG6',
            'myapp://Work/Plans?Roadmap',
        ]
        for (const url of urls) {
            const sent = JSON.stringify(linkPattern(url))
            for (const value of values) expect(sent.toLowerCase(), url).not.toContain(value.toLowerCase())
        }
    })

    it('stays within what Google Analytics keeps', () => {
        const long = linkPattern(`myapp://open/${'a/'.repeat(30)}?${Array.from({ length: 40 }, (_, i) => `name${i % 10}=x`).join('&')}`)
        expect(long.path).toBe('/:text/:text/:text/:text/:text/:text/:text/:text/…')
        for (const value of Object.values(long)) expect(value.length).toBeLessThanOrEqual(100)
        expect(long.pattern.endsWith('…')).toBe(true)
    })

    it('reads every example in the scheme list', () => {
        for (const { example } of URL_SCHEMES) {
            const result = linkPattern(example)
            expect(result.pattern.startsWith(result.app), example).toBe(true)
        }
        expect(linkPattern('not a link')).toBe(null)
    })
})

describe('linkMadeEvent', () => {
    it('adds the kind of LinkOpen link', () => {
        const url = 'obsidian://open?vault=Work&file=Plans'
        expect(linkMadeEvent(url, makeLink(url))).toMatchObject({ app: 'obsidian://open', mode: 'auto', form: '/s/1' })
        expect(linkMadeEvent(url, makeLink(url, { auto: false }))).toMatchObject({ mode: 'manual', form: '/s/0' })
        expect(linkMadeEvent('slack://open', 'https://linkopen.app/1/slack%3A%2F%2Fopen')).toMatchObject({ mode: 'auto', form: '/1' })
        expect(linkMadeEvent('slack://open', 'https://linkopen.app/0/slack%3A%2F%2Fopen')).toMatchObject({ mode: 'manual', form: '/0' })
    })

    it('sends nothing for anything else', () => {
        expect(linkMadeEvent('slack://open', 'https://linkopen.app/tools')).toBe(null)
        expect(linkMadeEvent('slack://open', '')).toBe(null)
        expect(linkMadeEvent('Roadmap', 'https://linkopen.app/1/x')).toBe(null)
    })
})
