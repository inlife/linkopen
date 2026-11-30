'use client'

import { useEffect, useRef } from 'react'
import { posterFrame } from 'utils/lottie-import'

// One of the site's Lottie loops (public/lottie/<name>.json, made with
// scripts/import-lottie.mjs). Its poster frame, an SVG beside the JSON, is in
// the server HTML, so the picture is there without JavaScript and before the
// player arrives. The player (lottie-web's light SVG build) loads only when a
// loop comes near the screen, and a loop plays only while it is on screen and
// the tab is visible. The loops play with reduced motion too, by the owner's
// choice: they are small and stay inside their box, while the page's load and
// scroll motion (globals.css) still honours the setting. Decorative, so hidden
// from screen readers.
export default function LottieLoop({ name, ratio = '1 / 1', className = '' }) {
    const box = useRef(null)

    useEffect(() => {
        const el = box.current
        if (!el || !('IntersectionObserver' in window)) return

        let anim = null
        let loading = false
        let near = false
        let gone = false

        const sync = () => {
            if (!anim) return
            if (near && !document.hidden) anim.play()
            else anim.pause()
        }

        const load = async () => {
            loading = true
            try {
                const [{ default: lottie }, data] = await Promise.all([
                    import('lottie-web/build/player/lottie_light'),
                    fetch(`/lottie/${name}.json`).then(r => {
                        if (!r.ok) throw new Error(`${name}.json: ${r.status}`)
                        return r.json()
                    }),
                ])
                if (gone) return
                // The same frame the import script rendered as the poster SVG
                const poster = posterFrame(data)
                anim = lottie.loadAnimation({
                    container: el.querySelector('[data-player]'),
                    renderer: 'svg',
                    loop: true,
                    autoplay: false,
                    animationData: data,
                    rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
                })
                anim.addEventListener('DOMLoaded', () => {
                    // Start on the poster frame, so swapping the picture for the player shows no jump
                    anim.goToAndStop(poster, true)
                    el.setAttribute('data-playing', '')
                    sync()
                })
            } catch {
                // The poster stays: a loop that fails to load is still a finished picture
            }
        }

        const io = new IntersectionObserver(entries => {
            // A fast jump can queue a crossing in and out at once: the last one is current
            near = entries[entries.length - 1].isIntersecting
            if (near && !loading) load()
            sync()
        }, { rootMargin: '200px 0px' })

        io.observe(el)
        document.addEventListener('visibilitychange', sync)
        return () => {
            gone = true
            io.disconnect()
            document.removeEventListener('visibilitychange', sync)
            anim?.destroy()
        }
    }, [name])

    return (
        <div ref={box} aria-hidden="true" className={`lottie-loop ${className}`} style={{ aspectRatio: ratio }}>
            {/* Lazy even on the first screen: it still loads at once there, and a loop hidden
                at this width (display: none) is never fetched */}
            <img src={`/lottie/${name}.svg`} alt="" loading="lazy" decoding="async" draggable="false" />
            <div data-player />
        </div>
    )
}
