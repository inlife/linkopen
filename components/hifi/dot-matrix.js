'use client'

import { useEffect, useRef } from 'react'
import cx from 'components/hifi/cx'
import FONT from 'components/hifi/dot-font'

// A dot-matrix display: a 5×7 font, every dot drawn, the lit ones glowing amber.
// A change sweeps in column by column. It plays even with Reduce Motion: the
// owner chose to keep the display alive.
//
// `lines` is the text: an array of lines, or an object keyed by the line count of
// each layout ({ 2: [...], 4: [...] }) when the wording changes with the layout.
// `layouts` are tried in order; the first whose dots would be at least `min` px
// apart is used. They are fixed for the life of the display.
// The canvas is aria-hidden: put the words it shows in text beside it.

const PAD = 2
const GAP = 2

// The display on the home page's apps board: two lines from 650 px wide, four below that.
// A line holds (cols - 3) / 6 characters: 16 wide, 11 narrow.
export const HEADLINE = [{ cols: 100, lines: 2, min: 6.5 }, { cols: 70, lines: 4, min: 0 }]
// The sign on the back panel: one line
export const SIGN = [{ cols: 51, lines: 1, min: 0 }]

const rowsOf = layout => layout.lines * 7 + (layout.lines - 1) * GAP + PAD * 2

function matrix(canvas, layouts) {
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let L, pitch = 8, cols = 0, rows = 0, cur, tgt, at, bg, sprite, raf = 0, words = null

    const pick = () => {
        const w = canvas.clientWidth
        return layouts.find(l => w / l.cols >= l.min) || layouts[layouts.length - 1]
    }
    function build() {
        L = pick()
        const w = canvas.clientWidth
        cols = L.cols
        pitch = w / cols
        rows = rowsOf(L)
        canvas.style.height = rows * pitch + 'px'
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(rows * pitch * dpr)
        cur = new Float32Array(cols * rows)
        tgt = new Uint8Array(cols * rows)
        at = new Float32Array(cols * rows)
        // The unlit dots, drawn once
        bg = document.createElement('canvas')
        bg.width = canvas.width
        bg.height = canvas.height
        const g = bg.getContext('2d')
        g.fillStyle = 'rgba(255,255,255,.055)'
        const r = pitch * 0.34 * dpr
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            g.beginPath()
            g.arc((x + 0.5) * pitch * dpr, (y + 0.5) * pitch * dpr, r, 0, 7)
            g.fill()
        }
        // One lit dot with its glow, stamped wherever a dot is on
        const s = Math.ceil(pitch * 3.2 * dpr)
        sprite = document.createElement('canvas')
        sprite.width = sprite.height = s
        const sg = sprite.getContext('2d'), c = s / 2, gr = sg.createRadialGradient(c, c, 0, c, c, c)
        gr.addColorStop(0, 'rgba(255,240,204,1)')
        gr.addColorStop(0.12, 'rgba(255,192,96,1)')
        gr.addColorStop(0.2, 'rgba(255,173,51,1)')
        gr.addColorStop(0.225, 'rgba(255,160,45,.34)')
        gr.addColorStop(0.42, 'rgba(255,140,30,.07)')
        gr.addColorStop(1, 'rgba(255,140,30,0)')
        sg.fillStyle = gr
        sg.fillRect(0, 0, s, s)
    }
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        // Nothing to draw on a display without width (hidden)
        if (!canvas.width || !sprite.width) return
        ctx.drawImage(bg, 0, 0)
        const s = sprite.width, p = pitch * dpr
        for (let i = 0; i < cur.length; i++) if (cur[i] > 0.01) {
            ctx.globalAlpha = Math.min(1, cur[i])
            ctx.drawImage(sprite, ((i % cols) + 0.5) * p - s / 2, (Math.floor(i / cols) + 0.5) * p - s / 2)
        }
        ctx.globalAlpha = 1
    }
    function tick(now) {
        let busy = false
        for (let i = 0; i < cur.length; i++) {
            if (now < at[i]) {
                busy = true
                continue
            }
            const goal = tgt[i], v = cur[i]
            if (Math.abs(goal - v) > 0.005) {
                cur[i] = goal ? v + (1 - v) * 0.32 : v * 0.8
                busy = true
            } else cur[i] = goal
        }
        draw()
        raf = busy ? requestAnimationFrame(tick) : 0
    }
    // Show text: the lines are chosen by the layout, then swept in column by column
    function show(next, { sweep = 4, instant = false } = {}) {
        words = next
        const fresh = new Uint8Array(cols * rows)
        next(L.lines).forEach((line, n) => {
            const y0 = PAD + n * (7 + GAP)
            ;[...line.toUpperCase()].forEach((ch, k) => {
                const glyph = FONT[ch] || FONT[' '], x0 = PAD + k * 6
                for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
                    if ((glyph[r] >> (4 - c)) & 1 && x0 + c < cols) fresh[(y0 + r) * cols + x0 + c] = 1
                }
            })
        })
        const now = performance.now()
        for (let i = 0; i < fresh.length; i++) if (fresh[i] !== tgt[i]) {
            at[i] = now + (i % cols) * sweep
            if (instant) cur[i] = fresh[i]
        }
        tgt = fresh
        if (!raf) raf = requestAnimationFrame(tick)
    }

    build()
    let lastW = canvas.clientWidth
    const resize = new ResizeObserver(() => {
        if (canvas.clientWidth === lastW) return
        lastW = canvas.clientWidth
        const before = L
        build()
        if (words) show(words, { instant: L === before })
    })
    resize.observe(canvas)

    return {
        show,
        stop() {
            resize.disconnect()
            cancelAnimationFrame(raf)
        },
    }
}

export default function DotMatrix({ lines, layouts = HEADLINE, sweep = 4, startInView = false, className }) {
    const canvas = useRef(null)
    const display = useRef(null)
    const text = JSON.stringify(lines)

    useEffect(() => {
        display.current = matrix(canvas.current, layouts)
        return () => display.current.stop()
    }, [])

    useEffect(() => {
        const parsed = JSON.parse(text)
        const next = n => (Array.isArray(parsed) ? parsed : parsed[n] || [])
        if (!startInView) {
            display.current.show(next, { sweep })
            return
        }
        // Lights up once it's on screen
        const seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            seen.disconnect()
            display.current.show(next, { sweep })
        }, { threshold: 0.4 })
        seen.observe(canvas.current)
        return () => seen.disconnect()
    }, [text, sweep, startInView])

    // The height each layout takes, reserved before the script runs (globals.css .dots)
    const [wide, narrow] = layouts
    const ratios = { '--ar-wide': `${wide.cols} / ${rowsOf(wide)}` }
    if (narrow) ratios['--ar-narrow'] = `${narrow.cols} / ${rowsOf(narrow)}`

    return <canvas ref={canvas} className={cx('dots', className)} style={ratios} aria-hidden="true" />
}
