import { decode, shouldCompress } from 'utils/codec'
import { isBlockedUrl, isOpenableUrl, isWebUrl, schemeOf } from 'utils/link-policy'

export const LINK_ORIGIN = 'https://linkopen.app'

// Hosts whose links open on linkopen.app. Links made before the rename point
// at shortlink.studio, which forwards them (next.config.js).
const LINK_HOSTS = ['linkopen.app', 'www.linkopen.app', 'shortlink.studio', 'www.shortlink.studio']

// Builds the shareable https link for an app link. One place for the rules in
// utils/link-policy: website links always get the confirmation page (type '0'),
// and links without a scheme or with a script-running one are refused. The URL
// is encoded exactly as given (no trimming), so callers that want trimming do
// it themselves.
//
// Picks the compressed /s/ path or the legacy /<type>/<encoded> path,
// whichever is shorter.
export function makeLink(url, { auto = true } = {}) {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new Error('URL is empty')
    }
    if (!schemeOf(url)) {
        throw new Error('URL must start with a scheme, like obsidian:')
    }
    if (isBlockedUrl(url)) {
        throw new Error(`${schemeOf(url)}: links are not allowed`)
    }

    const type = auto && !isWebUrl(url) ? '1' : '0'
    const result = shouldCompress(url, type)
    const path = result.useCompression ? `s/${result.compressed}` : result.legacy
    return `${LINK_ORIGIN}/${path}`
}

// The other way: the app link inside a LinkOpen link, read the way the
// /s/[data] and /[type]/[url] pages read it, or null when it isn't one or
// its page would show "invalid". mode is what the page does when opened:
// auto opens the app right away, manual shows an Open link button first.
export function readLink(link) {
    let parsed
    try {
        parsed = new URL(link)
    } catch {
        return null
    }
    if (!['http:', 'https:'].includes(parsed.protocol) || !LINK_HOSTS.includes(parsed.hostname)) return null

    const [, prefix, segment] = parsed.pathname.split('/')
    let target = null
    try {
        if (prefix === 's' && segment) target = decode(decodeURIComponent(segment))
        if ((prefix === '0' || prefix === '1') && segment) target = { url: decodeURIComponent(segment), type: prefix }
    } catch {
        // Not a link the pages can read
    }
    if (!target || !isOpenableUrl(target.url)) return null

    const mode = target.type === '1' && !isWebUrl(target.url) ? 'auto' : 'manual'
    return { url: target.url, mode }
}
