import PageShell from 'components/page-shell'

// Server component: the frame of a tool page. The tool itself sits on the green
// band right under the title, so it's the first thing on the screen; each page's
// explanation follows, then the other tools and the site footer.

const ALL_TOOLS = [
    { slug: 'url-compatibility-checker', name: 'URL Compatibility Checker', tagline: 'See which apps keep a link clickable' },
    { slug: 'deep-link-builder', name: 'Deep Link Builder', tagline: 'Slack, Obsidian, Zoom, Notion and Figma links from a form' },
    { slug: 'markdown-link-generator', name: 'Markdown Link Generator', tagline: 'One link as Markdown, Slack, HTML and more' },
    { slug: 'url-scheme-registry', name: 'URL Scheme List', tagline: 'Deep link formats for common apps' },
    { slug: 'readme-badge', name: 'README Badge Maker', tagline: 'Open in VS Code, Obsidian or Slack badges for a README' },
]

const Arrow = () => (
    <svg className="shrink-0 w-6 h-6 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

export function ToolList({ tools }) {
    return (
        <ul>
            {tools.map((t, i) => (
                <li key={t.slug} data-rise style={{ '--i': i }}>
                    <a href={`/tools/${t.slug}`} className="group flex items-center justify-between gap-6 py-4 -mx-4 px-4 hover:bg-deep transition-colors">
                        <span>
                            <span className="block text-lead font-semibold underline-offset-[0.2em] decoration-2 group-hover:underline">{t.name}</span>
                            <span className="block mt-1 text-soft">{t.tagline}</span>
                        </span>
                        <Arrow />
                    </a>
                </li>
            ))}
        </ul>
    )
}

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

            <section aria-labelledby="other-tools-title" className="ground-main py-20 sm:py-32">
                <div className="frame grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8 items-start">
                    <h2 id="other-tools-title" className="display text-head lg:col-span-5">Other tools</h2>
                    <div className="lg:col-span-7">
                        <ToolList tools={others} />
                    </div>
                </div>
            </section>
        </PageShell>
    )
}

export { ALL_TOOLS }
