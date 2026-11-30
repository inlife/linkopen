import { ImageResponse } from 'next/og'
import { readFile } from 'fs/promises'
import path from 'path'
import { notFound } from 'next/navigation'
import { BRAND_FILES, FRAME, STORE_ICON } from 'utils/data/brand'

// The brand kit's images (utils/data/brand.js), drawn once at deploy time:
// the app icon from app/icon.svg at each size, the store tiles, and the
// screenshot frame. Fonts are the site's own, as TTF files beside this folder
// (next/og can't read the WOFF2 files next/font makes).
//
// The addresses carry no version, so browsers keep a file for a day rather
// than next/og's default of a year: a changed icon reaches people tomorrow.
const CACHE = { 'Cache-Control': 'public, max-age=86400' }

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
    return BRAND_FILES.map(file => ({ file }))
}

const C = { ground: '#133621', ink: '#ffffff', soft: '#bcd3c4', night: '#0a0f0c', paper: '#f2f3ef', grey: '#5b5f70', danger: '#b42318' }

const read = file => readFile(path.join(process.cwd(), 'app', file))

async function fonts() {
    const [display, text] = await Promise.all([
        read('brand/fonts/big-shoulders-800.ttf'),
        read('brand/fonts/public-sans-600.ttf'),
    ])
    return [
        { name: 'Big Shoulders', data: display, weight: 800, style: 'normal' },
        { name: 'Public Sans', data: text, weight: 600, style: 'normal' },
    ]
}

// The icon's three shapes (app/icon.svg) without its square, cropped to their box
function Glyph({ height, color = C.ink }) {
    return (
        <svg width={height * 4 / 3} height={height} viewBox="8 10 16 12">
            <path fill={color} d="M8 11.5C8 10.6716 8.67157 10 9.5 10H13.5C14.3284 10 15 10.6716 15 11.5V12.5C15 13.3284 14.3284 14 13.5 14H9.5C8.67157 14 8 13.3284 8 12.5V11.5Z" />
            <path fill={color} d="M17 19.5C17 18.6716 17.6716 18 18.5 18H22.5C23.3284 18 24 18.6716 24 19.5V20.5C24 21.3284 23.3284 22 22.5 22H18.5C17.6716 22 17 21.3284 17 20.5V19.5Z" />
            <path fill={color} d="M14.5 12H17.5C17.7761 12 18 12.2239 18 12.5V19.5C18 19.7761 17.7761 20 17.5 20H14.5C14.2239 20 14 19.7761 14 19.5V12.5C14 12.2239 14.2239 12 14.5 12Z" />
        </svg>
    )
}

function Wordmark({ size }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.3 }}>
            <Glyph height={size * 0.62} />
            <div style={{ fontFamily: 'Big Shoulders', fontSize: size, lineHeight: 1, color: C.ink, textTransform: 'uppercase' }}>LinkOpen</div>
        </div>
    )
}

// The home page's headline: Make [slack://] links clickable, the scheme in a white slot
function Headline({ size, scheme }) {
    const line = { display: 'flex', alignItems: 'center', fontFamily: 'Big Shoulders', fontSize: size, lineHeight: 0.92, color: C.ink, textTransform: 'uppercase' }
    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={line}>
                <span>Make</span>
                <div style={{ display: 'flex', alignItems: 'center', height: size * 0.74, marginLeft: size * 0.2, padding: `0 ${size * 0.14}px`, background: C.ink, color: C.night, fontFamily: 'Public Sans', fontSize: size * 0.34, textTransform: 'none' }}>
                    {scheme}
                </div>
            </div>
            <div style={line}>Links clickable</div>
        </div>
    )
}

function Icon({ size, svg }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
            <img width={size} height={size} src={`data:image/svg+xml;base64,${svg.toString('base64')}`} alt="" />
        </div>
    )
}

function SmallTile() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: 30, background: C.ground }}>
            <Wordmark size={30} />
            <Headline size={56} scheme="slack://" />
        </div>
    )
}

