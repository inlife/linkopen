import Lcd from 'components/hifi/lcd'
import CopyButton, { MainCopyKey } from 'components/tools/copy-button'
import cx from 'components/hifi/cx'

// One output of a tool: an LCD with its name printed on it and the value in
// amber (or, while there is none, a dim line saying what will appear), its copy
// key beside it, and a hint under it. On a phone the screen takes the full width
// and the key sits under it, beside the hint. `main` gives it the unit's orange
// key. Other props (data-*) go on the value.
export default function Readout({ id, label, value, empty, hint, main = false, onCopy, className, ...props }) {
    const labelId = `${id}-label`
    const keyPlace = 'col-start-2 sm:row-span-2 sm:mt-[11px]'
    return (
        <div className={cx('grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1', className)}>
            <Lcd className="max-sm:col-span-2">
                <span className="print" id={labelId}>{label}</span>
                <code className={cx('out mt-1.5 whitespace-pre-wrap', value && 'live break-all')} {...props}>
                    {value || empty}
                </code>
            </Lcd>
            {main
                ? <MainCopyKey value={value} describedBy={labelId} onCopy={onCopy} className={cx(keyPlace, 'w-[160px] h-[124px]')} />
                : <CopyButton value={value} describedBy={labelId} onCopy={onCopy} className={cx(keyPlace, 'sm:w-[160px]')} />}
            {hint && <p className="col-start-1 row-start-2 mt-1 px-1 text-[14px] leading-[1.45] text-graphite-2">{hint}</p>}
        </div>
    )
}
