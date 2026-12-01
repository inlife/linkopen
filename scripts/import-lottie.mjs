// Copies loops made in lottie-studio into public/lottie/, in the site's colours,
// with a poster SVG beside each one. The poster is what shows before the player
// loads, without JavaScript, and with reduced motion. No page plays the loops since
// the hi-fi redesign (its player, components/lottie-loop.js, is in git history);
// the files are kept for later.
//
//   node scripts/import-lottie.mjs <studio>/out/lo-door/lo-door.json [more.json …]
//
// The studio's "lo-" prefix is dropped: lo-door.json becomes door.json and door.svg.
// Rendering the poster needs Chrome (set CHROME_PATH if it isn't found).

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanPosterSvg, posterFrame, recolour } from '../utils/lottie-import.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = join(ROOT, 'public/lottie')
const PLAYER = join(ROOT, 'node_modules/lottie-web/build/player/lottie_light.min.js')
const CHROME = process.env.CHROME_PATH || [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
].find(existsSync)

// Renders the poster frame with the same player the site uses and returns its <svg>.
function renderPoster(json, frame) {
    const dir = mkdtempSync(join(tmpdir(), 'lottie-poster-'))
    try {
        writeFileSync(join(dir, 'data.js'), `window.DATA = ${JSON.stringify(json)}`)
        writeFileSync(join(dir, 'poster.html'), `<!doctype html><html><body>
<div id="box" style="width:${json.w}px;height:${json.h}px"></div>
<script src="file://${PLAYER}"></script>
<script src="data.js"></script>
<script>
const anim = lottie.loadAnimation({ container: document.getElementById('box'), renderer: 'svg', loop: false, autoplay: false, animationData: window.DATA })
anim.addEventListener('DOMLoaded', () => anim.goToAndStop(${frame}, true))
</script></body></html>`)
        const dom = execFileSync(CHROME, [
            '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
            '--allow-file-access-from-files', `--user-data-dir=${join(dir, 'profile')}`,
            '--virtual-time-budget=3000', '--dump-dom', 'file://' + join(dir, 'poster.html'),
        ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
        const svg = dom.match(/<svg\b[\s\S]*<\/svg>/)
        if (!svg) throw new Error('Chrome rendered no <svg>')
        return cleanPosterSvg(svg[0])
    } finally {
        rmSync(dir, { recursive: true, force: true })
    }
}

const files = process.argv.slice(2)
if (!files.length) {
    console.error('Usage: node scripts/import-lottie.mjs <studio>/out/<name>/<name>.json […]')
    process.exit(1)
}
if (!CHROME) {
    console.error('Chrome not found: set CHROME_PATH to render the posters.')
    process.exit(1)
}
mkdirSync(OUT, { recursive: true })

for (const file of files) {
    const name = basename(file, '.json').replace(/^lo-/, '')
    const json = JSON.parse(readFileSync(file, 'utf8'))
    const unknown = recolour(json)
    if (unknown.length) throw new Error(`${file}: no site colour for ${unknown.join(', ')}`)
    const frame = posterFrame(json)
    const data = JSON.stringify(json)
    const poster = renderPoster(json, frame)
    writeFileSync(join(OUT, `${name}.json`), data)
    writeFileSync(join(OUT, `${name}.svg`), poster)
    console.log(`${name}: ${(data.length / 1024).toFixed(1)} KB json, ${(poster.length / 1024).toFixed(1)} KB poster (frame ${frame})`)
}
