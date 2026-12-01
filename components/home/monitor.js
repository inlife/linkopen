'use client'

import { useEffect, useRef, useState } from 'react'
import Unit from 'components/hifi/unit'
import SlideSwitch from 'components/hifi/slide-switch'

// A monitor unit with an A/B switch over its screen (PastedDoc): A shows the link
// pasted as it is, B through LinkOpen. It starts on A and flips to B by itself
// once it's in view, unless someone has flipped it first. Before the script
// runs, the screen shows both.
export default function Monitor({ children, ...props }) {
    const [throughLinkOpen, setThroughLinkOpen] = useState(null)
    const touched = useRef(false)
    const screen = useRef(null)

    useEffect(() => {
        setThroughLinkOpen(false)
        let timer = 0
        const seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            seen.disconnect()
            timer = setTimeout(() => { if (!touched.current) setThroughLinkOpen(true) }, 1400)
        }, { threshold: 0.6 })
        seen.observe(screen.current)
        return () => {
            seen.disconnect()
            clearTimeout(timer)
        }
    }, [])

    const flip = on => {
        touched.current = true
        setThroughLinkOpen(on)
    }

    return (
        <Unit seed={1} className="monitor" {...props}>
            <div className="strip">
                <span className="print">Monitor</span>
                <SlideSwitch checked={throughLinkOpen !== false} onChange={flip} label="Show the link through LinkOpen" left="A" right="B" />
            </div>
            <div ref={screen} data-ab={throughLinkOpen === null ? undefined : throughLinkOpen ? 'b' : 'a'}>
                {children}
            </div>
        </Unit>
    )
}
