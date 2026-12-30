// Smoke test for the live site. Checks that pages load, that every old
// shortlink.studio link still forwards to the same path on linkopen.app, and
// that the badge, link API and MCP server respond correctly.
//
//   node scripts/check-site.mjs                 # check production once
//   node scripts/check-site.mjs --retries 4     # retry failures (right after a deploy)
//   node scripts/check-site.mjs --base http://localhost:3000 --skip-hosts
//
// Exits non-zero if any check fails. Runs in .github/workflows/production-checks.yml.

import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { encode, decode } from '../utils/codec.js'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
    const i = args.indexOf(name)
    return i === -1 ? fallback : args[i + 1]
}
const BASE = flag('--base', 'https://linkopen.app').replace(/\/$/, '')
const RETRIES = Number(flag('--retries', 0))
const SKIP_HOSTS = args.includes('--skip-hosts')
const OLD_HOSTS = ['shortlink.studio', 'www.shortlink.studio', 'www.linkopen.app']

const APP_LINK = 'obsidian://open?vault=My%20Vault&file=Projects%2FRoadmap'
const SHARED_PATH = '/s/' + encode(APP_LINK, '1')
const LEGACY_PATH = '/1/' + encodeURIComponent('things:///add?title=Buy%20milk%20%26%20eggs')

const get = (url, init = {}) => fetch(url, { redirect: 'manual', ...init })
const sleep = ms => new Promise(r => setTimeout(r, ms))

function expect(cond, message) {
    if (!cond) throw new Error(message)
}

const checks = []
const check = (name, fn) => checks.push({ name, fn })

// Pages
for (const path of [
    '/', '/about', '/contact', '/tools', '/obsidian-links', '/integrations',
    '/tools/url-compatibility-checker', '/tools/deep-link-builder',
    '/tools/markdown-link-generator', '/tools/url-scheme-registry', '/tools/readme-badge',
    '/integrations/api', '/integrations/obsidian', '/integrations/zotero', '/integrations/vscode', '/integrations/n8n', '/integrations/apple-shortcuts',
    '/integrations/mcp', '/integrations/docs-sites', '/integrations/github-action', '/privacy', '/terms', '/brand',
    '/openapi.json', '/schemes.json', '/brand/icon-128.png', '/brand/tile-440x280.png',
    '/.well-known/ai-catalog.json', '/sitemap.xml', '/robots.txt', '/llms.txt', '/a1cccb780ba2cbcb2e123d0e037f417d.txt',
]) {
    check(`page ${path}`, async () => {
        const res = await get(BASE + path)
        expect(res.status === 200, `status ${res.status}`)
    })
}

check('homepage canonical', async () => {
    const html = await (await get(BASE + '/')).text()
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    expect(canonical === 'https://linkopen.app', `canonical is ${canonical}`)
})

// Shared links open the right target
check('shared /s/ link shows its target', async () => {
    const res = await get(BASE + SHARED_PATH)
    const html = await res.text()
    expect(res.status === 200, `status ${res.status}`)
    expect(html.includes(APP_LINK.replaceAll('&', '&amp;')), 'target URL missing from the page')
})

check('legacy /1/ link shows its target', async () => {
    const res = await get(BASE + LEGACY_PATH)
    const html = await res.text()
    expect(res.status === 200, `status ${res.status}`)
    expect(html.includes('things:///add?title=Buy%20milk%20%26%20eggs'), 'target URL missing from the page')
})

// A legacy link an app decoded on the way: the server merges the slashes of
// its :// (a 308 to this address), and its query becomes the page's
check('decoded legacy /1/ link shows its whole target', async () => {
    const res = await get(BASE + '/1/altstore:/install?url=https%3A%2F%2Fexample.com%2Fapp.ipa')
    const html = await res.text()
    expect(res.status === 200, `status ${res.status}`)
    expect(html.includes('altstore://install?url=https%3A%2F%2Fexample.com%2Fapp.ipa'), 'target URL missing from the page')
})

check('decoded legacy link keeps the spaces in its query', async () => {
    const html = await (await get(BASE + '/0/obsidian:/open?vault=My%20Vault&file=Inbox')).text()
    expect(html.includes('obsidian://open?vault=My%20Vault&amp;file=Inbox'), 'target URL missing from the page')
})

// Without a scheme the browser reads the target as a path on this site
for (const path of ['/1/spotify', '/1/' + encodeURIComponent('//example.com')]) {
    check(`link without a scheme is refused: ${path}`, async () => {
        const html = await (await get(BASE + path)).text()
        expect(html.includes('This link can’t be opened'), 'invalid-link page missing')
        expect(!html.includes('Opening link…'), 'page still opens the link')
    })
}

// Shared-link addresses never leave as a referrer, even when the link 404s
for (const path of [SHARED_PATH, LEGACY_PATH, '/s/not/a/page']) {
    check(`referrer policy ${path.slice(0, 40)}`, async () => {
        const res = await get(BASE + path)
        const policy = res.headers.get('referrer-policy')
        expect(policy === 'origin', `Referrer-Policy is ${policy}`)
    })
}

