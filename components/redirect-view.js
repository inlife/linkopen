import Footer from 'components/footer'
import AutoOpen from 'components/auto-open'
import { Logo } from 'components/header'
import Unit from 'components/hifi/unit'
import Led from 'components/hifi/led'
import Lcd from 'components/hifi/lcd'
import DotMatrix from 'components/hifi/dot-matrix'
import CopyKey from 'components/hifi/copy-key'
import PushButton from 'components/hifi/push-button'
import { isWebUrl, schemeOf } from 'utils/link-policy'
import { appName } from 'utils/app-name'

// The page someone sees after clicking a shared link. Rendered on the server so
// it has real content (and a link home) before any JavaScript runs. One unit on
// the wall: a dot-matrix display says what's happening, the link is on an LCD,
// and the orange key opens it; everything else explains what that key will do.

function hostOf(url) {
    try {
        return new URL(url).host
    } catch {
        return ''
    }
}

// The display's words, in lines of up to 17 characters: one line for most
// apps, two for long names. Its width stays the same (a character is 6
// columns, plus 3), so every page draws its dots at the same size.
const DISPLAY_WIDTH = 17
const DISPLAY_COLS = DISPLAY_WIDTH * 6 + 3

function displayLines(text) {
    const lines = []
    for (const word of text.toUpperCase().split(' ')) {
        const last = lines.length - 1
        if (last >= 0 && lines[last].length + 1 + word.length <= DISPLAY_WIDTH) lines[last] += ' ' + word
        else lines.push(word)
    }
    return lines
}

const RED = '#ff5a3c'

export default function RedirectView({ url, type, invalid = false }) {
    const web = !invalid && isWebUrl(url)
    const auto = !invalid && type === '1' && !web
    const scheme = invalid ? '' : schemeOf(url)
    const app = web ? null : appName(scheme)
    const host = web ? hostOf(url) : ''

    let title, lead, action, display
    if (invalid) {
        title = 'This link can’t be opened'
        lead = 'It’s incomplete or was changed after it was made. Ask the person who sent it for a fresh copy.'
        display = 'Cannot open'
    } else if (web) {
        title = 'This link goes to a website'
        lead = 'Check the address before you continue. LinkOpen doesn’t check where links go.'
        action = 'Continue to site'
        display = 'Open website?'
    } else if (auto) {
        title = 'Opening link…'
        lead = app
            ? `Handing it to ${app}. If your browser asks whether to open ${app}, choose Open.`
            : 'If your browser asks whether to open the app, choose Open.'
        action = app ? `Open in ${app}` : 'Open link'
        display = app ? `Opening ${app}` : 'Opening link'
    } else {
        title = app ? `This link opens ${app}` : 'This link opens an app'
        lead = 'Press the button and your browser hands the link to the app.'
        action = app ? `Open in ${app}` : 'Open link'
        display = app ? `Open in ${app}?` : 'Open link?'
    }

    const lines = displayLines(display)
    // The key prints the action's first word large and the rest under it: OPEN / in Slack
    const [verb, ...rest] = action ? action.split(' ') : []

    return (
        <div className="hifi min-h-[100dvh] flex flex-col">
            <header className="rack masthead">
                <a href="/" className="wordmark" aria-label="LinkOpen, home">
                    <Logo />
                    LinkOpen
                </a>
            </header>

            {/* data-link-scheme lets analytics record which app a link opens, never the link itself */}
            <main className="rack flex-1 flex flex-col justify-center pt-2 pb-14 sm:pb-20" data-link-scheme={invalid ? 'invalid' : scheme || 'unknown'}>
                {auto && <AutoOpen url={url} />}

                <Unit className="enter w-full max-w-[680px] mx-auto grid gap-5 px-4 pt-[30px] pb-8 sm:px-9 sm:pb-9">
                    {/* The lamps repeat what the text says (opens by itself, or asks), so they're hidden from screen readers */}
                    <div className="strip px-3 sm:px-1.5">
                        <span className="print model"><b>LinkOpen</b> <span>· Shared link</span></span>
                        <span className="lamps print" aria-hidden="true">
                            {invalid
                                ? <span>Error <Led on color={RED} /></span>
                                : <>
                                    <span>Open <Led on={auto} /></span>
                                    <span>Ask <Led on={!auto} /></span>
                                </>}
                        </span>
                    </div>

                    <div className="bezel">
                        <div className="glass">
                            <DotMatrix layouts={[{ cols: DISPLAY_COLS, lines: lines.length, min: 0 }]} lines={lines} />
                        </div>
                    </div>

                    <div className="px-1.5">
                        <h1 className="font-medium text-[clamp(28px,2.4vw,34px)] leading-[1.12] tracking-[-.035em] text-balance">{title}</h1>
                        <p className="lede mt-3">{lead}</p>
                    </div>

                    {/* On phones the key comes first, so a long app link can't push it off the screen;
                        a website's address stays above it, to be read before anyone continues */}
                    {action && (
                        <div className="grid gap-5 sm:grid-cols-[1fr_164px] sm:items-center">
                            <Lcd>
                                {web && host && (
                                    <div className="mb-4">
                                        <div className="print">Website</div>
                                        <code className="block mt-1 text-[clamp(18px,1.6vw,22px)] leading-snug break-all text-amber-lit [text-shadow:0_0_14px_rgba(255,170,50,.55)]">{host}</code>
                                    </div>
                                )}
                                <div className="print">{web ? 'Full address' : 'The link'}</div>
                                <code className={`block mt-1 text-[15px] leading-normal break-all ${web ? 'text-lcd-ink' : 'text-amber-lit [text-shadow:0_0_14px_rgba(255,170,50,.55)]'}`}>{url}</code>
                            </Lcd>
                            <CopyKey
                                href={url}
                                rel="nofollow ugc"
                                aria-label={action}
                                ready
                                glyph="arrow"
                                label={verb}
                                spec={rest.join(' ')}
                                className={`w-full max-w-[300px] h-[124px] justify-self-center sm:w-[164px] sm:h-[164px] [&_small]:text-[13px] ${web ? '' : 'max-sm:order-first'}`}
                            />
                        </div>
                    )}

                    {!invalid && !web && (
                        <p className="px-1.5 text-[14.5px] leading-normal text-graphite-2">
                            Nothing happening? {app || 'The app this link opens'} might not be installed on this device.
                        </p>
                    )}

                    {invalid && <PushButton href="/" className="mt-0 ml-1.5">Go to LinkOpen</PushButton>}
                </Unit>

                <p className="enter mt-10 mx-auto max-w-[62ch] text-center text-[15px] leading-normal text-graphite-2" style={{ '--i': 1 }}>
                    Made with <a href="/" className="font-medium text-graphite underline underline-offset-[.2em] decoration-[1.5px] decoration-black/25 hover:text-orange-ink hover:decoration-orange-ink">LinkOpen</a>, which turns slack://, obsidian:// and other app links into links that stay clickable in Notion, GitHub and email.
                </p>
            </main>

            <Footer compact />
        </div>
    )
}
