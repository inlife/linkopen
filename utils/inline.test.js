import { describe, it, expect } from 'vitest'
import { parseInline } from './inline'

describe('parseInline', () => {
    it('splits code, links and interface labels out of a sentence', () => {
        expect(parseInline('Run **Copy LinkOpen Link** or `chmod +x linkopen.sh`, see [the guide](/obsidian-links).')).toEqual([
            { type: 'text', value: 'Run ' },
            { type: 'ui', value: 'Copy LinkOpen Link' },
            { type: 'text', value: ' or ' },
            { type: 'code', value: 'chmod +x linkopen.sh' },
            { type: 'text', value: ', see ' },
            { type: 'link', value: 'the guide', href: '/obsidian-links' },
            { type: 'text', value: '.' },
        ])
    })

    it('leaves markup inside code alone', () => {
        expect(parseInline('`{"error": "…"}` and `**x**`')).toEqual([
            { type: 'code', value: '{"error": "…"}' },
            { type: 'text', value: ' and ' },
            { type: 'code', value: '**x**' },
        ])
    })

    it('returns plain text as one part', () => {
        expect(parseInline('No markup here.')).toEqual([{ type: 'text', value: 'No markup here.' }])
        expect(parseInline('')).toEqual([])
    })
})
