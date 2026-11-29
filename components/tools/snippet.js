import CopyButton from 'components/tools/copy-button'

// Server component: a block of code or a response, on black, with its name and a copy button.
// `response` marks output: it sits on the deep green tone and has no copy button.

export default function Snippet({ label, value, response = false }) {
    return (
        <div data-ui className={response ? 'bg-deep text-ink' : 'bg-night text-ink'}>
            <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-1 min-h-12">
                <span className="text-small font-semibold">{response ? 'Response' : label}</span>
                {!response && <CopyButton value={value} />}
            </div>
            <pre className="overflow-x-auto px-4 pb-4 pt-2 text-small leading-relaxed whitespace-pre-wrap break-all"><code>{value}</code></pre>
        </div>
    )
}
