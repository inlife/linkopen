// The shape of a link someone made, with every value taken out: what the
// link_made analytics event carries (components/site-analytics.js). /privacy
// describes it; keep the two in step.
//
//   obsidian://open?vault=Work&file=Plans  →  obsidian://open?file&vault
//   https://acme.slack.com/archives/C0001  →  https://*.slack.com/:text/:id
//   spotify:track:6rqhFgbbKwnb9MLmUQDhG6   →  spotify::id
//
// The scheme stays. A host without dots stays only when it's an action an
// app on the scheme list uses (open, channel, x-callback-url), since in other
// apps it may be a name. A domain stays cut to its last two labels plus www,
// so the acme in acme.slack.com goes. A user name, a port, an address or a
// server name never stays. Every path segment becomes :id (it has a digit)
// or :text. Query parameters keep their names when they look like names
// (vault, node-id), never their values. So a vault, file, id or token never
// survives.

import { schemeOf } from 'utils/link-policy'
import { URL_SCHEMES } from 'utils/data/url-schemes'

// scheme : //authority path ?query
const PARTS = /^[^:]*:(?:\/\/([^/?#]*))?([^?#]*)(?:\?([^#]*))?/
// Schemes whose host is a machine, often a private one, not an action
const SERVER_SCHEMES = ['afp', 'file', 'ftp', 'ftps', 'nfs', 'rdp', 'sftp', 'smb', 'ssh', 'telnet', 'vnc']
// A host label without digits: open, x-callback-url, zoom
const HOST_LABEL = /^[a-z][a-z_-]*$/
// A parameter name an app would choose: vault, x-success, node-id, page2
const PARAM_NAME = /^[a-z_-]{1,32}[0-9]?$/i
// The hosts without dots that the scheme list's examples use
const ACTION_HOSTS = new Set(URL_SCHEMES
    .map(({ example }) => example.match(PARTS)[1]?.toLowerCase())
    .filter(host => host && HOST_LABEL.test(host)))
const MAX_SEGMENTS = 8
// The longest event parameter value Google Analytics keeps
const MAX_LENGTH = 100

function decoded(part) {
    try {
        return decodeURIComponent(part)
    } catch {
        return part
    }
}

function hostShape(scheme, authority) {
    // user:password@ and :port are values, never part of the host
    const host = authority.replace(/^.*@/, '').replace(/:\d*$/, '').toLowerCase()
    if (host === '') return ''
    if (SERVER_SCHEMES.includes(scheme)) return ':host'
    const labels = host.split('.')
    if (labels.length === 1) return ACTION_HOSTS.has(host) ? host : ':host'
    if (!labels.every(label => HOST_LABEL.test(label))) return ':host'
    return labels.map((label, i) => i >= labels.length - 2 || label === 'www' ? label : '*').join('.')
}

function pathShape(path) {
    const segments = path.split('/')
    const shape = segments
        .slice(0, MAX_SEGMENTS + 1)
        .map(segment => segment === '' ? '' : /[0-9]/.test(decoded(segment)) ? ':id' : ':text')
        .join('/')
    return segments.length > MAX_SEGMENTS + 1 ? `${shape}/…` : shape
}

function paramsShape(query) {
    const names = new Set()
    for (const pair of query.split('&')) {
        if (pair === '') continue
        // A bare ?Inbox is a value, not a name
        const name = pair.includes('=') ? decoded(pair.slice(0, pair.indexOf('='))) : ''
        names.add(PARAM_NAME.test(name) ? name : ':text')
    }
    return [...names].sort().join('&')
}

const clip = text => text.length > MAX_LENGTH ? text.slice(0, MAX_LENGTH - 1) + '…' : text

// { scheme, host, app, path, params, pattern } for an app link, or null when
// it has no scheme. app is scheme and host together (obsidian://open, or
// spotify: for a link without //), the field to group by.
export function linkPattern(url) {
    const scheme = schemeOf(url)
    if (!scheme) return null
    const [, authority, path, query = ''] = url.trim().match(PARTS)
    const host = authority === undefined ? '' : hostShape(scheme, authority)
    const app = authority === undefined ? `${scheme}:` : `${scheme}://${host}`
    const params = paramsShape(query)
    const shape = pathShape(path)
    return {
        scheme: clip(scheme),
        host: clip(host),
        app: clip(app),
        path: clip(shape),
        params: clip(params),
        pattern: clip(app + shape + (params ? `?${params}` : '')),
    }
}

// The link_made event for an app link and the LinkOpen link made from it:
// the pattern, plus the kind of LinkOpen link (/s/1 and /1 open the app right
// away, /s/0 and /0 ask first). Null if either isn't what it should be.
export function linkMadeEvent(url, link) {
    const pattern = linkPattern(url)
    let form = null
    try {
        form = new URL(link).pathname.match(/^\/(s\/[01]|[01]\/)/)?.[1].replace(/\/$/, '')
    } catch {
        // not a link
    }
    if (!pattern || !form) return null
    return { ...pattern, mode: form.endsWith('1') ? 'auto' : 'manual', form: `/${form}` }
}
