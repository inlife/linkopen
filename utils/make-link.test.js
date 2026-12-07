import { describe, it, expect } from 'vitest'
import { legacyTarget, makeLink, readLink } from './make-link'
import { URL_SCHEMES } from './data/url-schemes'
import { decode, shouldCompress } from './codec'

// Reads a link back the way the /s/ and /<type>/ routes do.
function parse(link) {
    const path = link.slice('https://linkopen.app/'.length)
    if (path.startsWith('s/')) {
        const { url, type } = decode(decodeURIComponent(path.slice(2)))
        return { url, type, compressed: true }
    }
    const slash = path.indexOf('/')
    return {
        type: path.slice(0, slash),
        url: decodeURIComponent(path.slice(slash + 1)),
        compressed: false,
    }
}

const OBSIDIAN = 'obsidian://open?vault=Notes&file=Projects%2FRoadmap'
const SLACK = 'slack://open'

describe('makeLink', () => {
    it('makes an auto link for a custom scheme by default', () => {
        const link = makeLink(OBSIDIAN)
        expect(link.startsWith('https://linkopen.app/s/1')).toBe(true)
        expect(parse(link)).toEqual({ url: OBSIDIAN, type: '1', compressed: true })
    })

    it('makes a manual link when auto is false', () => {
        const link = makeLink(OBSIDIAN, { auto: false })
        expect(link.startsWith('https://linkopen.app/s/0')).toBe(true)
        expect(parse(link)).toEqual({ url: OBSIDIAN, type: '0', compressed: true })
    })

    it('uses the legacy path when it is shorter', () => {
        expect(makeLink(SLACK)).toBe('https://linkopen.app/1/slack%3A%2F%2Fopen')
        expect(makeLink(SLACK, { auto: false })).toBe('https://linkopen.app/0/slack%3A%2F%2Fopen')
    })

    it('always makes website links manual', () => {
        for (const url of ['https://example.com/a?b=1&c=%2F', 'HTTP://example.com', 'https://github.com/inlife/linkopen/releases/latest/download/app.zip']) {
            expect(parse(makeLink(url)).type).toBe('0')
            expect(parse(makeLink(url, { auto: true })).type).toBe('0')
            expect(parse(makeLink(url, { auto: false })).type).toBe('0')
        }
    })

    it('refuses script-running schemes', () => {
        expect(() => makeLink('javascript:alert(1)')).toThrow(/javascript: links are not allowed/)
        expect(() => makeLink(' JavaScript:alert(1)')).toThrow(/not allowed/)
        expect(() => makeLink('data:text/html,<b>hi</b>')).toThrow(/data: links are not allowed/)
        expect(() => makeLink('vbscript:msgbox', { auto: false })).toThrow(/vbscript: links are not allowed/)
    })

    it('refuses empty input', () => {
        expect(() => makeLink('')).toThrow(/empty/)
        expect(() => makeLink('   \n')).toThrow(/empty/)
        expect(() => makeLink()).toThrow(/empty/)
        expect(() => makeLink(null)).toThrow(/empty/)
    })

    it('refuses links without a scheme', () => {
        expect(() => makeLink('spotify')).toThrow(/scheme/)
        expect(() => makeLink('my_app://x')).toThrow(/scheme/)
    })

    it('round-trips through decode()', () => {
        const urls = [
            OBSIDIAN,
            'obsidian://adv-uri?vault=My%20Vault&filepath=Daily%2F2026-10-31.md&heading=Tasks',
            'zoommtg://zoom.us/join?action=join&confno=123456789&pwd=abc',
            'spotify:track:6rqhFgbbKwnb9MLmUQDhG6',
            'vscode://file/Users/me/project/src/index.js:12:4',
            'myapp://open?q=caf%C3%A9&emoji=%F0%9F%94%97',
            'notion://www.notion.so/0123456789abcdef0123456789abcdef',
        ]
        for (const url of urls) {
            for (const auto of [true, false]) {
                const parsed = parse(makeLink(url, { auto }))
                expect(parsed.url).toBe(url)
                expect(parsed.type).toBe(auto ? '1' : '0')
            }
        }
    })

    it('matches the path the tools built before makeLink existed', () => {
        for (const url of [OBSIDIAN, SLACK, 'zoommtg://zoom.us/join?action=join&confno=123']) {
            const result = shouldCompress(url, '1')
            const path = result.useCompression ? `s/${result.compressed}` : result.legacy
            expect(makeLink(url)).toBe(`https://linkopen.app/${path}`)
        }
    })
})

