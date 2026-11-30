// The OpenAPI 3.1 description of the link API, served at /openapi.json for GPT
// actions, automation platforms and API catalogs. It describes
// app/api/link/route.js; utils/openapi.test.js runs every example below
// through that route, so a change to either that drifts fails the tests.

const OBSIDIAN = 'obsidian://open?vault=Notes&file=Projects%2FRoadmap'
const SLACK = 'slack://channel?team=T0001&id=C0001'

// Requests and the exact answers the route gives them
export const EXAMPLES = {
    auto: {
        summary: 'An app link, as plain text',
        query: { url: OBSIDIAN },
        status: 200,
        body: 'https://linkopen.app/s/1kAHDkPYC4KYM6PAHAFATmAVlAxhGBSATAGIBKYAhgCYC2pADkA',
    },
    manualJson: {
        summary: 'A manual link, as JSON',
        query: { url: SLACK, mode: 'manual', format: 'json' },
        status: 200,
        body: {
            link: 'https://linkopen.app/0/slack%3A%2F%2Fchannel%3Fteam%3DT0001%26id%3DC0001',
            url: SLACK,
            mode: 'manual',
        },
    },
    website: {
        summary: 'A website link always comes back as manual',
        query: { url: 'https://example.com/login', format: 'json' },
        status: 200,
        body: {
            link: 'https://linkopen.app/0/https%3A%2F%2Fexample.com%2Flogin',
            url: 'https://example.com/login',
            mode: 'manual',
        },
    },
    noScheme: {
        summary: 'Text without a scheme, as JSON',
        query: { url: 'Roadmap', format: 'json' },
        status: 400,
        body: { error: 'url must start with a scheme, like obsidian:' },
    },
    blocked: {
        summary: 'A refused scheme, as plain text',
        query: { url: 'javascript:alert(1)' },
        status: 400,
        body: 'javascript: links are not allowed',
    },
}

const examplesFor = (status, json) => Object.fromEntries(
    Object.entries(EXAMPLES)
        .filter(([, e]) => e.status === status && (typeof e.body === 'object') === json)
        .map(([name, e]) => [name, { summary: e.summary, value: e.body }])
)

const CORS_HEADER = {
    description: 'Always `*`: any web page may call the API.',
    schema: { type: 'string', const: '*' },
}

