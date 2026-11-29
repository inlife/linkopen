import { URL_SCHEMES } from 'utils/data/url-schemes'

// The app a scheme belongs to ('slack' → 'Slack'), or null when the list doesn't know it.
export function appName(scheme) {
    if (!scheme) return null
    const lower = scheme.toLowerCase()
    const entry = URL_SCHEMES.find(s => s.scheme.replace(/:\/*$/, '').toLowerCase() === lower)
    return entry ? entry.app : null
}
