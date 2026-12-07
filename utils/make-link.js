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

// The app link in a legacy /0/ or /1/ address, from the path after /<type>/
// as it arrived and the address's query. LinkOpen encodes the link, so no
// slash is left in it. A path with slashes came decoded by an app on the way,
// and then the link's own query is the address's, and the server has merged
// the slashes of its :// into one (it answers /1/altstore://install with a
// 308 to /1/altstore:/install). Both are put back. A scheme:/// link, rare
// in apps (things:///add), comes back with two slashes. In the query a + is a
// space (Next.js writes spaces that way when it hands the query on), but apps
// read it as a plus sign, so it goes back to %20.
const MERGED_SLASHES = /^([a-z][a-z0-9+.-]*):\/(?!\/)/i

export function legacyTarget(rest, search = '') {
    if (!rest.includes('/')) return decodeURIComponent(rest)
    return rest.replace(MERGED_SLASHES, '$1://') + search.replaceAll('+', '%20')
}

// The other way: the app link inside a LinkOpen link, read the way the
// /s/[data] and /[type]/[...url] pages read it, or null when it isn't one or
// its page would show "invalid". mode is what the page does when opened:
// auto opens the app right away, manual shows an Open link button first.
// A link with a port other than the default has no page to open.
export function readLink(link) {
    let parsed
    try {
        parsed = new URL(link)
    } catch {
        return null
    }
    if (!['http:', 'https:'].includes(parsed.protocol) || !LINK_HOSTS.includes(parsed.hostname) || parsed.port) return null

    // The path as the page sees it: the server answers a path with // or a
    // trailing / with a 308 to one without (/1/x/ to /1/x, /s//x to /s/x)
    const path = parsed.pathname.replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1')

    // /s/<data> is one segment; after /0/ or /1/ the rest of the path is the link
    const prefix = path.slice(0, 3)
    const rest = path.slice(3)
    let target = null
    try {
        if (prefix === '/s/' && rest && !rest.includes('/')) target = decode(decodeURIComponent(rest))
        if ((prefix === '/0/' || prefix === '/1/') && rest) target = { url: legacyTarget(rest, parsed.search), type: prefix[1] }
    } catch {
        // Not a link the pages can read
    }
    if (!target || !isOpenableUrl(target.url)) return null

    const mode = target.type === '1' && !isWebUrl(target.url) ? 'auto' : 'manual'
    return { url: target.url, mode }
}
