import PageShell from 'components/page-shell'
import Snippet from 'components/tools/snippet'
import CopyButton from 'components/tools/copy-button'
import Unit from 'components/hifi/unit'
import Led from 'components/hifi/led'
import DotMatrix, { SIGN } from 'components/hifi/dot-matrix'
import { Logo } from 'components/header'
import { PastedDoc } from 'components/home-fragments'
import Parts from './parts'
import { FRAME, ICON_SIZES, LONG, NAME, SHORT, STORE_ICON, TILES } from 'utils/data/brand'

export const metadata = {
    title: 'Brand kit',
    description: 'The LinkOpen icon in every size, store tiles, a screenshot frame and listing text, for store listings, directories and articles.',
    alternates: { canonical: '/brand' },
    openGraph: {
        title: 'Brand kit | LinkOpen',
        description: 'The LinkOpen icon, store tiles, a screenshot frame and listing text.',
        url: 'https://linkopen.app/brand',
        images: ['/brand/tile-1400x560.png'],
    },
}

const { window: W } = FRAME

const FRAME_SNIPPET = `// npm install sharp
import sharp from 'sharp'

const res = await fetch('https://linkopen.app/brand/${FRAME.files[0].file}')
const frame = Buffer.from(await res.arrayBuffer())
const shot = await sharp('screenshot.png').resize(${W.width}, ${W.height}).toBuffer()

await sharp(frame)
  .composite([{ input: shot, left: ${W.left}, top: ${W.top} }])
  .toFile('framed.png')`

const pct = (n, of) => `${(n / of) * 100}%`

// The colours, each shown as the material it is on the site (globals.css, @theme)
const EDGE = 'inset 0 0 0 1px rgba(0,0,0,.08)'
const PALETTE = [
    { name: 'Wall', value: '#e5e2db → #cfcbc3', use: 'Behind everything', sample: { background: 'radial-gradient(120% 100% at 50% 0%, var(--color-wall-hi), var(--color-wall-lo))', boxShadow: EDGE } },
    { name: 'Ivory', value: '#f4f0e7 → #e6dfd1', use: 'Faceplates, with grain', sample: { background: 'var(--grain), linear-gradient(180deg, var(--color-ivory-hi), var(--color-ivory) 40%, var(--color-ivory-lo))', boxShadow: `inset 0 1px 0 rgba(255,255,255,.95), ${EDGE}, 0 14px 22px -14px rgba(70,58,36,.4)` } },
    { name: 'Graphite', inks: [['Ink', '#1c1d1f'], ['Secondary', '#45474b'], ['Label', '#55575b']], use: 'Headings and text, running text, printed labels' },
    { name: 'Display', value: '#131416', use: 'Screens, in a #2b2c2f bezel', sample: { background: 'var(--color-lcd)', boxShadow: 'inset 0 3px 10px rgba(0,0,0,.9), inset 0 0 0 5px #2b2c2f' } },
    { name: 'Amber', value: '#ffad33', use: 'Light: lit dots, LEDs, output', sample: { background: 'radial-gradient(circle, #fff0cc 0 1.5px, var(--color-amber) 2.6px, rgba(255,160,45,.3) 3.4px, transparent 7px) 0 0 / 14px 14px, var(--color-lcd)', boxShadow: 'inset 0 3px 10px rgba(0,0,0,.9)' } },
    { name: 'Orange', value: '#f6731f', use: 'The one main action', sample: { background: 'radial-gradient(150% 80% at 50% 118%, rgba(255,216,172,.3), transparent 70%), linear-gradient(180deg, rgba(105,30,0,.17), transparent 55%), var(--color-orange-key)', boxShadow: 'inset 0 -1px 1px rgba(255,228,200,.55), 0 1px 1px rgba(110,35,0,.3)' } },
    { name: 'Back panel', value: '#2a2b2e → #1f2022', use: 'The footer', sample: { background: 'linear-gradient(180deg, var(--color-back-hi), var(--color-back))', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.08)' } },
]

// The dot-matrix alphabet: three lines of 16 at every width, so the sample stays a sample
const GLYPHS = ['ABCDEFGHIJKLMNOP', 'QRSTUVWXYZ 01234', '56789 :/.-+?!,']
const GLYPH_LAYOUT = [{ cols: 100, lines: 3, min: 0 }]

const LISTING = [
    { label: 'Name', value: NAME },
    { label: 'Short', note: `${SHORT.length} characters`, value: SHORT },
    { label: 'Long', value: LONG.join('\n\n') },
]

// A section of the kit: the heading and its words on the left, what they're about on the right
function Section({ id, title, aside, children }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-10 items-start scroll-mt-6">
            <div className="lg:col-span-5 min-w-0">
                <h2 id={`${id}-title`} className="heading" data-rise>{title}</h2>
                <div className="prose mt-6" data-rise style={{ '--i': 1 }}>{children}</div>
            </div>
            <div className="lg:col-start-7 lg:col-span-6 min-w-0 grid gap-6" data-rise style={{ '--i': 2 }}>{aside}</div>
        </section>
    )
}

