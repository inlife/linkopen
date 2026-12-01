import { ImageResponse } from 'next/og'
import { readFile } from 'fs/promises'
import path from 'path'
import { notFound } from 'next/navigation'
import { BRAND_FILES, FRAME, PREVIEW, STORE_ICON } from 'utils/data/brand'
import FONT from 'components/hifi/dot-font'

// The brand kit's images (utils/data/brand.js), drawn once at deploy time in the
// site's hi-fi look (docs/plans/2026-12-01-hifi-redesign.md): the app icon at each
// size, the store tiles, the screenshot frame and the link preview. The mark is
// public/icon.svg, or its 5×5 cut public/favicon.svg at 40 px and below. The font is
// the site's own, Geist, as TTF files beside this folder with its licence (next/og
// can't read the WOFF2 files next/font makes).
//
// The addresses carry no version, so browsers keep a file for a day rather
// than next/og's default of a year: a changed icon reaches people tomorrow.
const CACHE = { 'Cache-Control': 'public, max-age=86400' }

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
    return BRAND_FILES.map(file => ({ file }))
}

// The tokens in app/globals.css (@theme)
const C = {
    wallHi: '#e5e2db', wallLo: '#cfcbc3',
    ivoryHi: '#f4f0e7', ivory: '#ebe5d8', ivoryLo: '#e6dfd1',
    ink: '#1c1d1f', ink2: '#45474b', label: '#55575b',
    lcd: '#131416', ring: '#2b2c2f',
    cream: '#f9f8f4', paperInk: '#15161a', paperSoft: '#5b5f68', paperLine: '#efeee9', link: '#2f55d4', danger: '#b42318',
    amber: '#ffad33', power: '#ff5a3c',
}
const WALL = `radial-gradient(120% 80% at 50% 0%, ${C.wallHi}, ${C.wallLo})`
const IVORY = `linear-gradient(180deg, ${C.ivoryHi}, ${C.ivory} 40%, ${C.ivoryLo})`
const UNIT_SHADOW = 'inset 0 1px 0 rgba(255,255,255,.95), 0 1px 0 rgba(0,0,0,.06), 0 40px 70px -30px rgba(70,58,36,.45), 0 14px 26px -14px rgba(70,58,36,.3)'

const read = file => readFile(path.join(process.cwd(), 'app', file))
// The mark at a size: public/icon.svg, or its 5×5 cut public/favicon.svg at 40 px and below
async function marks() {
    const [large, small] = await Promise.all(['icon.svg', 'favicon.svg'].map(f => readFile(path.join(process.cwd(), 'public', f))))
    return size => `data:image/svg+xml;base64,${(size > 40 ? large : small).toString('base64')}`
}

async function fonts() {
    const weights = [400, 500, 600]
    const files = await Promise.all(weights.map(w => read(`brand/fonts/geist-${w}.ttf`)))
    return files.map((data, i) => ({ name: 'Geist', data, weight: weights[i], style: 'normal' }))
}

// One lit dot with its glow, as the display's canvas stamps it
const LIT = 'radial-gradient(circle closest-side, rgba(255,240,204,1) 0%, rgba(255,192,96,1) 12%, rgba(255,173,51,1) 20%, rgba(255,160,45,.34) 22.5%, rgba(255,140,30,.07) 42%, rgba(255,140,30,0) 100%)'

