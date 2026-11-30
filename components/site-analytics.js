'use client'

import { Suspense } from 'react'
import Script from 'next/script'
import { usePathname, useSearchParams } from 'next/navigation'
import { Analytics } from '@vercel/analytics/next'
import { track } from '@vercel/analytics'
import { redactSharedLinkUrl, sharedLinkPageview, withoutLinkParam } from 'utils/analytics'
import { linkMadeEvent } from 'utils/link-pattern'

const GA_ID = 'G-CG6KC5KZLG'

// See utils/analytics.js: shared-link pages never send their address.
// beforeSend sees page views and events, but only their URL; the route is
// sent as it is.
function beforeSend(event) {
    const scheme = document.querySelector('[data-link-scheme]')?.dataset.linkScheme
    return { ...event, url: redactSharedLinkUrl(withoutLinkParam(event.url), scheme) }
}

// Counts a link someone copied from the converter or a tool: its pattern
// only, never the link (utils/link-pattern.js). Google Analytics gets every
// field. Vercel Analytics takes two properties per event on the Pro plan, and
// none on Hobby, so it gets the two to group by.
export function trackLinkMade(url, link) {
    const event = linkMadeEvent(url, link)
    if (!event) return
    window.gtag?.('event', 'link_made', event)
    track('link_made', { app: event.app, pattern: event.pattern })
}

// A prefill link (/?url=<app link>) has someone's link in its address. Google
// Analytics would send that address as the page, and as the referrer of the
// next page it counts, so it doesn't load there at all. Once loaded, it stays,
// but nothing on the site moves to such an address without a page load.
function GoogleAnalytics() {
    if (useSearchParams().has('url')) return null
    return (
        <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
                {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', '${GA_ID}');
                `}
            </Script>
        </>
    )
}

export default function SiteAnalytics() {
    // On shared-link pages, a fixed route and path replace the ones <Analytics>
    // works out from the address (our props win over its own). Other pages
    // pass nothing, so they keep their real route.
    const sharedLink = sharedLinkPageview(usePathname())

    return (
        <>
            <Analytics beforeSend={beforeSend} {...sharedLink} />
            {/* useSearchParams needs a Suspense boundary on static pages */}
            {!sharedLink && <Suspense fallback={null}><GoogleAnalytics /></Suspense>}
        </>
    )
}
