'use client'

import { useState, useMemo } from 'react'
import { makeLink } from 'utils/make-link'
import { trackLinkMade } from 'components/site-analytics'
import Lcd from 'components/hifi/lcd'
import TransportKeys from 'components/hifi/transport-keys'
import Readout from 'components/tools/readout'

// The deep link builder as a unit: the app on latching keys, its fields on one
// screen, the deep link and its https version on screens beside them. The https
// link is the main output, on the orange key.

const APPS = [
    {
        id: 'slack',
        name: 'Slack',
        scheme: 'slack://',
        fields: [
            { id: 'team', label: 'Team ID', placeholder: 'T0001', required: true, hint: 'Starts with T. Open Slack in a browser and it’s in the address: app.slack.com/client/T…/' },
            { id: 'channel', label: 'Channel ID', placeholder: 'C0001', required: true, hint: 'Starts with C. Open the channel details in Slack; the ID is at the bottom of the About tab.' },
        ],
        build: (v) => `slack://channel?team=${encodeURIComponent(v.team.trim())}&id=${encodeURIComponent(v.channel.trim())}`,
    },
    {
        id: 'obsidian',
        name: 'Obsidian',
        scheme: 'obsidian://',
        fields: [
            { id: 'vault', label: 'Vault name', placeholder: 'Notes', required: true, hint: 'As it appears in the vault switcher.' },
            { id: 'file', label: 'Note path', placeholder: 'Projects/Roadmap', required: true, hint: 'Path inside the vault, without .md.' },
            { id: 'heading', label: 'Heading', placeholder: 'Q3', required: false, hint: 'Opens the note at this heading.' },
        ],
        build: (v) => {
            // Obsidian expects the heading inside the file value (Note#Heading, encoded as %23)
            const file = v.heading ? `${v.file}#${v.heading}` : v.file
            return `obsidian://open?vault=${encodeURIComponent(v.vault)}&file=${encodeURIComponent(file)}`
        },
    },
    {
        id: 'zoom',
        name: 'Zoom',
        scheme: 'zoommtg://',
        fields: [
            { id: 'meeting', label: 'Meeting ID', placeholder: '123456789', required: true, hint: 'The number from the invite. Spaces are removed.' },
            { id: 'pwd', label: 'Passcode', placeholder: 'abc123', required: false, hint: 'Saves people typing it.' },
        ],
        build: (v) => {
            const base = `zoommtg://zoom.us/join?action=join&confno=${encodeURIComponent(v.meeting.replace(/\s+/g, ''))}`
            return v.pwd ? `${base}&pwd=${encodeURIComponent(v.pwd.trim())}` : base
        },
    },
    {
        id: 'notion',
        name: 'Notion',
        scheme: 'notion://',
        fields: [
            { id: 'page', label: 'Notion page URL or ID', placeholder: 'https://www.notion.so/My-Page-0123…', required: true, hint: 'Paste the page URL from your browser or from Copy link.' },
        ],
        build: (v) => {
            const idMatch = v.page.match(/[a-f0-9]{8}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{12}/i)
            if (idMatch) return `notion://www.notion.so/${idMatch[0].replaceAll('-', '')}`
            return `notion://${v.page.trim().replace(/^https?:\/\//, '')}`
        },
    },
    {
        id: 'figma',
        name: 'Figma',
        scheme: 'figma://',
        fields: [
            { id: 'fileKey', label: 'File key', placeholder: 'AbC123xYz', required: true, hint: 'The part after /design/ (or /file/) in the Figma URL.' },
            { id: 'node', label: 'Node ID', placeholder: '1-23', required: false, hint: 'Copy it from ?node-id= in the URL to open a specific frame.' },
        ],
        build: (v) => {
            const base = `figma://file/${encodeURIComponent(v.fileKey.trim())}`
            return v.node ? `${base}?node-id=${encodeURIComponent(v.node.trim())}` : base
        },
    },
    {
        id: 'other',
        name: 'Other',
        scheme: '*://',
        fields: [
            { id: 'scheme', label: 'Scheme', placeholder: 'myapp', required: true, hint: 'Just the name, no colon or slashes.' },
            { id: 'path', label: 'Path and query', placeholder: 'open?id=123', required: true, hint: 'Everything after scheme://' },
        ],
        build: (v) => `${v.scheme.trim().replace(/[:/]+$/, '')}://${v.path.trim().replace(/^\/+/, '')}`,
    },
]


const APP_KEYS = APPS.map(a => ({ value: a.id, label: a.name, legend: a.scheme }))

export default function BuilderClient() {
    const [activeId, setActiveId] = useState(APPS[0].id)
    const [values, setValues] = useState({})

    const active = APPS.find(a => a.id === activeId)
    const valid = active.fields.every(f => !f.required || (values[f.id] || '').trim().length > 0)

    const rawUrl = useMemo(() => {
        if (!valid) return ''
        try {
            return active.build(values)
        } catch {
            return ''
        }
    }, [active, values, valid])

    const shortlinkUrl = useMemo(() => {
        if (!rawUrl) return ''
        try {
            return makeLink(rawUrl)
        } catch {
            // Refused by the link policy (no valid scheme, or javascript: and friends)
            return ''
        }
    }, [rawUrl])

    const handleField = (id, val) => setValues(v => ({ ...v, [id]: val }))
    const handleApp = (id) => {
        setActiveId(id)
        setValues({})
    }

    return (
        <div className="grid gap-8">
            <TransportKeys label="App" keys={APP_KEYS} value={activeId} onPress={handleApp} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6 items-start">
                <Lcd className="grid gap-5">
                    {active.fields.map(f => (
                        <div key={f.id}>
                            <label htmlFor={`builder-${active.id}-${f.id}`} className="lab mt-0">
                                {f.label}
                                {!f.required && <span className="text-lcd-dim"> (optional)</span>}
                            </label>
                            <input
                                id={`builder-${active.id}-${f.id}`}
                                type="text"
                                autoCapitalize="off"
                                autoComplete="off"
                                autoCorrect="off"
                                spellCheck="false"
                                value={values[f.id] || ''}
                                onChange={e => handleField(f.id, e.target.value)}
                                placeholder={f.placeholder}
                                aria-describedby={f.hint ? `builder-${active.id}-${f.id}-hint` : undefined}
                                className="inp block w-full font-mono text-[16px] text-lcd-ink"
                            />
                            {f.hint && (
                                <p id={`builder-${active.id}-${f.id}-hint`} className="mt-1.5 text-[13.5px] leading-[1.45] text-lcd-soft">{f.hint}</p>
                            )}
                        </div>
                    ))}
                </Lcd>

                <div className="grid gap-5">
                    <Readout
                        id="builder-raw"
                        label={active.id === 'other' ? 'Deep link' : `${active.name} deep link`}
                        value={rawUrl}
                        empty="Fill in the fields on the left."
                    />
                    <Readout
                        id="builder-https"
                        label="Same link as https"
                        value={shortlinkUrl}
                        empty="Appears once the deep link is ready."
                        hint="For Notion, email, GitHub and anywhere else that drops app links."
                        main
                        onCopy={() => trackLinkMade(rawUrl, shortlinkUrl)}
                    />
                </div>
            </div>
        </div>
    )
}