// The lines in dots, as wide as `width`: unlit dots everywhere, the letters lit amber
function Dots({ lines, width }) {
    const cols = Math.max(...lines.map(l => l.length)) * 6 + 3
    const rows = lines.length * 9 + 2
    const pitch = width / cols
    const glow = pitch * 3.2
    const lit = []
    lines.forEach((line, n) => [...line].forEach((ch, k) => {
        const glyph = FONT[ch] || FONT[' ']
        for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
            if ((glyph[r] >> (4 - c)) & 1) lit.push([2 + k * 6 + c, 2 + n * 9 + r])
        }
    }))
    return (
        <div style={{
            display: 'flex', position: 'relative', width, height: rows * pitch,
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,.055) ${pitch * 0.34}px, transparent ${pitch * 0.34 + 0.5}px)`,
            backgroundSize: `${pitch}px ${pitch}px`,
        }}>
            {lit.map(([x, y]) => (
                <div key={`${x}.${y}`} style={{ position: 'absolute', left: (x + 0.5) * pitch - glow / 2, top: (y + 0.5) * pitch - glow / 2, width: glow, height: glow, backgroundImage: LIT }} />
            ))}
        </div>
    )
}

// A dark display in its bezel, showing `lines` in dots
function Display({ lines, width, pad = 12 }) {
    return (
        <div style={{ display: 'flex', padding: pad, borderRadius: 12, backgroundImage: 'linear-gradient(180deg, #34353a, #26272a)', boxShadow: '0 0 0 2px #c3bcae, 0 1px 0 3px rgba(255,255,255,.8)' }}>
            <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', background: C.lcd }}>
                <Dots lines={lines} width={width - pad * 2} />
            </div>
        </div>
    )
}

// A screw head, its slot turned `turn` degrees; `k` scales it
function Screw({ turn, left, top, k }) {
    const a = turn * Math.PI / 180
    const dx = Math.cos(a) * 4.5, dy = Math.sin(a) * 4.5
    return (
        <div style={{ position: 'absolute', display: 'flex', left, top, width: 13 * k, height: 13 * k, borderRadius: 13 * k, backgroundImage: 'radial-gradient(circle at 35% 30%, #ffffff, #b9b6af 72%)', boxShadow: `inset 0 0 0 ${k}px rgba(0,0,0,.22), 0 ${k}px 0 rgba(255,255,255,.9)` }}>
            <svg width={13 * k} height={13 * k} viewBox="0 0 13 13">
                <line x1={6.5 - dx} y1={6.5 - dy} x2={6.5 + dx} y2={6.5 + dy} stroke="#77746d" strokeWidth="1.5" />
            </svg>
        </div>
    )
}

// A screw in each corner of a box `width` × `height` px, 11 px in, each turned its own
// way. They sit on a layer over the whole box: satori misplaced them when a
// fragment held them.
function Screws({ width, height, seed = 0, k = 1 }) {
    const far = n => n - 24 * k
    const at = [[11 * k, 11 * k], [far(width), 11 * k], [11 * k, far(height)], [far(width), far(height)]]
    return (
        <div style={{ display: 'flex', position: 'absolute', left: 0, top: 0, width, height }}>
            {at.map(([left, top], n) => <Screw key={n} turn={(seed * 47 + n * 71) % 180} left={left} top={top} k={k} />)}
        </div>
    )
}

// An ivory faceplate with a screw in each corner, rounded with its long shadow
// unless it is the whole image. `style` lays out what's on it: the screws sit on
// the plate itself, outside that layout.
function Plate({ width, height, seed, round = true, style, children }) {
    return (
        <div style={{ display: 'flex', position: 'relative', width, height, backgroundImage: IVORY, ...(round && { borderRadius: 16, boxShadow: UNIT_SHADOW }) }}>
            <div style={{ display: 'flex', width, height, ...style }}>{children}</div>
            <Screws width={width} height={height} seed={seed} />
        </div>
    )
}

// A lit LED, `k` times its size on the site
function Led({ color = C.power, k = 1 }) {
    return <div style={{ width: 8 * k, height: 8 * k, borderRadius: 8 * k, backgroundImage: `radial-gradient(circle at 50% 55%, #fff1d2, ${color} 65%)`, boxShadow: `0 0 0 ${1.5 * k}px #d3ccbd, 0 0 ${10 * k}px ${2 * k}px ${color}99` }} />
}

// Printed panel lettering, with an LED after it when `led` names its colour
function Print({ children, size = 12.5, led }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.72, fontFamily: 'Geist', fontWeight: 500, fontSize: size, letterSpacing: size * 0.14, textTransform: 'uppercase', color: C.label }}>
            {children}
            {led && <Led color={led} k={size / 12.5} />}
        </div>
    )
}

// The mark and the name, as in the site's header (the mark is 26 px beside 17 px type)
function Wordmark({ size, mark }) {
    const m = Math.round(size * 26 / 17)
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: size * 10 / 17, fontFamily: 'Geist', fontWeight: 600, fontSize: size, letterSpacing: size * -0.01, color: C.ink }}>
            <img width={m} height={m} src={mark(m)} alt="" />
            LinkOpen
        </div>
    )
}

