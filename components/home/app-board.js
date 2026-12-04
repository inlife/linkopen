'use client'

import { useEffect, useState } from 'react'
import { schemeLabel } from 'utils/link-input'
import { useTypedApp } from 'components/home/typed-app'
import DotMatrix from 'components/hifi/dot-matrix'
import Keycap from 'components/hifi/keycap'

// The apps board: a dot-matrix display over a keyboard with one keycap per app. Every few
// seconds the display names another app and that app's key goes down with it, so the two read
// as one instrument. Once an app link is typed in the converter, the display names that app
// and its key (or "Any other app") stays down until the field is cleared. The display is
// decoration: the section's h2 says it in words.

const CYCLE = 3000
const headline = label => ({ 2: ['MAKE ' + label, 'LINKS CLICKABLE'], 4: ['MAKE', label, 'LINKS', 'CLICKABLE'] })

// apps: [{ app, key, scheme, opens }]; `key` is the scheme, '*' for "Any other app"
export default function AppBoard({ apps }) {
    const named = apps.filter(a => a.key !== '*')
    const typed = useTypedApp()
    const [ticks, setTicks] = useState(0)

    // Cycles while nothing is typed
    useEffect(() => {
        if (typed) return
        const t = setInterval(() => setTicks(n => n + 1), CYCLE)
        return () => clearInterval(t)
    }, [typed])

    const shown = named[ticks % named.length]
    const label = typed ? typed.label : schemeLabel(shown.key, shown.scheme)
    const down = !typed ? shown.key : apps.some(a => a.key === typed.scheme) ? typed.scheme : '*'

    return (
        <div className="console" data-rise>
            <div className="bezel">
                <div className="glass">
                    <DotMatrix lines={headline(label)} startInView />
                </div>
            </div>
            <ul className="board">
                {apps.map(a => (
                    <li key={a.app}>
                        <Keycap
                            href="/tools/url-scheme-registry"
                            orange={a.key === '*'}
                            name={a.app}
                            note={a.opens}
                            legend={a.scheme}
                            led={a.key !== '*'}
                            live={a.key === down}
                        />
                    </li>
                ))}
            </ul>
        </div>
    )
}
