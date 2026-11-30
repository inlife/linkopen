import PageShell from 'components/page-shell'
import TextSections, { Facts } from 'components/text-sections'

export const metadata = {
    title: 'Terms',
    description: 'The terms for using LinkOpen, its API and its integrations: free, no account, no warranty, and no hiding where a link goes.',
    alternates: { canonical: '/terms' },
    openGraph: {
        title: 'Terms | LinkOpen',
        description: 'The terms for using LinkOpen, its API and its integrations.',
        url: 'https://linkopen.app/terms',
    },
}

const UPDATED = '30 November 2026'

const SECTIONS = [
    {
        id: 'use',
        title: 'Using LinkOpen',
        body: <p>The converter, the tools, the API and the integrations are free to use, for personal and commercial work alike. None of them needs an account or a key.</p>,
    },
    {
        id: 'rules',
        title: 'What not to do',
        body: (
            <>
                <p>Don’t use LinkOpen to hide where a link goes in order to deceive people, for phishing, malware or scams, or for anything else against the law.</p>
                <p>LinkOpen guards against some of this itself: a link to a website always shows a page with the full address first, and the visitor chooses whether to continue, and <code>javascript:</code>, <code>data:</code> and <code>vbscript:</code> links are refused.</p>
            </>
        ),
    },
    {
        id: 'api',
        title: 'The API',
        body: <p>Call <a href="/integrations/api">the API</a> as documented there and in <a href="/openapi.json">/openapi.json</a>, and send it no more requests than your work needs. If it is abused it may be limited, and like the rest of the site it may change.</p>,
    },
    {
        id: 'links',
        title: 'How long links work',
        body: <p>A LinkOpen link carries its app link inside it, so it doesn’t depend on a database and doesn’t expire. It works for as long as linkopen.app runs, and there’s no promise that it always will.</p>,
    },
    {
        id: 'warranty',
        title: 'No warranty',
        body: <p>LinkOpen is provided as it is, without a warranty of any kind, and its maker isn’t liable for any loss from using it, as far as the law allows. The code is under the <a href="https://github.com/inlife/linkopen/blob/master/LICENSE">MIT licence</a>, which says the same about the code.</p>,
    },
    {
        id: 'apps',
        title: 'Other apps and their names',
        body: <p>An app link opens someone else’s app, and what happens there is up to that app. App names such as Slack, Obsidian, Raycast and Zoom belong to their owners; LinkOpen isn’t affiliated with or endorsed by them.</p>,
    },
    {
        id: 'changes',
        title: 'Changes and questions',
        body: <p>These terms may change; the date at the top shows the current version. What the site collects is on the <a href="/privacy">privacy page</a>. Questions go to <a href="mailto:hello@linkopen.app">hello@linkopen.app</a> or through the <a href="/contact">contact page</a>.</p>,
    },
]

export default function TermsPage() {
    return (
        <PageShell
            current="/terms"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Terms' }]}
            title="Terms"
            intro="LinkOpen is free and needs no account. These are the few rules that come with the site, its API and its integrations."
            aside={<Facts items={[
                ['Price', 'Free'],
                ['Account', 'None needed'],
                ['Code', 'Open source, MIT licence'],
                ['Last updated', UPDATED],
            ]} />}
        >
            <TextSections label="Terms" sections={SECTIONS} />
        </PageShell>
    )
}