function Icon({ size, mark }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
            <img width={size} height={size} src={mark(size)} alt="" />
        </div>
    )
}

const HEADLINE = scheme => ['MAKE ' + scheme, 'LINKS CLICKABLE']

// 440 × 280: the tile is the converter's faceplate, its display showing the headline
function SmallTile({ mark }) {
    return (
        <Plate width={440} height={280} round={false} style={{ flexDirection: 'column', justifyContent: 'space-between', padding: '30px 30px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Wordmark size={19} mark={mark} />
                <Print size={11} led={C.power}>Power</Print>
            </div>
            <Display lines={HEADLINE('SLACK://')} width={380} pad={10} />
            <div style={{ display: 'flex', fontFamily: 'Geist', fontSize: 14, color: C.ink2 }}>Free, no account, nothing stored.</div>
        </Plate>
    )
}

// The same note pasted as an app link and as a LinkOpen link (components/home-fragments.js, PastedDoc),
// on a monitor's screen
function PastedDoc({ width }) {
    const label = { display: 'flex', fontFamily: 'Geist', fontWeight: 500, fontSize: 14, color: C.paperSoft }
    const line = { display: 'flex', flexWrap: 'wrap', marginTop: 8, padding: '10px 14px', borderRadius: 4, background: C.paperLine, fontFamily: 'Geist', fontSize: 16, lineHeight: 1.4, color: C.paperInk }
    const note = { display: 'flex', marginTop: 8, fontFamily: 'Geist', fontSize: 14 }
    return (
        <div style={{ display: 'flex', flexDirection: 'column', width, padding: 26, borderRadius: 6, background: C.cream, boxShadow: `0 0 0 9px ${C.ring}, 0 0 0 10px rgba(0,0,0,.3), 0 1px 0 10px rgba(255,255,255,.7)` }}>
            <div style={label}>Team space / Weekly sync</div>
            <div style={{ display: 'flex', marginTop: 6, fontFamily: 'Geist', fontWeight: 600, fontSize: 22, letterSpacing: -0.44, color: C.paperInk }}>Weekly sync, 14 November</div>
            <div style={{ ...label, marginTop: 20 }}>Pasted as it is</div>
            <div style={{ ...line, color: C.paperSoft, wordBreak: 'break-all' }}>Notes: obsidian://open?vault=Work&file=Meeting%20notes</div>
            <div style={{ ...note, fontWeight: 500, color: C.danger }}>Plain text. Clicking it does nothing.</div>
            <div style={{ ...label, marginTop: 20 }}>Through LinkOpen</div>
            <div style={line}>
                <span>Notes:&nbsp;</span>
                <span style={{ color: C.link, textDecoration: 'underline' }}>Meeting notes</span>
            </div>
            <div style={{ ...note, fontWeight: 600, color: C.paperInk }}>Opens the note in Obsidian.</div>
        </div>
    )
}

// 1400 × 560: the converter's faceplate on the wall, beside a monitor showing a shared doc
function Marquee({ mark }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 1400, height: 560, padding: '0 48px', backgroundImage: WALL }}>
            <Plate width={780} height={464} style={{ flexDirection: 'column', justifyContent: 'space-between', padding: '34px 36px 38px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Wordmark size={22} mark={mark} />
                    <div style={{ display: 'flex', gap: 26 }}>
                        <Print led={C.amber}>Signal</Print>
                        <Print led={C.power}>Power</Print>
                    </div>
                </div>
                <Display lines={HEADLINE('OBSIDIAN://')} width={708} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'Geist' }}>
                    <div style={{ display: 'flex', fontSize: 23, lineHeight: 1.4, color: C.ink2, maxWidth: 620 }}>Paste an app link and get an https link that Notion, GitHub and Gmail keep clickable.</div>
                    <div style={{ display: 'flex', fontSize: 17, color: C.ink2 }}>Free, no account, nothing stored.</div>
                </div>
            </Plate>
            <Plate width={500} height={464} seed={1} style={{ flexDirection: 'column', padding: '26px 30px 30px' }}>
                <Print>Monitor</Print>
                <div style={{ display: 'flex', marginTop: 26, padding: 10 }}>
                    <PastedDoc width={420} />
                </div>
            </Plate>
        </div>
    )
}

