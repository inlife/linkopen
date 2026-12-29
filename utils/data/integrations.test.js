import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'fs'
import path from 'path'
import { GROUPS, INTEGRATIONS, anchorRedirects } from './integrations'
import { parseInline } from '../inline'

// The drawn interface pieces an aside can name (read from the source: the
// tests don't compile JSX)
const FRAGMENTS = [...readFileSync(path.join(__dirname, '../../components/home-fragments.js'), 'utf8')
    .matchAll(/^export function (\w+)/gm)].map(m => m[1])

// Every string that's rendered with Inline
function texts(entry) {
    const out = []
    for (const section of entry.sections) {
        for (const block of section.body) {
            if (typeof block === 'string') out.push(block)
            else if (block.steps) out.push(...block.steps)
            else if (block.list) out.push(...block.list)
            else if (block.table) out.push(...block.table.rows.flat())
        }
    }
    return out
}

describe('integrations data', () => {
    it('has unique, URL-friendly slugs', () => {
        const slugs = INTEGRATIONS.map(i => i.slug)
        expect(new Set(slugs).size).toBe(slugs.length)
        for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    })

    for (const entry of INTEGRATIONS) {
        describe(entry.slug, () => {
            it('has the fields every page needs', () => {
                for (const field of ['name', 'summary', 'platforms', 'sends']) {
                    expect(typeof entry[field], field).toBe('string')
                    expect(entry[field].trim(), field).not.toBe('')
                }
                expect(GROUPS.map(g => g.id)).toContain(entry.group)
                expect(entry.summary.length).toBeLessThanOrEqual(160)
                expect(entry.sections.length).toBeGreaterThan(0)
                for (const { label, url } of [entry.install ?? []].flat()) {
                    expect(label).toBeTruthy()
                    expect(url).toMatch(/^https:\/\//)
                }
                if (entry.source) expect(entry.source).toMatch(/^https:\/\//)
            })

            it('has sections with unique titles and known blocks', () => {
                const titles = entry.sections.map(s => s.title)
                expect(new Set(titles).size).toBe(titles.length)
                for (const section of entry.sections) {
                    expect(section.body.length).toBeGreaterThan(0)
                    for (const block of section.body) {
                        const known = typeof block === 'string' || Array.isArray(block.steps) || Array.isArray(block.list) || block.table
                        expect(known, JSON.stringify(block)).toBeTruthy()
                    }
                }
            })

            it('has asides the page can draw', () => {
                for (const section of entry.sections) {
                    (section.aside || []).forEach((item, i) => {
                        if (item.response !== undefined) {
                            // A response is the output of the snippet right before it
                            expect(section.aside[i - 1]?.code, `response ${i} in ${section.title}`).toBeDefined()
                        } else if (item.code !== undefined) {
                            expect(item.label).toBeTruthy()
                        } else if (item.image) {
                            expect(item.alt).toBeTruthy()
                            expect(item.width && item.height).toBeTruthy()
                            expect(existsSync(path.join(__dirname, '../../public', item.image)), item.image).toBe(true)
                        } else {
                            expect(FRAGMENTS, JSON.stringify(item)).toContain(item.fragment)
                        }
                    })
                }
            })

            it('closes every bit of inline markup', () => {
                for (const text of texts(entry)) {
                    const leftover = parseInline(text).filter(p => p.type === 'text').map(p => p.value).join('')
                    expect(leftover, text).not.toMatch(/`|\*\*|\]\(/)
                }
            })
        })
    }

    it('keeps every old /integrations# anchor pointing at a page', () => {
        const redirects = anchorRedirects()
        const anchors = INTEGRATIONS.flatMap(i => i.anchors || [])
        expect(new Set(anchors).size).toBe(anchors.length)
        // The sections the single integrations page had before each got its own page
        for (const old of ['api', 'prefill', 'shortcuts', 'raycast', 'shell', 'obsidian']) {
            expect(INTEGRATIONS.map(i => i.slug)).toContain(redirects[old])
        }
    })
})
