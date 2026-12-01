import PageShell from 'components/page-shell'
import Keycap from 'components/hifi/keycap'

// Server component: the frame of a tool page. The tool itself sits in the large
// unit right under the title, so it's the first thing on the screen; each page's
// explanation follows, then the other tools as keys on a board, then the footer.

const ALL_TOOLS = [
    { slug: 'url-compatibility-checker', name: 'URL Compatibility Checker', tagline: 'See which apps keep a link clickable' },
    { slug: 'deep-link-builder', name: 'Deep Link Builder', tagline: 'Slack, Obsidian, Zoom, Notion and Figma links from a form' },
    { slug: 'markdown-link-generator', name: 'Markdown Link Generator', tagline: 'One link as Markdown, Slack, HTML and more' },
    { slug: 'url-scheme-registry', name: 'URL Scheme List', tagline: 'Deep link formats for common apps' },
    { slug: 'readme-badge', name: 'README Badge Maker', tagline: 'Open in VS Code, Obsidian or Slack badges for a README' },
]

export default function ToolShell({ slug, title, intro, tool, children }) {
    const others = ALL_TOOLS.filter(t => t.slug !== slug)

    return (
        <PageShell
            current="/tools"
            crumbs={[{ href: '/', label: 'Home' }, { href: '/tools', label: 'Tools' }, { label: title }]}
            title={title}
            intro={intro}
            band={tool}
        >
            {children}

            <section aria-labelledby="other-tools-title" className="hifi room">
                <div className="rack">
                    <h2 id="other-tools-title" className="heading" data-rise>Other tools</h2>
                    <ul className="board mt-10 sm:mt-14 [--cols:2] lg:[--cols:4]" data-rise>
                        {others.map(t => (
                            <li key={t.slug}>
                                <Keycap href={`/tools/${t.slug}`} name={t.name} note={t.tagline} className="min-h-[136px]" />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </PageShell>
    )
}

export { ALL_TOOLS }