// 1200 × 630, the link preview: the converter's faceplate edge to edge, its display
// showing the headline
function Preview({ mark }) {
    const { width, height } = PREVIEW
    return (
        <Plate width={width} height={height} round={false} seed={2} style={{ flexDirection: 'column', justifyContent: 'space-between', padding: '50px 56px 52px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Wordmark size={30} mark={mark} />
                <div style={{ display: 'flex', gap: 30 }}>
                    <Print size={15} led={C.amber}>Signal</Print>
                    <Print size={15} led={C.power}>Power</Print>
                </div>
            </div>
            <Display lines={HEADLINE('SLACK://')} width={width - 112} pad={14} />
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', fontFamily: 'Geist' }}>
                <div style={{ display: 'flex', maxWidth: 760, fontSize: 26, lineHeight: 1.35, color: C.ink2 }}>Paste an app link and get an https link that Notion, GitHub and Gmail keep clickable.</div>
                <Print size={15}>linkopen.app</Print>
            </div>
        </Plate>
    )
}

// Ivory round a transparent window, in a dark bezel ring, with the name in the
// wider band below it. The faceplate is drawn as four bands, each painted with
// its part of one gradient, so the window stays clear.
function Frame({ scale, mark }) {
    const s = n => n * scale
    const { width, height, window: w } = FRAME
    const band = (left, top, bw, bh) => ({
        position: 'absolute', left: s(left), top: s(top), width: s(bw), height: s(bh),
        backgroundImage: IVORY, backgroundSize: `${s(width)}px ${s(height)}px`, backgroundPosition: `${-s(left)}px ${-s(top)}px`,
    })
    const below = height - w.top - w.height
    const ring = 9
    return (
        <div style={{ display: 'flex', position: 'relative', width: s(width), height: s(height) }}>
            <div style={band(0, 0, width, w.top)} />
            <div style={band(0, w.top, w.left, w.height)} />
            <div style={band(w.left + w.width, w.top, width - w.left - w.width, w.height)} />
            <div style={band(0, w.top + w.height, width, below)} />
            <div style={{ position: 'absolute', left: s(w.left - ring), top: s(w.top - ring), width: s(w.width + ring * 2), height: s(w.height + ring * 2), border: `${s(ring)}px solid ${C.ring}`, borderRadius: s(14) }} />
            <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'space-between', left: s(w.left), top: s(w.top + w.height + ring), width: s(w.width), height: s(below - ring) }}>
                <Wordmark size={s(20)} mark={px => mark(px / scale)} />
                <Print size={s(12.5)} led={C.power}>linkopen.app</Print>
            </div>
            <Screws width={s(width)} height={s(height)} k={scale} />
        </div>
    )
}

export async function GET(_request, { params }) {
    const { file } = await params
    if (!BRAND_FILES.includes(file)) notFound()

    const mark = await marks()
    if (file === STORE_ICON.file) {
        const { size, art } = STORE_ICON
        return new ImageResponse(<Icon size={art} mark={mark} />, { width: size, height: size, headers: CACHE })
    }
    const icon = file.match(/^icon-(\d+)\.png$/)
    if (icon) {
        const size = Number(icon[1])
        return new ImageResponse(<Icon size={size} mark={mark} />, { width: size, height: size, headers: CACHE })
    }

    const options = { fonts: await fonts(), headers: CACHE }
    if (file === 'tile-440x280.png') return new ImageResponse(<SmallTile mark={mark} />, { ...options, width: 440, height: 280 })
    if (file === 'tile-1400x560.png') return new ImageResponse(<Marquee mark={mark} />, { ...options, width: 1400, height: 560 })
    if (file === PREVIEW.file) return new ImageResponse(<Preview mark={mark} />, { ...options, width: PREVIEW.width, height: PREVIEW.height })

    const { scale } = FRAME.files.find(f => f.file === file)
    return new ImageResponse(<Frame scale={scale} mark={mark} />, { ...options, width: FRAME.width * scale, height: FRAME.height * scale })
}
