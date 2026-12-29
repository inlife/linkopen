import { Fragment } from 'react'
import Inline from 'components/inline'
import Snippet from 'components/tools/snippet'
import * as fragments from 'components/home-fragments'
import Unit from 'components/hifi/unit'
import PrintLabel from 'components/hifi/print-label'
import PushButton from 'components/hifi/push-button'
import CopyKey from 'components/hifi/copy-key'
import cx from 'components/hifi/cx'

// Server components that draw an integration from utils/data/integrations.js:
// its module on the hub, the facts beside the page title, and each section's
// text and pictures.

// A module for the rack: where it runs printed on the faceplate, the name, the
// sentence, and a push button to its page. `anchor` gives it the integration's
// old /integrations#<id> (the hub only).
function IntegrationModule({ integration, seed, anchor, style }) {
    const { slug, name, platforms, summary, anchors } = integration
    const href = `/integrations/${slug}`
    return (
        <Unit
            as="li"
            seed={seed}
            id={anchor ? anchors?.[0] : undefined}
            className="module bare scroll-mt-4"
            data-rise
            style={style}
        >
            <PrintLabel>{platforms}</PrintLabel>
            <h3 className="subheading"><a href={href}>{name}</a></h3>
            <p>{summary}</p>
            <PushButton href={href}>How to use it<span className="sr-only">: {name}</span></PushButton>
        </Unit>
    )
}

// Modules two to a row from small screens up (four with `wide`, from large
// screens). A lone last module takes two columns. `anchors`: see IntegrationModule.
export function IntegrationModules({ integrations, anchors = false, wide = false, className }) {
    return (
        <ul className={cx('grid grid-cols-1 sm:grid-cols-2 gap-[clamp(24px,2.6vw,40px)] sm:[&>li:last-child:nth-child(odd)]:col-span-2', wide && 'lg:grid-cols-4', className)}>
            {integrations.map((integration, i) => (
                <IntegrationModule
                    key={integration.slug}
                    integration={integration}
                    seed={i + 3}
                    anchor={anchors}
                    style={{ '--i': i % (wide ? 4 : 2) }}
                />
            ))}
        </ul>
    )
}

// Beside the title, like the plate on the back of a unit: where it runs, what it
// sends, its source; and where to get it, as an orange key per store.
export function IntegrationFacts({ integration }) {
    const { platforms, sends, install, source } = integration
    return (
        <div>
            <dl className="grid gap-5">
                <div>
                    <dt className="print">Works on</dt>
                    <dd className="mt-1 font-medium">{platforms}</dd>
                </div>
                <div>
                    <dt className="print">Sends</dt>
                    <dd className="mt-1 text-graphite-2">{sends}</dd>
                </div>
                {source && (
                    <div>
                        <dt className="print">Source</dt>
                        <dd className="mt-1">
                            <a
                                href={source}
                                className="font-mono text-[15px] underline decoration-black/25 decoration-[1.5px] underline-offset-[.25em] transition-colors hover:text-orange-ink hover:decoration-orange-ink"
                            >
                                {/* On a narrow plate it breaks after a slash, not inside a name */}
                                {source.replace(/^https?:\/\//, '').split('/').map((part, i) => (
                                    <Fragment key={i}>{i > 0 && <>/<wbr /></>}<span className="whitespace-nowrap">{part}</span></Fragment>
                                ))}
                            </a>
                        </dd>
                    </div>
                )}
            </dl>
            {install && [install].flat().map(({ label, url }) => (
                <CopyKey
                    key={url}
                    href={url}
                    ready
                    glyph="arrow"
                    label={label}
                    spec={new URL(url).host}
                    className="mt-7 w-full max-w-[280px] h-[140px] [&_small]:text-[13px]"
                />
            ))}
        </div>
    )
}

// Numbered steps, each number on a small screen of its own. role="list" keeps
// the list for VoiceOver, which drops it when the markers are hidden.
export function Steps({ items }) {
    return (
        <ol role="list" className="list-none pl-0 grid gap-5">
            {items.map((item, i) => (
                <li key={i} className="mt-0 grid grid-cols-[auto_1fr] gap-x-4 items-start">
                    <span className="-mt-0.5 grid place-items-center min-w-8 h-8 px-1.5 rounded-md bg-lcd text-lcd-ink font-mono text-[14px] leading-none shadow-[inset_0_2px_6px_rgba(0,0,0,.9),0_0_0_3px_#2b2c2f,0_1px_0_3px_rgba(255,255,255,.7)]">
                        {i + 1}
                    </span>
                    <span>{item}</span>
                </li>
            ))}
        </ol>
    )
}

export function SectionBody({ blocks }) {
    return blocks.map((block, i) => {
        if (typeof block === 'string') return <p key={i}><Inline text={block} /></p>
        if (block.steps) return <Steps key={i} items={block.steps.map((s, j) => <Inline key={j} text={s} />)} />
        if (block.list) return <ul key={i}>{block.list.map((s, j) => <li key={j}><Inline text={s} /></li>)}</ul>
        if (block.table) return <Table key={i} {...block.table} />
        return null
    })
}

// On phones a row stacks instead of scrolling sideways: the name and its values on
// one line, the notes under them. The rows keep their roles, which some browsers
// drop from a table row laid out as a grid.
function Table({ head, rows }) {
    const last = head.length - 1
    return (
        <div className="relative overflow-x-auto">
            <table className="data-table">
                <thead className="max-sm:sr-only">
                    <tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i} role="row" className="max-sm:grid max-sm:grid-cols-[auto_1fr]">
                            {row.map((cell, j) => j === 0
                                ? <th key={j} scope="row" role="rowheader"><Inline text={cell} /></th>
                                : (
                                    <td
                                        key={j}
                                        role="cell"
                                        className={j === last ? 'min-w-[14rem] max-sm:min-w-0 max-sm:col-span-full max-sm:border-t-0 max-sm:pt-0' : 'whitespace-nowrap'}
                                    >
                                        <Inline text={cell} />
                                    </td>
                                ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

// What sits beside a section's text. A drawn piece of an app goes in a unit, as
// on the home page; snippets carry their own screens.
export function SectionAside({ items }) {
    return items.map((item, i) => {
        if (item.response !== undefined) return <Snippet key={i} response value={item.response} />
        if (item.code !== undefined) return <Snippet key={i} label={item.label} value={item.code} />
        if (item.image) {
            return <img key={i} src={item.image} alt={item.alt} width={item.width} height={item.height} className="block w-full h-auto rounded-md" />
        }
        if (item.fragment) {
            const Piece = fragments[item.fragment]
            return Piece ? <Unit key={i} seed={i + 2} className="px-[22px] pt-[26px] pb-[30px] sm:px-[30px]"><Piece /></Unit> : null
        }
        return null
    })
}
