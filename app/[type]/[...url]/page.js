import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import RedirectView from 'components/redirect-view'
import { isOpenableUrl } from 'utils/link-policy'
import { legacyTarget } from 'utils/make-link'

// Legacy uncompressed links: /0/<encoded url> (manual) and /1/<encoded url> (auto).
// Everything after /<type>/ is the link. It catches every segment, since a link
// that an app decoded on the way has slashes in it (see legacyTarget).
export default async function ProxyPage({ params }) {
    const { type, url } = await params
    if (type !== '0' && type !== '1') notFound()

    // The raw path and query come from middleware.js; params.url may already be decoded
    const raw = await headers()
    const rest = raw.get('x-raw-path')?.slice(`/${type}/`.length)

    let target = null
    try {
        target = rest ? legacyTarget(rest, raw.get('x-raw-search') || '') : url.join('/')
    } catch {
        // falls through to the invalid view
    }

    if (!target || !isOpenableUrl(target)) return <RedirectView invalid />
    return <RedirectView url={target} type={type} />
}
