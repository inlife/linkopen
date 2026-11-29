'use client'

import { useEffect } from 'react'

// Lets [data-rise] blocks rise into place once, as they scroll into view.
// The hidden starting state only applies after this runs (html[data-reveal]),
// so without JavaScript, or with reduced motion, everything is simply there.
// It marks elements with data-in, an attribute React doesn't manage.
//
// A scroll check rather than IntersectionObserver alone: a fast jump (the End
// key, a link to #section) can skip past an element between observer frames,
// and anything above the bottom of the screen must never stay hidden.
export default function Reveal() {
    useEffect(() => {
        const root = document.documentElement
        let pending = [...document.querySelectorAll('[data-rise], .shutter')]
        let frame = 0

        const check = () => {
            frame = 0
            const limit = window.innerHeight * 0.94
            pending = pending.filter(el => {
                if (el.getBoundingClientRect().top < limit) {
                    el.setAttribute('data-in', '')
                    return false
                }
                return true
            })
            if (!pending.length) stop()
        }
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(check) }
        const stop = () => {
            window.removeEventListener('scroll', onScroll)
            window.removeEventListener('resize', onScroll)
            cancelAnimationFrame(frame)
        }

        check()
        root.setAttribute('data-reveal', '')
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll, { passive: true })
        return stop
    }, [])

    return null
}
