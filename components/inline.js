import { parseInline } from 'utils/inline'

// Server component: one sentence from a data file, with its `code`, [links](/x)
// and **interface labels** as elements. Styled by the .prose around it.

export default function Inline({ text }) {
    return parseInline(text).map((part, i) => {
        if (part.type === 'code') return <code key={i}>{part.value}</code>
        if (part.type === 'link') return <a key={i} href={part.href}>{part.value}</a>
        if (part.type === 'ui') return <span key={i} className="ui">{part.value}</span>
        return part.value
    })
}
