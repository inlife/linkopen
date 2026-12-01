'use client'

import { useEffect, useRef } from 'react'
import Unit from 'components/hifi/unit'

// A tuning dial in a unit: a dark band of stages, each as wide as its `grow`
// (never narrower than its name), and an orange needle that travels them as the reader scrolls through the
// section, with a tuning knob turning beside it. It follows the scroll even with
// Reduce Motion: the owner chose to keep it, as the dot matrix and the LEDs.
// stages: [{ grow, time, text }]
export default function Tuner({ stages, label, seed = 2, ...props }) {
    const band = useRef(null)

    useEffect(() => {
        const el = band.current
        const items = [...el.querySelectorAll('li')]
        const section = el.closest('section') || el
        const knob = el.parentElement.querySelector('.tune .knob i')
        const needle = el.querySelector('.needle')
        let frame = 0

        const tune = () => {
            frame = 0
            const r = section.getBoundingClientRect()
            const p = Math.min(1, Math.max(0, (window.innerHeight * 0.62 - r.top) / (r.height * 0.78)))
            el.style.setProperty('--p', p.toFixed(4))
            knob.style.setProperty('--a', `${-135 + p * 270}deg`)
            // The stage under the needle is lit. Across the unit the needle stands up and
            // moves right; on its side (narrow screens) it lies down and moves down.
            const across = needle.offsetHeight > needle.offsetWidth
            const at = across ? needle.offsetLeft : needle.offsetTop
            const on = items.findIndex(li => at < (across ? li.offsetLeft + li.offsetWidth : li.offsetTop + li.offsetHeight))
            items.forEach((li, n) => li.classList.toggle('on', n === (on < 0 ? items.length - 1 : on)))
        }
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(tune) }

        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', tune)
        tune()
        return () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', tune)
            cancelAnimationFrame(frame)
        }
    }, [])

    return (
        <Unit className="tuner" seed={seed} {...props}>
            <div className="band" ref={band}>
                <ol aria-label={label}>
                    {stages.map(s => (
                        <li key={s.time} style={{ '--g': s.grow }}>
                            <div className="seg">{s.time}</div>
                            <p>{s.text}</p>
                        </li>
                    ))}
                </ol>
                <i className="needle" aria-hidden="true" />
            </div>
            <div className="tune" aria-hidden="true">
                <div className="ticks"><div className="knob"><i /></div></div>
                <span className="print">Tuning</span>
            </div>
        </Unit>
    )
}
