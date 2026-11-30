// The small piece of Markdown that data files may use inside a sentence:
// `code`, [a link](/path) and **an interface label**. Anything else stays
// plain text. components/inline.js turns the parts into elements.

const PATTERN = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g

export function parseInline(text) {
    const parts = []
    let last = 0
    for (const m of text.matchAll(PATTERN)) {
        if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) })
        if (m[1] !== undefined) parts.push({ type: 'code', value: m[1] })
        else if (m[2] !== undefined) parts.push({ type: 'link', value: m[2], href: m[3] })
        else parts.push({ type: 'ui', value: m[4] })
        last = m.index + m[0].length
    }
    if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
    return parts
}
