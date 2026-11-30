import Footer from 'components/footer'
import AutoOpen from 'components/auto-open'
import LottieLoop from 'components/lottie-loop'
import { Logo } from 'components/header'
import { isWebUrl, schemeOf } from 'utils/link-policy'
import { appName } from 'utils/app-name'

// The page someone sees after clicking a shared link. Rendered on the server so
// it has real content (and a link home) before any JavaScript runs. Its one job
// is the big button: everything else explains what that button will do.

function hostOf(url) {
    try {
        return new URL(url).host
    } catch {
        return ''
    }
}

const OpenIcon = () => (
    <svg className="nudge" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

export default function RedirectView({ url, type, invalid = false }) {
    const web = !invalid && isWebUrl(url)
    const auto = !invalid && type === '1' && !web
    const scheme = invalid ? '' : schemeOf(url)
    const app = web ? null : appName(scheme)
    const host = web ? hostOf(url) : ''

    let title, lead, action
    if (invalid) {
        title = 'This link can’t be opened'
        lead = 'It’s incomplete or was changed after it was made. Ask the person who sent it for a fresh copy.'
    } else if (web) {
        title = 'This link goes to a website'
        lead = 'Check the address before you continue. LinkOpen doesn’t check where links go.'
        action = 'Continue to site'
    } else if (auto) {
        title = 'Opening link…'
        lead = app
            ? `Handing it to ${app}. If your browser asks whether to open ${app}, choose Open.`
            : 'If your browser asks whether to open the app, choose Open.'
        action = app ? `Open in ${app}` : 'Open link'
    } else {
        title = app ? `This link opens ${app}` : 'This link opens an app'
        lead = 'Press the button and your browser hands the link to the app.'
        action = app ? `Open in ${app}` : 'Open link'
    }

    return (
        // data-link-scheme lets analytics record which app a link opens, never the link itself
        <main className="ground-main min-h-[100dvh] flex flex-col" data-link-scheme={invalid ? 'invalid' : scheme || 'unknown'}>
            {auto && <AutoOpen url={url} />}

            <header className="frame py-5 sm:py-6">
                <a href="/" className="inline-flex items-center gap-2 -ml-1 p-1" aria-label="LinkOpen, home">
                    <Logo />
                    <span className="display text-[1.75rem] leading-none">LinkOpen</span>
                </a>
            </header>

            <div className="frame flex-1 flex flex-col justify-center py-12 sm:py-20">
                {/* A door opens for the link: small above the title on phones, beside it on wide screens */}
                <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-x-10 lg:items-center">
                    <div className="lg:col-span-8 max-w-[56rem]">
                        <h1 className="display text-head enter">{title}</h1>
                        <p className="text-lead mt-6 max-w-[40ch] enter" style={{ '--i': 1 }}>{lead}</p>

                        {web && host && (
                            <div className="mt-10 enter" style={{ '--i': 2 }}>
                                <div className="field-label">Website</div>
                                <div className="bg-deep px-5 py-4 text-lead font-semibold break-all">{host}</div>
                            </div>
                        )}

                        {action && (
                            <a
                                href={url}
                                rel="nofollow ugc"
                                className="btn btn-primary mt-10 min-h-16 w-full sm:w-auto sm:min-w-80 text-lead enter"
                                style={{ '--i': 3 }}
                            >
                                {action}
                                <OpenIcon />
                            </a>
                        )}

                        {invalid && (
                            <a href="/" className="btn btn-secondary mt-10 w-full sm:w-auto enter" style={{ '--i': 2 }}>
                                Go to LinkOpen
                            </a>
                        )}

                        {!invalid && (
                            <div className="mt-12 enter" style={{ '--i': 4 }}>
                                <div className="field-label" id="target-label">{web ? 'Full address' : 'The link'}</div>
                                <code className="output">{url}</code>
                                {!web && (
                                    <p className="mt-4 text-soft max-w-[52ch]">
                                        Nothing happening? {app || 'The app this link opens'} might not be installed on this device.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                    {!invalid && <LottieLoop name="door" className="order-first lg:order-none w-28 sm:w-36 lg:w-full lg:max-w-[24rem] lg:col-span-4 lg:justify-self-end -ml-2 mb-6 lg:m-0 enter" />}
                </div>
            </div>

            <div className="bg-deep">
                <div className="frame py-6">
                    <p className="max-w-[62ch]">
                        Made with <a href="/" className="link font-semibold">LinkOpen</a>, which turns slack://, obsidian:// and other app links into links that stay clickable in Notion, GitHub and email.
                    </p>
                </div>
            </div>
            <Footer compact />
        </main>
    )
}