export const OPENAPI = {
    openapi: '3.1.0',
    info: {
        title: 'LinkOpen API',
        version: '1.0.0',
        summary: 'Turn app links such as obsidian://, slack:// and vscode:// into https links that stay clickable.',
        description: 'LinkOpen turns an app link into an https link that Notion, Slack, GitHub, Gmail and other apps keep clickable. Opening it shows a page on linkopen.app that hands the original link to the app. The API makes the same link as the converter on linkopen.app. It is free, needs no key, and stores nothing: the app link is compressed into the https link itself.',
        termsOfService: 'https://linkopen.app/terms',
        contact: { name: 'LinkOpen', url: 'https://linkopen.app/contact' },
        license: { name: 'MIT', identifier: 'MIT' },
    },
    externalDocs: {
        description: 'The API page, with examples in curl and JavaScript',
        url: 'https://linkopen.app/integrations/api',
    },
    servers: [{ url: 'https://linkopen.app' }],
    paths: {
        '/api/link': {
            get: {
                operationId: 'makeLink',
                summary: 'Make a LinkOpen link from an app link',
                description: 'Returns the https link for an app link, as plain text or, with format=json, as JSON. Auto links open the app when clicked; manual links show an Open link button first. Website links are always manual.',
                parameters: [
                    {
                        name: 'url',
                        in: 'query',
                        required: true,
                        description: 'The app link, such as obsidian://open?vault=Notes&file=Inbox. It must start with a scheme; javascript:, data: and vbscript: links are refused. At most 2048 characters after spaces at either end are trimmed.',
                        schema: { type: 'string', minLength: 1, maxLength: 2048 },
                        example: OBSIDIAN,
                    },
                    {
                        name: 'mode',
                        in: 'query',
                        required: false,
                        description: 'auto opens the app as soon as the link is clicked; manual shows a page with an Open link button first. Links to websites (http, https) always come back as manual.',
                        schema: { type: 'string', enum: ['auto', 'manual'], default: 'auto' },
                    },
                    {
                        name: 'format',
                        in: 'query',
                        required: false,
                        description: 'text returns just the link. json returns the link, the trimmed app link and the mode the link actually got, and errors as {"error": "…"}.',
                        schema: { type: 'string', enum: ['text', 'json'], default: 'text' },
                    },
                ],
                responses: {
                    200: {
                        description: 'The LinkOpen link. Plain text by default; JSON with format=json.',
                        headers: {
                            'Access-Control-Allow-Origin': CORS_HEADER,
                            'Cache-Control': {
                                description: 'Successful answers may be cached for a day.',
                                schema: { type: 'string' },
                            },
                        },
                        content: {
                            'text/plain': {
                                schema: { type: 'string', format: 'uri' },
                                examples: examplesFor(200, false),
                            },
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Link' },
                                examples: examplesFor(200, true),
                            },
                        },
                    },
                    400: {
                        description: 'No link could be made. The message is plain text, or {"error": "…"} with format=json. An invalid format value always gets plain text.',
                        headers: { 'Access-Control-Allow-Origin': CORS_HEADER },
                        content: {
                            'text/plain': {
                                schema: { $ref: '#/components/schemas/ErrorMessage' },
                                examples: examplesFor(400, false),
                            },
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Error' },
                                examples: examplesFor(400, true),
                            },
                        },
                    },
                },
            },
        },
        '/schemes.json': {
            get: {
                operationId: 'listAppLinkFormats',
                summary: 'List the link formats of common apps',
                description: 'The deep link formats of Slack, Obsidian, Zoom, VS Code and other apps, each with an example link and, where there is one, the app’s own documentation. The same list as the URL scheme list on linkopen.app.',
                responses: {
                    200: {
                        description: 'The list of app link formats.',
                        headers: { 'Access-Control-Allow-Origin': CORS_HEADER },
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/SchemeList' },
                            },
                        },
                    },
                },
            },
        },
    },
    components: {
        schemas: {
            Link: {
                type: 'object',
                required: ['link', 'url', 'mode'],
                properties: {
                    link: { type: 'string', format: 'uri', description: 'The LinkOpen link.' },
                    url: { type: 'string', description: 'The app link it opens, with spaces at either end trimmed.' },
                    mode: { type: 'string', enum: ['auto', 'manual'], description: 'The mode the link got: manual for website links, whatever was asked.' },
                },
            },
            Error: {
                type: 'object',
                required: ['error'],
                properties: { error: { $ref: '#/components/schemas/ErrorMessage' } },
            },
            ErrorMessage: {
                type: 'string',
                description: 'What was wrong with the request.',
                examples: [
                    'url is missing',
                    'url is longer than 2048 characters',
                    'url must start with a scheme, like obsidian:',
                    'javascript: links are not allowed',
                    'mode must be auto or manual',
                    'format must be text or json',
                ],
            },
            SchemeList: {
                type: 'object',
                required: ['schemes'],
                properties: {
                    schemes: { type: 'array', items: { $ref: '#/components/schemas/Scheme' } },
                },
            },
            Scheme: {
                type: 'object',
                required: ['app', 'scheme', 'example'],
                properties: {
                    app: { type: 'string', description: 'The app’s name.', examples: ['Obsidian'] },
                    scheme: { type: 'string', description: 'The prefix, exactly as the app expects it.', examples: ['obsidian://'] },
                    example: { type: 'string', description: 'A working example link; IDs in it are placeholders.', examples: ['obsidian://open?vault=Notes&file=Inbox'] },
                    note: { type: 'string', description: 'Anything that trips people up.' },
                    docs: { type: 'string', format: 'uri', description: 'The app’s own documentation of its links.' },
                },
            },
        },
    },
}
