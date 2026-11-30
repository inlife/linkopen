import PageShell from 'components/page-shell'
import DocSection from 'components/doc-section'
import Snippet from 'components/tools/snippet'
import CopyButton from 'components/tools/copy-button'
import { PastedDoc } from 'components/home-fragments'
import { COLORS, FRAME, ICON_SIZES, LONG, NAME, SHORT, STORE_ICON, TILES } from 'utils/data/brand'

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

// Listing text with its own copy button, set in the text face (it's prose, not code)
function CopyText({ label, value, note }) {
    return (
        <div data-ui className="bg-deep text-ink">
            <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-1 min-h-12">
                <span className="text-small font-semibold">{label}{note && <span className="font-normal text-soft">, {note}</span>}</span>
                <CopyButton value={value} />
            </div>
            <div className="px-4 pb-4 pt-2 grid gap-3">
                {value.split('\n\n').map(p => <p key={p}>{p}</p>)}
            </div>
        </div>
    )
}

export default function BrandPage() {
    return (
        <PageShell
            current="/brand"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Brand kit' }]}
            title="Brand kit"
            intro="The icon, store tiles, a screenshot frame and listing text, for store listings, directories and articles about LinkOpen."
            aside={
                <div data-ui className="bg-paper grid place-items-center aspect-square w-full max-w-[12rem] lg:max-w-[18rem] lg:ml-auto">
                    <img src="/brand/icon-512.png" alt="The LinkOpen icon" width="512" height="512" className="w-1/2 h-auto" />
                </div>
            }
        >
            <DocSection
                id="icon"
                title="Icon"
                aside={
                    <div data-ui className="bg-white text-night p-6 sm:p-8 flex flex-wrap items-end gap-x-8 gap-y-6">
                        {[...ICON_SIZES].reverse().filter(size => size <= 128).map(size => (
                            <figure key={size} className="grid justify-items-start gap-3">
                                <img src={`/brand/icon-${size}.png`} alt="" width={size} height={size} style={{ width: size, height: size }} />
                                <figcaption className="text-small text-paper-soft">{size} px</figcaption>
                            </figure>
                        ))}
                    </div>
                }
            >
                <p>A white link on a bottle green square with rounded corners. Use it as it is: don’t recolour, rotate or crop it, and give it a calm background.</p>
                <p>The PNG files are drawn from the SVG at each size, with transparent corners.</p>
                <Downloads files={[
                    ...ICON_SIZES.map(size => ({ href: `/brand/icon-${size}.png`, name: `icon-${size}.png`, note: `${size} × ${size}` })),
                    { href: `/brand/${STORE_ICON.file}`, name: STORE_ICON.file, note: `${STORE_ICON.size} × ${STORE_ICON.size}, the icon at ${STORE_ICON.art} px with transparent space around it, as the Chrome Web Store asks` },
                    { href: '/favicon.svg', name: 'icon.svg', note: 'any size' },
                ]} />
            </DocSection>

            <DocSection
                id="listing"
                title="Listing text"
                ground="main"
                aside={<>
                    <CopyText label="Name" value={NAME} />
                    <CopyText label="Short" note={`${SHORT.length} characters`} value={SHORT} />
                    <CopyText label="Long" value={LONG.join('\n\n')} />
                </>}
            >
                <p>For a store’s name, one-line description and full description. Adapt them to the integration: say what it adds to the app it’s for, then what LinkOpen does.</p>
                <p>Write the name as LinkOpen, one word with a capital L and O. The wordmark sets it in capitals.</p>
                <p>Keep listings to what’s true: no account, no database, nothing stored, and integrations that send nothing except the call to the API. The <a href="/privacy">privacy page</a> is the one to link from a listing.</p>
            </DocSection>

            <DocSection
                id="tiles"
                title="Store tiles"
                aside={TILES.map(t => (
                    <img key={t.file} data-ui src={`/brand/${t.file}`} alt={`LinkOpen store tile, ${t.width} by ${t.height}`} width={t.width} height={t.height} className="block w-full h-auto" />
                ))}
            >
                <p>Promo tiles for the Chrome Web Store and Edge Add-ons. Both carry the home page’s headline, with an app link in the white slot.</p>
                <Downloads files={TILES.map(t => ({ href: `/brand/${t.file}`, name: t.file, note: t.use }))} />
            </DocSection>

            <DocSection
                id="colours"
                title="Colours and type"
                ground="main"
                aside={
                    <ul data-ui className="grid grid-cols-2 gap-3">
                        {COLORS.map(c => (
                            <li key={c.hex} className="bg-white text-night">
                                <div className="h-24 sm:h-32 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" /* taste-skill-ignore: the paper swatch needs an edge on white */ style={{ background: c.hex }} />
                                <div className="p-4">
                                    <div className="font-semibold">{c.name}</div>
                                    <div className="text-small text-paper-soft">{c.hex}</div>
                                </div>
                            </li>
                        ))}
                    </ul>
                }
            >
                <p>Bottle green is the ground of the site and the icon, with white type on it. Gold is only ever on an action, like the main button. Night and paper are for long text.</p>
                <ul>
                    {COLORS.map(c => <li key={c.hex}><span className="ui">{c.name}</span>, <code>{c.hex}</code>: {c.use.charAt(0).toLowerCase() + c.use.slice(1)}.</li>)}
                </ul>
                <p>The name and headings are set in Big Shoulders ExtraBold, in capitals; everything else in Public Sans. Both are free on <a href="https://fonts.google.com/specimen/Big+Shoulders">Google Fonts</a> under the SIL Open Font License.</p>
            </DocSection>
            <DocSection
                id="frame"
                title="Screenshot frame"
                aside={<>
                    <div data-ui className="relative w-full overflow-hidden" style={{ aspectRatio: `${FRAME.width} / ${FRAME.height}` }}>
                        <div className="absolute overflow-hidden bg-white" style={{ left: pct(W.left, FRAME.width), top: pct(W.top, FRAME.height), width: pct(W.width, FRAME.width), height: pct(W.height, FRAME.height) }}>
                            <PastedDoc />
                        </div>
                        <img src={`/brand/${FRAME.files[0].file}`} alt="" width={FRAME.width} height={FRAME.height} className="absolute inset-0 w-full h-full" />
                    </div>
                    <Snippet label="Frame a screenshot with Node" value={FRAME_SNIPPET} />
                </>}
            >
                <p>A green border with a transparent window, so screenshots in directories, launch pages and READMEs look like one set. Put the screenshot under the frame, or on top of it in the window. The Chrome Web Store wants its screenshots full bleed, so send it the bare 1280 × 800 screenshot instead.</p>
                <p>The window is {W.width} × {W.height} pixels, {W.left} from the left and {W.top} from the top, the shape of a 16:10 screenshot. In the double-size file every number doubles. Other shapes are cropped to fit.</p>
                <Downloads files={FRAME.files.map(f => ({
                    href: `/brand/${f.file}`,
                    name: f.file,
                    note: f.scale === 1 ? 'the usual store screenshot size' : 'double size, for places that want more pixels',
                }))} />
            </DocSection>

        </PageShell>
    )
}
