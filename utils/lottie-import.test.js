import { describe, expect, it } from 'vitest'
import { cleanPosterSvg, posterFrame, recolour, SITE_COLOURS } from './lottie-import'

const fill = (role, k = [1, 0, 0, 1]) => ({ ty: 'fl', nm: role, c: { a: 0, k } })

describe('recolour', () => {
    it('paints every fill and stroke by its role, at any depth', () => {
        const json = {
            layers: [
                { shapes: [{ ty: 'gr', it: [fill('role:c3'), { ty: 'st', nm: 'role:c5', c: { a: 0, k: [0, 0, 0, 1] } }] }] },
            ],
        }
        expect(recolour(json)).toEqual([])
        const [gold, night] = json.layers[0].shapes[0].it
        // lottie-web draws each channel as Math.floor(value × 255)
        const drawn = k => k.slice(0, 3).map(v => Math.floor(v * 255))
        expect(drawn(gold.c.k)).toEqual([0xf4, 0xd9, 0x6c])
        expect(drawn(night.c.k)).toEqual([0x0a, 0x0f, 0x0c])
        expect(gold.c.k[3]).toBe(1)
    })

    it('keeps every channel value exact through lottie-web\'s rounding', () => {
        for (let v = 0; v < 256; v++) {
            const hex = '#' + v.toString(16).padStart(2, '0').repeat(3)
            const json = { shapes: [fill('role:c1')] }
            recolour(json, { c1: hex })
            expect(Math.floor(json.shapes[0].c.k[0] * 255)).toBe(v)
        }
    })

    it('reports paint it cannot colour instead of guessing', () => {
        const json = { shapes: [fill('role:c9'), fill('outline'), { ty: 'fl', nm: 'role:c1', c: { a: 1, k: [] } }] }
        expect(recolour(json).sort()).toEqual(['(unnamed)', 'c1', 'c9'])
    })

    it('covers every role the studio authors in', () => {
        expect(Object.keys(SITE_COLOURS).sort()).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'ink', 'light'])
    })
})

describe('posterFrame', () => {
    it('reads the poster marker', () => {
        expect(posterFrame({ ip: 0, markers: [{ tm: 4, cm: 'intro' }, { tm: 18, cm: 'poster' }] })).toBe(18)
    })
    it('counts from the first frame', () => {
        expect(posterFrame({ ip: 10, markers: [{ tm: 28, cm: 'poster' }] })).toBe(18)
    })
    it('falls back to the first frame', () => {
        expect(posterFrame({ ip: 10 })).toBe(0)
    })
})

describe('cleanPosterSvg', () => {
    const rendered = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080" preserveAspectRatio="xMidYMid slice" style="width: 100%; height: 100%;"><g transform="matrix(0.9819,-0.18936,0.18936,0.9819,540,1.2246467991473532e-16)"><path d="M0,-392.123456 C216.3448028564453,-392 1,2"></path></g></svg>'

    it('drops the container sizing and keeps the viewBox', () => {
        const svg = cleanPosterSvg(rendered)
        expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid meet">')).toBe(true)
        expect(svg).not.toMatch(/width=|height=|style=/)
    })

    it('rounds every decimal to three places, exponents included', () => {
        const svg = cleanPosterSvg(rendered)
        expect(svg).toContain('d="M0,-392.123 C216.345,-392 1,2"')
        expect(svg).toContain('matrix(0.982,-0.189,0.189,0.982,540,0)')
    })

    it('refuses an svg that could not stand alone', () => {
        expect(() => cleanPosterSvg('<div></div>')).toThrow(/No <svg>/)
        expect(() => cleanPosterSvg('<svg xmlns="http://www.w3.org/2000/svg"></svg>')).toThrow(/viewBox/)
    })
})
