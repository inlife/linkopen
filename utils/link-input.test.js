import { describe, it, expect } from 'vitest'
import { MAX_LENGTH, readInput, schemeLabel } from './link-input'

describe('readInput', () => {
    it('is empty with nothing typed', () => {
        expect(readInput('')).toEqual({ state: 'empty' })
    })

    it('waits while the scheme itself is being typed', () => {
        expect(readInput('sla')).toEqual({
            state: 'typing',
            message: 'Keep going: an app link starts with its scheme and a colon, like slack: or obsidian:.',
        })
    })

    it('asks for a scheme when there is none', () => {
        expect(readInput('hello world')).toEqual({
            state: 'error',
            message: 'Start with the app’s scheme, like slack:// or obsidian://. Without it the link can’t open an app.',
        })
    })

    it('takes links up to 2048 characters', () => {
        expect(MAX_LENGTH).toBe(2048)
        const long = 'slack://' + 'a'.repeat(2041)
        expect(readInput(long)).toEqual({ state: 'error', message: 'That link is 2049 characters long. LinkOpen takes up to 2048.' })
        expect(readInput(long.slice(0, 2048)).state).toBe('app')
    })

    it('refuses blocked schemes', () => {
        expect(readInput('javascript:alert(1)')).toEqual({ state: 'error', message: 'javascript: links can’t be shared through LinkOpen.' })
    })

    it('marks website links', () => {
        expect(readInput('https://example.com')).toEqual({
            state: 'web',
            scheme: 'https',
            message: 'This is a website link. People who click it see the address and confirm before they go.',
        })
    })

    it('names the app an app link opens', () => {
        expect(readInput('slack://open')).toEqual({ state: 'app', scheme: 'slack', message: 'Opens in Slack.' })
        expect(readInput('myapp://x')).toEqual({ state: 'app', scheme: 'myapp', message: 'Opens the app that handles myapp: links.' })
    })
})

describe('schemeLabel', () => {
    it('spells the scheme with the slashes the link has', () => {
        expect(schemeLabel('slack')).toBe('SLACK://')
        expect(schemeLabel('things', 'things:///')).toBe('THINGS:///')
        expect(schemeLabel('spotify', 'spotify:track:1')).toBe('SPOTIFY:')
    })

    it('falls back to APP:// when the scheme would not fit a narrow line', () => {
        expect(schemeLabel('com.example.longapp')).toBe('APP://')
    })
})
