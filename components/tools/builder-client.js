'use client'

import { useState, useMemo } from 'react'
import { makeLink } from 'utils/make-link'
import CopyButton from 'components/tools/copy-button'
import { trackLinkMade } from 'components/site-analytics'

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
        <div data-ui className="bg-deep p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-8">
            <div className="lg:col-span-6 min-w-0">
                <div className="field-label" id="builder-app-label">App</div>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="builder-app-label">
                    {APPS.map(a => (
                        <button
                            key={a.id}
                            type="button"
                            onClick={() => handleApp(a.id)}
                            aria-pressed={activeId === a.id}
                            className="choice py-2.5 px-4 font-semibold"
                        >
                            {a.name}
                        </button>
                    ))}
                </div>

                <div className="mt-8 grid gap-6">
                    {active.fields.map(f => (
                        <div key={f.id}>
                            <label htmlFor={`builder-${active.id}-${f.id}`} className="field-label">
                                {f.label}
                                {!f.required && <span className="font-normal text-soft"> (optional)</span>}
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
                                className="field"
                            />
                            {f.hint && (
                                <p id={`builder-${active.id}-${f.id}-hint`} className="field-hint">{f.hint}</p>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="lg:col-span-6 min-w-0 grid gap-8 content-start">
                <div>
                    <div className="flex items-end justify-between gap-4 mb-3">
                        <span className="field-label mb-0" id="builder-raw-label">
                            {active.id === 'other' ? 'Deep link' : `${active.name} deep link`}
                        </span>
                        <CopyButton value={rawUrl} disabled={!rawUrl} describedBy="builder-raw-label" />
                    </div>
                    <code className="output min-h-16" data-empty={!rawUrl}>
                        {rawUrl || 'Fill in the fields on the left.'}
                    </code>
                </div>
                <div>
                    <div className="flex items-end justify-between gap-4 mb-3">
                        <span className="field-label mb-0" id="builder-https-label">Same link as https</span>
                        <CopyButton value={shortlinkUrl} disabled={!shortlinkUrl} describedBy="builder-https-label" onCopy={() => trackLinkMade(rawUrl, shortlinkUrl)} />
                    </div>
                    <code className="output min-h-16" data-empty={!shortlinkUrl}>
                        {shortlinkUrl || 'Appears once the deep link is ready.'}
                    </code>
                    <p className="field-hint">For Notion, email, GitHub and anywhere else that drops app links.</p>
                </div>
            </div>
        </div>
    )
}
