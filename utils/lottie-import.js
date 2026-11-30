// Turns a loop made in lottie-studio into the files the site serves (see
// scripts/import-lottie.mjs). The studio names every fill and stroke after its
// colour role (role:c1 … role:c5, role:light, role:ink), so the site's colours
// are applied by role, not by matching colour values.

export const SITE_COLOURS = {
    c1: '#24603d', // a soft step up from the green ground: backdrops
    c2: '#bcd3c4', // mint: motifs
    c3: '#f4d96c', // gold: the accent, always the link itself
    c4: '#f2f3ef', // paper: the big light shapes
    c5: '#0a0f0c', // night: dark shapes and details
    light: '#ffffff',
    ink: '#0a0f0c',
}

// lottie-web draws a channel as Math.floor(value × 255), so each channel is stored
// as the middle of its step: it survives the rounding and floors back to itself.
const toUnit = hex => [1, 3, 5].map(i => Math.round(((parseInt(hex.slice(i, i + 2), 16) + 0.5) / 255) * 10000) / 10000)

// Recolours a Lottie JSON object in place. Returns the roles it found that the
// palette doesn't cover, so the import can refuse a file it can't colour fully.
export function recolour(json, colours = SITE_COLOURS) {
    const unknown = new Set()
    const walk = node => {
        if (Array.isArray(node)) return node.forEach(walk)
        if (!node || typeof node !== 'object') return
        if ((node.ty === 'fl' || node.ty === 'st') && node.c) {
            const role = typeof node.nm === 'string' && node.nm.startsWith('role:') ? node.nm.slice(5) : null
            const colour = role && colours[role]
            // An animated colour has keyframes in c.k; the studio never makes one
            if (!colour || node.c.a) unknown.add(role || '(unnamed)')
            else node.c.k = [...toUnit(colour), 1]
        }
        Object.values(node).forEach(walk)
    }
    walk(json)
    return [...unknown]
}

// The frame the studio marked as the poster: a full, settled moment. Counted
// from the first frame, the way lottie-web's goToAndStop(frame, true) counts.
export function posterFrame(json) {
    const marker = (json.markers || []).find(m => m.cm === 'poster')
    return marker ? marker.tm - (json.ip || 0) : 0
}

// lottie-web's rendered <svg> made fit to stand alone as an <img>: drop the
// sizing it gets from its container, keep the viewBox, and round every decimal
// to three places (a rotation in a matrix() is off by under 0.2 px at 300 px).
export function cleanPosterSvg(svg) {
    svg = svg.replace(/-?\d+\.\d+(?:e[-+]?\d+)?/gi, n => String(+Number(n).toFixed(3)))
    const open = svg.match(/^<svg\b[^>]*>/)
    if (!open) throw new Error('No <svg> element in the rendered poster')
    const tag = open[0]
        .replace(/\s(width|height|style)="[^"]*"/g, '')
        .replace(/\spreserveAspectRatio="[^"]*"/, '')
        .replace(/>$/, ' preserveAspectRatio="xMidYMid meet">')
    if (!/\sviewBox="/.test(tag)) throw new Error('The rendered poster has no viewBox')
    if (!/\sxmlns="/.test(tag)) throw new Error('The rendered poster has no xmlns')
    return tag + svg.slice(open[0].length)
}
