import { describe, it, expect } from 'vitest'
import { BRAND_FILES, FRAME, ICON_SIZES, LONG, SHORT } from './brand'

describe('brand kit', () => {
    it('has a short description stores accept', () => {
        expect(SHORT.length).toBeLessThanOrEqual(80)
        expect(SHORT).not.toMatch(/\.$/)
    })

    it('has a long description in plain paragraphs', () => {
        expect(LONG.length).toBeGreaterThan(0)
        for (const p of LONG) expect(p).not.toMatch(/\n|[*`<]/)
    })

    it('has the icon sizes stores ask for, once each', () => {
        expect(ICON_SIZES).toEqual([16, 32, 48, 128, 256, 512])
        expect(new Set(BRAND_FILES).size).toBe(BRAND_FILES.length)
    })

    it('has a 16:10 window inside the frame', () => {
        const { width, height, window: w } = FRAME
        expect(w.width / w.height).toBe(16 / 10)
        expect(w.left + w.width).toBeLessThanOrEqual(width)
        expect(w.top + w.height).toBeLessThanOrEqual(height)
    })
})
