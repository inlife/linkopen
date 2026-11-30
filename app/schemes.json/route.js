import { URL_SCHEMES } from 'utils/data/url-schemes'

// The URL scheme list (utils/data/url-schemes.js) for integrations that browse
// app link formats. Described in /openapi.json; built once at deploy time.
export const dynamic = 'force-static'

export function GET() {
    return Response.json({ schemes: URL_SCHEMES }, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