describe('readLink', () => {
    it('reads the app link and what the page does with it', () => {
        expect(readLink('https://linkopen.app/s/1kAHDkPYC4KYM6PAHBJAdgIzADyA')).toEqual({ url: 'obsidian://open?vault=Notes&file=Inbox', mode: 'auto' })
        expect(readLink('https://linkopen.app/0/slack%3A%2F%2Fopen')).toEqual({ url: 'slack://open', mode: 'manual' })
        expect(readLink('https://linkopen.app/1/slack%3A%2F%2Fopen')).toEqual({ url: 'slack://open', mode: 'auto' })
        // Website links never open on their own
        expect(readLink('https://linkopen.app/1/https%3A%2F%2Fexample.com')).toEqual({ url: 'https://example.com', mode: 'manual' })
    })

    it('reads links an app decoded on the way', () => {
        expect(readLink('https://linkopen.app/1/altstore:/install?url=https%3A%2F%2Fexample.com%2Fapp.ipa')).toEqual({ url: 'altstore://install?url=https%3A%2F%2Fexample.com%2Fapp.ipa', mode: 'auto' })
        expect(readLink('https://linkopen.app/0/obsidian://open?vault=My%20Vault')).toEqual({ url: 'obsidian://open?vault=My%20Vault', mode: 'manual' })
        expect(readLink('https://linkopen.app/s/1kAHDkPYC4KYM6PAHBJAdgIzADyA/extra')).toBe(null)
    })

    it('reads a link the way its page opens after the server drops a trailing / or a doubled one', () => {
        expect(readLink('https://linkopen.app/1/slack%3A%2F%2Fopen/')).toEqual({ url: 'slack://open', mode: 'auto' })
        expect(readLink('https://linkopen.app/s/1kAHDkPYC4KYM6PAHBJAdgIzADyA/')).toEqual({ url: 'obsidian://open?vault=Notes&file=Inbox', mode: 'auto' })
        expect(readLink('https://linkopen.app/s//1kAHDkPYC4KYM6PAHBJAdgIzADyA')).toEqual({ url: 'obsidian://open?vault=Notes&file=Inbox', mode: 'auto' })
        expect(readLink('https://linkopen.app/1/altstore:/install/?url=x')).toEqual({ url: 'altstore://install?url=x', mode: 'auto' })
        expect(readLink('https://linkopen.app/1/altstore://install')).toEqual({ url: 'altstore://install', mode: 'auto' })
        expect(readLink('https://linkopen.app/0/https://example.com//a//b/')).toEqual({ url: 'https://example.com/a/b', mode: 'manual' })
        // The page gets things:/add, so the third slash is gone there too
        expect(readLink('https://linkopen.app/1/things:///add')).toEqual({ url: 'things://add', mode: 'auto' })
    })

    it('reads links on the other hosts that open on linkopen.app', () => {
        for (const host of ['www.linkopen.app', 'shortlink.studio', 'www.shortlink.studio']) {
            expect(readLink(`https://${host}/0/slack%3A%2F%2Fopen`)?.url).toBe('slack://open')
        }
        expect(readLink('http://linkopen.app/0/slack%3A%2F%2Fopen?ref=x#y')?.url).toBe('slack://open')
        // The default port is no port at all
        expect(readLink('https://linkopen.app:443/0/slack%3A%2F%2Fopen')?.url).toBe('slack://open')
    })

    it('refuses what the pages would show as invalid, or not open at all', () => {
        for (const link of [
            'https://example.com/s/1kAHDkPYC4KYM6PAHBJAdgIzADyA',
            'https://linkopen.app.example.com/0/slack%3A%2F%2Fopen',
            'https://linkopen.app:8443/0/slack%3A%2F%2Fopen',
            'http://linkopen.app:443/0/slack%3A%2F%2Fopen',
            'ftp://linkopen.app/0/slack%3A%2F%2Fopen',
            'https://linkopen.app/s/zzzz',
            'https://linkopen.app/s/',
            'https://linkopen.app/1/',
            'https://linkopen.app/2/slack%3A%2F%2Fopen',
            'https://linkopen.app/1/javascript%3Aalert(1)',
            'https://linkopen.app/1/spotify',
            'https://linkopen.app/1/%E0%A4%A',
            'https://linkopen.app/tools',
            'linkopen.app/0/slack%3A%2F%2Fopen',
            'slack://open',
            '',
        ]) {
            expect(readLink(link), link).toBe(null)
        }
    })

    it('reads back every link makeLink makes', () => {
        const urls = [...URL_SCHEMES.map(s => s.example), OBSIDIAN, 'https://example.com/login?next=%2F', 'myapp://open?q=caf%C3%A9&emoji=%F0%9F%94%97']
        for (const url of urls) {
            for (const auto of [true, false]) {
                const mode = auto && !/^https?:/.test(url) ? 'auto' : 'manual'
                expect(readLink(makeLink(url, { auto })), url).toEqual({ url, mode })
            }
        }
    })
})

describe('legacyTarget', () => {
    it('decodes a link as LinkOpen encodes it, and leaves its address query alone', () => {
        expect(legacyTarget('obsidian%3A%2F%2Fopen%3Fvault%3DMy%2520Vault', '?fbclid=1')).toBe('obsidian://open?vault=My%20Vault')
        expect(legacyTarget('spotify:track:6rqhFgbbKwnb9MLmUQDhG6')).toBe('spotify:track:6rqhFgbbKwnb9MLmUQDhG6')
    })

    it('puts back the :// and the query of a link that came decoded', () => {
        // What the server turns /1/altstore://install?url=… into
        expect(legacyTarget('altstore:/install', '?url=https%3A%2F%2Fexample.com%2Fapp.ipa')).toBe('altstore://install?url=https%3A%2F%2Fexample.com%2Fapp.ipa')
        expect(legacyTarget('exampleapp:/show/00000000-0000-4000-8000-000000000000/notes')).toBe('exampleapp://show/00000000-0000-4000-8000-000000000000/notes')
        expect(legacyTarget('obsidian://open', '?vault=My%20Vault')).toBe('obsidian://open?vault=My%20Vault')
        expect(legacyTarget('obsidian:/open', '?vault=My+Vault&q=a%2Bb')).toBe('obsidian://open?vault=My%20Vault&q=a%2Bb')
        expect(legacyTarget('https:/example.com/a/b')).toBe('https://example.com/a/b')
    })

    it('reads every link makeLink makes the long way', () => {
        for (const url of URL_SCHEMES.map(s => s.example)) {
            const link = makeLink(url, { auto: false })
            const path = new URL(link).pathname
            if (path.startsWith('/0/')) expect(legacyTarget(path.slice(3), '?ref=x')).toBe(url)
        }
    })
})
