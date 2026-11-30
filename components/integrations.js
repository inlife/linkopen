import Inline from 'components/inline'
import Snippet from 'components/tools/snippet'
import * as fragments from 'components/home-fragments'

// Server components that draw an integration from utils/data/integrations.js:
// the card on the hub, the facts beside the page title, and each section's
// text and pictures.

const Arrow = ({ className = '' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
)

// A solid block, so it reads as something to click. On paper it fills green on
// hover; on green it fills white, like the secondary button.
const CARD_GROUND = {
    paper: 'bg-paper-2 text-night hover:bg-ground hover:text-ink',
    main: 'bg-deep text-ink hover:bg-ink hover:text-ground',
}

export function IntegrationCard({ integration, ground = 'paper', anchor = false }) {
    const { slug, name, platforms, summary, anchors } = integration
    return (
        <a
            href={`/integrations/${slug}`}
            id={anchor ? anchors?.[0] : undefined}
            className={`group flex flex-col gap-3 h-full p-5 sm:p-6 transition-colors duration-150 scroll-mt-4 ${CARD_GROUND[ground]}`}
        >
            <div className="flex items-center justify-between gap-4">
                <h3 className="text-lead font-semibold underline-offset-[0.2em] decoration-2 group-hover:underline">{name}</h3>
                <Arrow className="shrink-0 w-6 h-6 transition-transform duration-200 group-hover:translate-x-1" />
            </div>
            <p className="text-small font-semibold">{platforms}</p>
            <p className="max-w-[44ch]">{summary}</p>
        </a>
    )
}

// Cards two to a row from small screens up (four with `wide`, from large screens).
// A lone last card takes two columns. `anchors` gives each card its
// integration's old /integrations#<id> (the hub only).
export function CardGrid({ integrations, ground, anchors = false, wide = false }) {
    return (
        <ul className={`grid grid-cols-1 sm:grid-cols-2 ${wide ? 'lg:grid-cols-4' : ''} gap-3 sm:[&>li:last-child:nth-child(odd)]:col-span-2`}>
            {integrations.map((integration, i) => (
                <li key={integration.slug} data-rise style={{ '--i': i % 4 }}>
                    <IntegrationCard integration={integration} ground={ground} anchor={anchors} />
                </li>
            ))}
        </ul>
    )
}

// Beside the title: where it runs, what it sends, where to get it.
export function IntegrationFacts({ integration }) {
    const { platforms, sends, install, source } = integration
    return (
        <div>
            <dl className="grid gap-5">
                <div>
                    <dt className="text-soft text-small">Works on</dt>
                    <dd className="font-semibold">{platforms}</dd>
                </div>
                <div>
                    <dt className="text-soft text-small">Sends</dt>
                    <dd>{sends}</dd>
                </div>
                {source && (
                    <div>
                        <dt className="text-soft text-small">Source</dt>
                        <dd><a href={source} className="link font-semibold break-all">{source.replace(/^https?:\/\//, '')}</a></dd>
                    </div>
                )}
            </dl>
            {install && (
                <a href={install.url} className="btn btn-primary mt-8 w-full sm:w-auto">
                    {install.label}
                    <Arrow className="nudge" />
                </a>
            )}
        </div>
    )
}

export function SectionBody({ blocks }) {
    return blocks.map((block, i) => {
        if (typeof block === 'string') return <p key={i}><Inline text={block} /></p>
        if (block.steps) return <ol key={i}>{block.steps.map((s, j) => <li key={j}><Inline text={s} /></li>)}</ol>
        if (block.list) return <ul key={i}>{block.list.map((s, j) => <li key={j}><Inline text={s} /></li>)}</ul>
        if (block.table) return <Table key={i} {...block.table} />
        return null
    })
}

function Table({ head, rows }) {
    const last = head.length - 1
    return (
        <div className="relative overflow-x-auto">
            <table className="data-table">
                <thead>
                    <tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i}>
                            {row.map((cell, j) => j === 0
                                ? <th key={j} scope="row"><Inline text={cell} /></th>
                                : <td key={j} className={j === last ? 'min-w-[14rem]' : 'whitespace-nowrap'}><Inline text={cell} /></td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export function SectionAside({ items }) {
    return items.map((item, i) => {
        if (item.response !== undefined) return <Snippet key={i} response value={item.response} />
        if (item.code !== undefined) return <Snippet key={i} label={item.label} value={item.code} />
        if (item.image) {
            return <img key={i} data-ui src={item.image} alt={item.alt} width={item.width} height={item.height} className="block w-full h-auto" />
        }
        if (item.fragment) {
            const Fragment = fragments[item.fragment]
            return Fragment ? <Fragment key={i} /> : null
        }
        return null
    })
}