function Downloads({ files }) {
    return (
        <ul>
            {files.map(f => (
                <li key={f.href}>
                    <a href={f.href} download={f.name}>{f.name}</a>, {f.note}
                </li>
            ))}
        </ul>
    )
}

function Wordmark({ className = '', large = false }) {
    return (
        <span className={`flex items-center gap-[.35em] font-semibold tracking-[-.01em] ${className}`}>
            <Logo className="w-[1.5em] h-[1.5em]" large={large} />
            LinkOpen
        </span>
    )
}

export default function BrandPage() {
    return (
        <PageShell
            current="/brand"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Brand kit' }]}
            title="Brand kit"
            intro="The icon, store tiles, a screenshot frame and listing text, for store listings, directories and articles about LinkOpen, and the colours, type and parts the site is made of."
            aside={
                <div className="grid gap-4">
                    <div className="strip">
                        <span className="print model"><b>LinkOpen</b> <span>· Brand kit</span></span>
                        <span className="lamps print"><span>Power <Led power /></span></span>
                    </div>
                    <div className="bezel">
                        <div className="glass">
                            <DotMatrix layouts={SIGN} lines={['LINKOPEN']} sweep={14} />
                        </div>
                    </div>
                </div>
            }
        >
            <div className="hifi rack grid gap-[clamp(96px,15vh,170px)] pt-[clamp(32px,5vh,64px)] pb-[clamp(96px,15vh,170px)]">
                <Section
                    id="icon"
                    title="Logo"
                    aside={<>
                        <Unit className="overflow-hidden">
                            <div className="grid place-items-center px-8 py-14 sm:py-20">
                                <Wordmark className="text-[clamp(34px,4.6vw,56px)]" large />
                            </div>
                            <div className="grid place-items-center px-8 py-10 bg-[linear-gradient(180deg,var(--color-back-hi),var(--color-back))] text-[#ece8df] rounded-b-[16px]">
                                <Wordmark className="text-[26px]" />
                            </div>
                        </Unit>
                        <ul className="flex flex-wrap items-end gap-x-8 gap-y-6 px-2">
                            {[...ICON_SIZES].reverse().filter(size => size <= 128).map(size => (
                                <li key={size} className="grid justify-items-start gap-3">
                                    <img src={`/brand/icon-${size}.png`} alt="" width={size} height={size} style={{ width: size, height: size }} />
                                    <span className="print">{size} px</span>
                                </li>
                            ))}
                        </ul>
                    </>}
                >
                    <p>The mark is an arrow lit on a dot-matrix display, the same screen the site writes on: a link, opened. It sits before the name, set in Geist SemiBold: graphite on ivory, warm white on the back panel. Use it as it is: don’t recolour, rotate or crop it, and give it room.</p>
                    <p>The app icon carries the mark alone, for stores and directories. At 32 px and below the arrow sits on a coarser 5 × 5 grid so it stays legible; larger, it uses the full 7 × 7 grid. The PNG files are drawn from the two SVGs at each size, with transparent corners.</p>
                    <Downloads files={[
                        ...ICON_SIZES.map(size => ({ href: `/brand/icon-${size}.png`, name: `icon-${size}.png`, note: `${size} × ${size}` })),
                        { href: `/brand/${STORE_ICON.file}`, name: STORE_ICON.file, note: `${STORE_ICON.size} × ${STORE_ICON.size}, the icon at ${STORE_ICON.art} px with transparent space around it, as the Chrome Web Store asks` },
                        { href: '/icon.svg', name: 'icon.svg', note: '48 px and up' },
                        { href: '/favicon.svg', name: 'icon-small.svg', note: '16 to 32 px' },
                    ]} />
                </Section>

                <Section
                    id="colours"
                    title="Colours"
                    aside={
                        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-8">
                            {PALETTE.map(c => (
                                <li key={c.name} className={c.inks ? 'col-span-2' : undefined}>
                                    {c.inks ? (
                                        <div className="flex h-24 rounded-[12px] overflow-hidden">
                                            {c.inks.map(([, hex]) => <div key={hex} className="flex-1" style={{ background: hex }} />)}
                                        </div>
                                    ) : (
                                        <div className="h-24 rounded-[12px]" style={c.sample} />
                                    )}
                                    <div className="mt-3 font-medium leading-snug">{c.name}</div>
                                    {c.inks ? (
                                        <ul className="mt-1 grid gap-0.5 text-[13.5px] leading-snug text-graphite-2">
                                            {c.inks.map(([ink, hex]) => <li key={hex}>{ink} <code>{hex}</code></li>)}
                                        </ul>
                                    ) : (
                                        <code className="block mt-1 text-[13.5px] leading-snug text-graphite-2">{c.value}</code>
                                    )}
                                    <p className="mt-1 text-[13.5px] leading-snug text-graphite-2">{c.use}</p>
                                </li>
                            ))}
                        </ul>
                    }
                >
                    <p>A warm wall, ivory faceplates, dark displays, and light in two colours.</p>
                    <ul>
                        <li>Amber is light: lit dots, LEDs and what a display puts out. It is never a fill.</li>
                        <li>Orange is the one main action of a unit, the copy key. One per unit, at most.</li>
                        <li>Text is graphite: ink for headings and what you read, secondary for running text, label for the printed lettering.</li>
                    </ul>
                </Section>

                <Section
                    id="type"
                    title="Type"
                    aside={<>
                        <figure className="grid gap-4 border-t border-black/10 pt-5">
                            <figcaption className="flex justify-between gap-4 print"><span>Geist</span><span>400 500 600</span></figcaption>
                            <p className="text-[clamp(64px,8vw,112px)] font-medium leading-none tracking-[-.04em]">Aa</p>
                            <ul className="grid gap-1 text-[clamp(20px,2vw,26px)] leading-tight tracking-[-.02em]">
                                <li className="font-normal">Paste an app link</li>
                                <li className="font-medium">Links that stay clickable</li>
                                <li className="font-semibold">LinkOpen</li>
                            </ul>
                        </figure>
                        <figure className="grid gap-4 border-t border-black/10 pt-5">
                            <figcaption className="flex justify-between gap-4 print"><span>Geist Mono</span><span>400 500</span></figcaption>
                            <ul className="grid gap-1 font-mono text-[clamp(16px,1.6vw,20px)] leading-snug [overflow-wrap:anywhere]">
                                <li className="font-normal">obsidian://open?vault=Work</li>
                                <li className="font-medium">https://linkopen.app/s/1kAH…</li>
                            </ul>
                        </figure>
                        <figure className="grid gap-4 border-t border-black/10 pt-5">
                            <figcaption className="flex justify-between gap-4 print"><span>Printed labels</span><span>12.5 px</span></figcaption>
                            <p className="flex flex-wrap gap-x-8 gap-y-2"><span className="print">Your app link</span><span className="print">Try an example</span><span className="print">Monitor</span></p>
                        </figure>
                        <figure className="grid gap-4 border-t border-black/10 pt-5">
                            <figcaption className="flex justify-between gap-4 print"><span>Dot matrix</span><span>5 × 7</span></figcaption>
                            <div className="bezel">
                                <div className="glass">
                                    <DotMatrix layouts={GLYPH_LAYOUT} lines={GLYPHS} startInView />
                                </div>
                            </div>
                            <p className="sr-only">The dot-matrix alphabet: A to Z, 0 to 9, and : / . - + ? ! ,</p>
                        </figure>
                    </>}
                >
                    <p>Geist for everything, in Regular, Medium and SemiBold, and Geist Mono for links, schemes and code. Headings are Medium, set tight. Printed panel labels are small Medium capitals, spaced wide, a word or two each.</p>
                    <p>Displays write in a 5 × 7 dot matrix, every dot drawn and the lit ones amber. It has capitals, figures and a few marks, enough for a headline or a name.</p>
                    <p>Geist and Geist Mono are made by Vercel and free under the SIL Open Font License, from <a href="https://vercel.com/font">vercel.com/font</a>.</p>
                </Section>

                <Section id="parts" title="Parts" aside={<Parts />}>
                    <p>Each page is a stack of equipment, and each part has one kind of job:</p>
                    <ul>
                        <li>A unit, an ivory faceplate with a screw in each corner, holds one working thing: a tool, a module, a form.</li>
                        <li>A display shows what the machine shows: what you type, what it makes, a snippet.</li>
                        <li>The orange copy key is a unit’s main action: copy, send, open.</li>
                        <li>White keycaps are a set of choices that each go somewhere.</li>
                        <li>A knob sets a two-way choice that changes what happens.</li>
                        <li>An LED shows a state, and words always say the same, so it’s never the only sign.</li>
                    </ul>
                </Section>

                <Section
                    id="listing"
                    title="Listing text"
                    aside={
                        <Unit seed={4} className="p-[30px_30px_32px] grid gap-7">
                            {LISTING.map(l => (
                                <div key={l.label} className="grid gap-3 [&+&]:border-t [&+&]:border-black/10 [&+&]:pt-7">
                                    <div className="flex items-center justify-between gap-4 min-h-11">
                                        <span className="print">{l.label}{l.note && <>, {l.note}</>}</span>
                                        <CopyButton value={l.value} />
                                    </div>
                                    <div className="grid gap-3 text-[16px] text-graphite-2">
                                        {l.value.split('\n\n').map(p => <p key={p}>{p}</p>)}
                                    </div>
                                </div>
                            ))}
                        </Unit>
                    }
                >
                    <p>For a store’s name, one-line description and full description. Adapt them to the integration: say what it adds to the app it’s for, then what LinkOpen does.</p>
                    <p>Write the name as LinkOpen, one word with a capital L and O.</p>
                    <p>Keep listings to what’s true: no account, no database, nothing stored, and integrations that send nothing except the call to the API. The <a href="/privacy">privacy page</a> is the one to link from a listing.</p>
                </Section>

                <Section
                    id="tiles"
                    title="Store tiles"
                    aside={TILES.map(t => (
                        <img key={t.file} src={`/brand/${t.file}`} alt={`LinkOpen store tile, ${t.width} by ${t.height}`} width={t.width} height={t.height} className="block w-full h-auto rounded-[10px] shadow-[0_0_0_1px_rgba(0,0,0,.08),0_30px_50px_-28px_rgba(70,58,36,.5)]" />
                    ))}
                >
                    <p>Promo tiles for the Chrome Web Store and Edge Add-ons. Both show the converter’s display with the home page’s headline.</p>
                    <Downloads files={TILES.map(t => ({ href: `/brand/${t.file}`, name: t.file, note: t.use }))} />
                </Section>

                <Section
                    id="frame"
                    title="Screenshot frame"
                    aside={<>
                        <div className="relative w-full overflow-hidden rounded-[10px] shadow-[0_30px_50px_-28px_rgba(70,58,36,.5)]" style={{ aspectRatio: `${FRAME.width} / ${FRAME.height}` }}>
                            <div className="absolute overflow-hidden" style={{ left: pct(W.left, FRAME.width), top: pct(W.top, FRAME.height), width: pct(W.width, FRAME.width), height: pct(W.height, FRAME.height) }}>
                                <PastedDoc className="paper h-full m-0! rounded-none! shadow-none!" />
                            </div>
                            <img src={`/brand/${FRAME.files[0].file}`} alt="" width={FRAME.width} height={FRAME.height} className="absolute inset-0 w-full h-full" />
                        </div>
                        <Snippet label="Frame a screenshot with Node" value={FRAME_SNIPPET} />
                    </>}
                >
                    <p>An ivory faceplate round a transparent window, so screenshots in directories, launch pages and READMEs look like one set. Put the screenshot under the frame, or on top of it in the window. The Chrome Web Store wants its screenshots full bleed, so send it the bare 1280 × 800 screenshot instead.</p>
                    <p>The window is {W.width} × {W.height} pixels, {W.left} from the left and {W.top} from the top, the shape of a 16:10 screenshot. In the double-size file every number doubles. Other shapes are cropped to fit.</p>
                    <Downloads files={FRAME.files.map(f => ({
                        href: `/brand/${f.file}`,
                        name: f.file,
                        note: f.scale === 1 ? 'the usual store screenshot size' : 'double size, for places that want more pixels',
                    }))} />
                </Section>
            </div>
        </PageShell>
    )
}