// Nor does a prefill link (/?url=<app link>), while the plain converter keeps the site-wide policy
check('referrer policy prefill link', async () => {
    const policy = (await get(`${BASE}/?url=${encodeURIComponent(APP_LINK)}`)).headers.get('referrer-policy')
    expect(policy === 'origin', `Referrer-Policy is ${policy}`)
})
check('referrer policy converter', async () => {
    const policy = (await get(BASE + '/')).headers.get('referrer-policy')
    expect(policy === 'strict-origin-when-cross-origin', `Referrer-Policy is ${policy}`)
})

// Old domains forward with the exact path and query
if (!SKIP_HOSTS) {
    for (const host of OLD_HOSTS) {
        for (const path of ['/', SHARED_PATH, LEGACY_PATH, '/tools/deep-link-builder?x=1&y=%2F']) {
            check(`redirect https://${host}${path.slice(0, 40)}`, async () => {
                const res = await get(`https://${host}${path}`)
                const location = res.headers.get('location')
                expect([301, 308].includes(res.status), `status ${res.status}`)
                expect(location === 'https://linkopen.app' + path, `location ${location}`)
            })
        }
    }
}

// Badges
check('badge /badge/vscode.svg', async () => {
    const res = await get(BASE + '/badge/vscode.svg')
    expect(res.status === 200, `status ${res.status}`)
    expect((res.headers.get('content-type') || '').includes('image/svg+xml'), `content-type ${res.headers.get('content-type')}`)
})

// Link API
const api = (params) => get(`${BASE}/api/link?${new URLSearchParams(params)}`)

check('api: app link → auto link that decodes back', async () => {
    const res = await api({ url: APP_LINK })
    const link = (await res.text()).trim()
    expect(res.status === 200, `status ${res.status}`)
    expect(link.startsWith('https://linkopen.app/'), `link ${link}`)
    const path = new URL(link).pathname
    if (path.startsWith('/s/')) {
        const { url, type } = decode(path.slice(3))
        expect(url === APP_LINK && type === '1', `decoded ${type} ${url}`)
    } else {
        expect(path.startsWith('/1/'), `path ${path}`)
    }
})

check('api: https link is forced to manual', async () => {
    const res = await api({ url: 'https://example.com/login' })
    const link = (await res.text()).trim()
    expect(res.status === 200, `status ${res.status}`)
    const path = new URL(link).pathname
    const type = path.startsWith('/s/') ? decode(path.slice(3)).type : path.split('/')[1]
    expect(type === '0', `type ${type}`)
})

check('api: a link reads back to its app link', async () => {
    const made = (await (await api({ url: APP_LINK })).text()).trim()
    const res = await api({ link: made, format: 'json' })
    const body = await res.json()
    expect(res.status === 200, `status ${res.status}`)
    expect(body.url === APP_LINK && body.mode === 'auto', `read ${JSON.stringify(body)}`)
})

check('api: a link with a trailing slash reads like its page', async () => {
    const res = await api({ link: 'https://linkopen.app/1/slack%3A%2F%2Fopen/' })
    expect(res.status === 200, `status ${res.status}`)
    expect((await res.text()).trim() === 'slack://open', 'wrong app link')
})

check('api: another site’s link is refused', async () => {
    const res = await api({ link: 'https://example.com/1/slack%3A%2F%2Fopen' })
    expect(res.status === 400, `status ${res.status}`)
})

check('api: javascript: is refused', async () => {
    const res = await api({ url: 'javascript:alert(1)' })
    expect(res.status === 400, `status ${res.status}`)
})

// MCP server, through the official client. By default it opens with initialize,
// like the assistants on older protocol versions; 'auto' starts from the newest.
for (const mode of ['legacy', 'auto']) {
    check(`mcp: a client connects, lists the tools and makes a link (${mode})`, async () => {
        const client = new Client({ name: 'check-site', version: '1.0.0' }, { versionNegotiation: { mode } })
        try {
            await client.connect(new StreamableHTTPClientTransport(new URL(BASE + '/mcp')))
            const tools = (await client.listTools()).tools.map(tool => tool.name).join()
            expect(tools === 'make_link,decode_link,list_app_link_formats', `tools ${tools}`)
            const { structuredContent } = await client.callTool({ name: 'make_link', arguments: { url: 'slack://open' } })
            expect(structuredContent?.link === 'https://linkopen.app/1/slack%3A%2F%2Fopen', `made ${JSON.stringify(structuredContent)}`)
        } finally {
            await client.close()
        }
    })
}

// Run
let failed = 0
for (const { name, fn } of checks) {
    let error
    for (let attempt = 0; attempt <= RETRIES; attempt++) {
        try {
            await fn()
            error = null
            break
        } catch (e) {
            error = e
            if (attempt < RETRIES) await sleep(15000)
        }
    }
    if (error) {
        failed++
        console.log(`FAIL ${name}: ${error.message}`)
    } else {
        console.log(`ok   ${name}`)
    }
}

console.log(`\n${checks.length - failed}/${checks.length} checks passed against ${BASE}`)
process.exit(failed ? 1 : 0)
