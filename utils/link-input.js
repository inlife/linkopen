import { isBlockedUrl, isWebUrl, schemeOf } from 'utils/link-policy'
import { appName } from 'utils/app-name'

// What someone has typed into the converter, read as they type it.

// Same limit as the link API (app/api/link/route.js)
export const MAX_LENGTH = 2048

// What the typed text is, and what the message by the field should say.
export function readInput(url) {
    if (!url) return { state: 'empty' }
    if (url.length > MAX_LENGTH) return { state: 'error', message: `That link is ${url.length} characters long. LinkOpen takes up to ${MAX_LENGTH}.` }
    const scheme = schemeOf(url)
    // Still typing the scheme itself ("sla", "obsidian"): not wrong yet
    if (!scheme && /^[a-zA-Z][a-zA-Z0-9+.\-]*$/.test(url)) return { state: 'typing', message: 'Keep going: an app link starts with its scheme and a colon, like slack: or obsidian:.' }
    if (!scheme) return { state: 'error', message: 'Start with the app’s scheme, like slack:// or obsidian://. Without it the link can’t open an app.' }
    if (isBlockedUrl(url)) return { state: 'error', message: `${scheme}: links can’t be shared through LinkOpen.` }
    if (isWebUrl(url)) return { state: 'web', scheme, message: 'This is a website link. People who click it see the address and confirm before they go.' }
    const name = appName(scheme)
    return { state: 'app', scheme, message: name ? `Opens in ${name}.` : `Opens the app that handles ${scheme}: links.` }
}

// The scheme as a dot-matrix display spells it, with the slashes the link has: SLACK://,
// THINGS:///, SPOTIFY:. APP:// when it wouldn't fit a line of the narrow layout.
export function schemeLabel(scheme, url = '//') {
    const slashes = url.slice(url.indexOf(':') + 1).match(/^\/{0,3}/)[0]
    const text = (scheme + ':' + slashes).toUpperCase()
    return text.length > 11 ? 'APP://' : text
}
