import Lcd from 'components/hifi/lcd'
import CopyButton from 'components/tools/copy-button'

// Server component: a block of code or a response on an LCD, its name printed on
// the screen and a copy key beside it. `response` marks what a server sent back:
// it's named "Response", shown in amber, and has no copy key.

export default function Snippet({ label, value, response = false }) {
    return (
        <div className="hifi grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 max-sm:grid-cols-1 max-sm:justify-items-end">
            <Lcd className="justify-self-stretch">
                <span className="print">{response ? 'Response' : label}</span>
                <pre className={`mt-2 font-mono text-[14px] leading-[1.6] whitespace-pre-wrap break-all ${response ? 'text-amber-lit' : ''}`}><code>{value}</code></pre>
            </Lcd>
            {!response && <CopyButton value={value} className="sm:mt-[11px]" />}
        </div>
    )
}