// The same note pasted as an app link and as a LinkOpen link (components/home-fragments.js, PastedDoc)
function PastedDoc({ width }) {
    const label = { fontFamily: 'Public Sans', fontSize: 15, color: '#4d564f' }
    const row = { display: 'flex', marginTop: 8, padding: '12px 16px', background: C.paper, fontFamily: 'Public Sans', fontSize: 18, color: C.night }
    return (
        <div style={{ display: 'flex', flexDirection: 'column', width, padding: 32, background: C.ink }}>
            <div style={{ ...label, display: 'flex' }}>Team space / Weekly sync</div>
            <div style={{ display: 'flex', marginTop: 10, fontFamily: 'Public Sans', fontSize: 26, color: C.night }}>Weekly sync, 14 November</div>
            <div style={{ ...label, display: 'flex', marginTop: 28 }}>Pasted as it is</div>
            <div style={{ ...row, color: C.grey, wordBreak: 'break-all' }}>Notes: obsidian://open?vault=Work&file=Meeting%20notes</div>
            <div style={{ display: 'flex', marginTop: 8, fontFamily: 'Public Sans', fontSize: 15, color: C.danger }}>Plain text. Clicking it does nothing.</div>
            <div style={{ ...label, display: 'flex', marginTop: 28 }}>Through LinkOpen</div>
            <div style={row}>
                <span>Notes:&nbsp;</span>
                <span style={{ color: C.ground, textDecoration: 'underline' }}>Meeting notes</span>
            </div>
            <div style={{ display: 'flex', marginTop: 8, fontFamily: 'Public Sans', fontSize: 15, color: C.night }}>Opens the note in Obsidian.</div>
        </div>
    )
}

function Marquee() {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', height: '100%', padding: '0 64px', background: C.ground }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '56px 0' }}>
                <Wordmark size={44} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <Headline size={112} scheme="obsidian://" />
                    <div style={{ display: 'flex', marginTop: 28, fontFamily: 'Public Sans', fontSize: 28, color: C.soft }}>Free, no account, nothing stored.</div>
                </div>
            </div>
            <PastedDoc width={500} />
        </div>
    )
}

// Green around a transparent window, with the wordmark in the wider band below it
function Frame({ scale }) {
    const s = n => n * scale
    const { width, height, window: w } = FRAME
    const band = { position: 'absolute', background: C.ground }
    const below = height - w.top - w.height
    return (
        <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%' }}>
            <div style={{ ...band, left: 0, top: 0, width: s(width), height: s(w.top) }} />
            <div style={{ ...band, left: 0, top: s(w.top), width: s(w.left), height: s(w.height) }} />
            <div style={{ ...band, left: s(w.left + w.width), top: s(w.top), width: s(width - w.left - w.width), height: s(w.height) }} />
            <div style={{ ...band, display: 'flex', alignItems: 'center', justifyContent: 'space-between', left: 0, top: s(w.top + w.height), width: s(width), height: s(below), padding: `0 ${s(w.left)}px` }}>
                <Wordmark size={s(26)} />
                <div style={{ display: 'flex', fontFamily: 'Public Sans', fontSize: s(17), color: C.soft }}>linkopen.app</div>
            </div>
        </div>
    )
}

export async function GET(_request, { params }) {
    const { file } = await params
    if (!BRAND_FILES.includes(file)) notFound()

    if (file === STORE_ICON.file) {
        const { size, art } = STORE_ICON
        return new ImageResponse(<Icon size={art} svg={await read('icon.svg')} />, { width: size, height: size, headers: CACHE })
    }
    const icon = file.match(/^icon-(\d+)\.png$/)
    if (icon) {
        const size = Number(icon[1])
        return new ImageResponse(<Icon size={size} svg={await read('icon.svg')} />, { width: size, height: size, headers: CACHE })
    }

    const options = { fonts: await fonts(), headers: CACHE }
    if (file === 'tile-440x280.png') return new ImageResponse(<SmallTile />, { ...options, width: 440, height: 280 })
    if (file === 'tile-1400x560.png') return new ImageResponse(<Marquee />, { ...options, width: 1400, height: 560 })

    const { scale } = FRAME.files.find(f => f.file === file)
    return new ImageResponse(<Frame scale={scale} />, { ...options, width: FRAME.width * scale, height: FRAME.height * scale })
}
