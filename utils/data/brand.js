// The brand kit on /brand: listing text for stores and directories, and the
// image files app/brand/[file]/route.js draws at deploy time. Integrations take
// their icon, tiles and listing text from here.

export const NAME = 'LinkOpen'

// Stores' one-line description. Keep it at 80 characters or fewer (tested).
export const SHORT = 'Make obsidian://, slack:// and other app links clickable anywhere'

// Stores' full description, as plain paragraphs.
export const LONG = [
    'LinkOpen turns app links such as obsidian://, slack://, vscode:// and zoommtg:// into https links that stay clickable in Notion, Slack, GitHub, Gmail and anywhere else that only allows web links.',
    'Paste an app link and copy the https link. When someone clicks it, a page on linkopen.app passes the original link to the app. Auto links open the app right away; manual links show an Open link button first. Links to websites always ask first.',
    'There’s no account and no database. The app link is compressed into the https link itself, so nothing is stored and links don’t expire. LinkOpen is free and open source.',
]

export const ICON_SIZES = [16, 32, 48, 128, 256, 512]

// The Chrome Web Store wants its 128 px icon as 96 px artwork with 16 px of
// transparent space on every side
export const STORE_ICON = { file: 'icon-store-128.png', size: 128, art: 96 }

// Chrome Web Store and Edge Add-ons ask for these two promo tiles
export const TILES = [
    { file: 'tile-440x280.png', width: 440, height: 280, use: 'Small promo tile, Chrome Web Store and Edge Add-ons' },
    { file: 'tile-1400x560.png', width: 1400, height: 560, use: 'Marquee tile, Chrome Web Store and Edge Add-ons' },
]

// A green border with a transparent window; the screenshot goes in the window.
// For directories, launch pages and READMEs; the Chrome Web Store wants its
// screenshots full bleed, without a frame. The window is 16:10, so 16:10
// screenshots fit exactly.
export const FRAME = {
    width: 1280,
    height: 800,
    window: { left: 80, top: 36, width: 1120, height: 700 },
    files: [
        { file: 'frame-1280x800.png', scale: 1 },
        { file: 'frame-2560x1600.png', scale: 2 },
    ],
}

export const COLORS = [
    { name: 'Bottle green', hex: '#133621', use: 'The ground of most pages, and the icon' },
    { name: 'Gold', hex: '#f4d96c', use: 'Only on actions: the main button' },
    { name: 'Night', hex: '#0a0f0c', use: 'Footers, code and text on paper' },
    { name: 'Paper', hex: '#f2f3ef', use: 'Pages meant for reading' },
]

// Every file app/brand/[file]/route.js draws
export const BRAND_FILES = [
    ...ICON_SIZES.map(size => `icon-${size}.png`),
    STORE_ICON.file,
    ...TILES.map(t => t.file),
    ...FRAME.files.map(f => f.file),
]
