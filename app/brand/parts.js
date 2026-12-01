'use client'

import { useState } from 'react'
import Unit from 'components/hifi/unit'
import Keycap from 'components/hifi/keycap'
import CopyKey from 'components/hifi/copy-key'
import Knob from 'components/hifi/knob'
import Led from 'components/hifi/led'

const RED = '#ff5a3c'

// The brand kit's parts board: the real controls, each doing its real job, with
// its name printed under it. The knob turns; the keys go where they go on the site.
export default function Parts() {
    const [ask, setAsk] = useState(false)

    return (
        <Unit seed={3} className="p-[34px_30px_30px] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
            <figure className="grid gap-4 content-end">
                <Keycap href="/tools/url-scheme-registry" name="Slack" note="Channels, DMs and files" legend="slack://" led className="min-h-[150px]" />
                <figcaption className="print">Keycap</figcaption>
            </figure>
            <figure className="grid gap-4 content-end justify-items-start">
                <CopyKey href="/#converter" ready glyph="arrow" label="Make a link" spec="LinkOpen" className="w-[170px] h-[150px]" />
                <figcaption className="print">Copy key</figcaption>
            </figure>
            <figure className="grid gap-4 content-end justify-items-start">
                <Knob checked={ask} onChange={setAsk} label="Ask first, with an Open button" labels={['Open', 'Ask']}>
                    <p aria-live="polite">{ask ? 'Asks first, with an Open button.' : 'Opens the app right away.'}</p>
                </Knob>
                <figcaption className="print">Knob</figcaption>
            </figure>
            <figure className="grid gap-4 content-end">
                <ul className="grid gap-4 text-[15px] text-graphite-2">
                    <li className="flex items-center gap-3"><Led />Off</li>
                    <li className="flex items-center gap-3"><Led on />On, ready, here</li>
                    <li className="flex items-center gap-3"><Led on color={RED} />Error, power</li>
                </ul>
                <figcaption className="print">LEDs</figcaption>
            </figure>
        </Unit>
    )
}
