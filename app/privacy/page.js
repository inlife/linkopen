import PageShell from 'components/page-shell'
import TextSections, { Facts } from 'components/text-sections'

export const metadata = {
    title: 'Privacy',
    description: 'What LinkOpen stores (no links, no accounts), what its analytics count, what the API sees, and what its integrations send.',
    alternates: { canonical: '/privacy' },
    openGraph: {
        title: 'Privacy | LinkOpen',
        description: 'LinkOpen stores no links and has no accounts. What the analytics, the API and the integrations see.',
        url: 'https://linkopen.app/privacy',
    },
}

// Say only what's true, and check it against the code when either changes:
// utils/analytics.js, utils/link-pattern.js, components/site-analytics.js and
// next.config.js (analytics),
// app/api/link/route.js (the API), app/mcp/route.js and utils/mcp-server.js
// (the MCP server), app/api/slack (the Slack app),
// app/contact/page.js (the form), and integrations/browser/src in
// github.com/inlife/linkopen-integrations (the browser extension).
const UPDATED = '30 December 2026'

const SECTIONS = [
    {
        id: 'links',
        title: 'Links',
        body: (
            <>
                <p>LinkOpen doesn’t store links. There is no database and there are no accounts. The app link is compressed into the https link itself, and the page that link opens on linkopen.app reads it from the address and hands it to the app.</p>
                <p>The <a href="/">converter</a> and the <a href="/tools">tools</a> make links in your browser; what you type into them isn’t sent anywhere. When you copy a link, the analytics count its pattern, without anything in it: see below.</p>
                <p>A link is compressed, not encrypted. Anyone who has a LinkOpen link can read the app link inside it, so share it only where you’d share the app link itself.</p>
            </>
        ),
    },
    {
        id: 'analytics',
        title: 'Analytics',
        body: (
            <>
                <p>The site counts visits with Google Analytics and Vercel Analytics. Google Analytics sets cookies to tell visits apart; Vercel Analytics uses none.</p>
                <p>Neither gets a link. Pages that open a shared link, whose addresses start with <code>/s/</code>, <code>/0/</code> or <code>/1/</code>, don’t load Google Analytics, and Vercel Analytics records them with the link replaced by the kind of app it opens, for example <code>/s/obsidian</code>. The same goes for the converter’s address when a link is filled into it (<code>/?url=…</code>): Google Analytics doesn’t load, and Vercel Analytics records the address without the link.</p>
                <p>When you copy a link from the converter or the deep link builder, both count the link’s pattern: what kind of link it is, never what’s in it. <code>obsidian://open?vault=Work&amp;file=Plans</code> is counted as <code>obsidian://open?file&amp;vault</code>. The pattern keeps:</p>
                <ul>
                    <li>the scheme, like <code>obsidian</code> or <code>slack</code>;</li>
                    <li>the host, if it’s an action that apps on the <a href="/tools/url-scheme-registry">scheme list</a> use, like <code>open</code>, or a domain, like <code>zoom.us</code>, without any account name in front of it: <code>acme.slack.com</code> is counted as <code>*.slack.com</code>;</li>
                    <li>the path, with each part replaced by <code>:id</code> or <code>:text</code>;</li>
                    <li>the names of the query parameters, without their values;</li>
                    <li>whether the link opens the app right away or asks first, and whether it’s shortened.</li>
                </ul>
                <p>Vault and file names, IDs, tokens, user names and every other value stay out. The counts show which apps people link to and how to keep their links short.</p>
                <p>Sites you go on to from linkopen.app see only <code>https://linkopen.app/</code> as the page you came from, never the full address. An address with a link in it doesn’t pass it on to the next page on this site either.</p>
                <p>Google’s use of the data is covered by <a href="https://policies.google.com/privacy">Google’s privacy policy</a>, and Google offers a <a href="https://tools.google.com/dlpage/gaoptout">browser add-on</a> to opt out of Google Analytics everywhere.</p>
            </>
        ),
    },
    {
        id: 'api',
        title: 'The API and the MCP server',
        body: (
            <>
                <p>Integrations and scripts send an app link to <a href="/integrations/api">the API</a> to get its LinkOpen link back. The API works the link out on each request and returns it; LinkOpen’s code doesn’t save or log the app link.</p>
                <p>So repeated requests are fast, a successful answer may be kept for up to a day in Vercel’s cache and in the cache of whatever made the request.</p>
                <p>An AI assistant connected to <a href="/integrations/mcp">the MCP server</a> at <code>linkopen.app/mcp</code> sends it the app links to convert and the LinkOpen links to read, plus details some assistants add by themselves, such as the assistant’s name, your language and your rough location. The server uses only the links, and nothing it gets is stored, logged or cached.</p>
            </>
        ),
    },
    {
        id: 'integrations',
        title: 'Integrations',
        body: (
            <>
                <p>LinkOpen’s plugins, extensions, shortcuts and scripts collect no analytics and send nothing anywhere, except the app link to the API when they use it. The Slack app is the exception, described below.</p>
                <p>Some, like the <a href="/integrations/obsidian">Obsidian plugin</a>, make links on your device and send nothing at all. Each one on the <a href="/integrations">integrations page</a> has a page that says what it sends.</p>
                <p>The browser extension uses the link or text you right-click, and what you type into its popup, only to make a LinkOpen link in your browser and put it on your clipboard. It stores nothing and sends nothing. Its use of information received from Google APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.</p>
            </>
        ),
    },
    {
        id: 'slack',
        title: 'Slack app',
        body: (
            <>
                <p>When you use <code>/linkopen</code> or <strong>Make links clickable</strong>, Slack sends LinkOpen the text after the command, or the whole message you picked with who wrote it, along with the IDs and names of you, the channel and the workspace. LinkOpen finds the app links in the text, sends the clickable links back to Slack, and forgets the rest. Links posted for everyone show your name as the one who shared them.</p>
                <p>LinkOpen’s code stores none of it and never logs message text or links. It can’t read your channels. Slack issues an access token when the app is added; LinkOpen discards it. While you add the app, a cookie named <code>slack_state</code> checks that the same browser comes back from Slack. It lasts ten minutes at most.</p>
                <p>There is nothing stored to export or delete. For questions, write to <a href="mailto:hello@linkopen.app">hello@linkopen.app</a>. To stop using the app, remove it in your workspace’s app settings in Slack.</p>
            </>
        ),
    },
    {
        id: 'contact',
        title: 'Contact form',
        body: <p>The <a href="/contact">contact form</a> sends your name, email address, subject and message through <a href="https://web3forms.com/privacy">Web3Forms</a>, which emails them to the maintainer. They’re used only to reply to you.</p>,
    },
    {
        id: 'hosting',
        title: 'Hosting',
        body: <p>The site runs on Vercel. Like any web host, Vercel handles each request, with its address and your IP address, to serve the page; see <a href="https://vercel.com/legal/privacy-policy">Vercel’s privacy policy</a>. The fonts come from linkopen.app itself, not from Google.</p>,
    },
    {
        id: 'changes',
        title: 'Changes and questions',
        body: <p>When this page changes, the date at the top changes with it. The code is open source at <a href="https://github.com/inlife/linkopen">github.com/inlife/linkopen</a>, so you can check all of this yourself. Questions go to <a href="mailto:hello@linkopen.app">hello@linkopen.app</a> or through the <a href="/contact">contact page</a>.</p>,
    },
]

export default function PrivacyPage() {
    return (
        <PageShell
            current="/privacy"
            crumbs={[{ href: '/', label: 'Home' }, { label: 'Privacy' }]}
            title="Privacy"
            intro="LinkOpen keeps no links and has no accounts. Here is what the site counts, what the API sees and what the integrations send."
            aside={<Facts items={[
                ['Links stored', 'None'],
                ['Accounts', 'None'],
                ['Analytics', 'Google Analytics and Vercel Analytics. They count link patterns, never links'],
                ['Last updated', UPDATED],
            ]} />}
        >
            <TextSections label="Privacy" sections={SECTIONS} />
        </PageShell>
    )
}
