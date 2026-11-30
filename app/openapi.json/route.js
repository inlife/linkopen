import { OPENAPI } from 'utils/openapi'

// The link API in OpenAPI 3.1 (utils/openapi.js), built once at deploy time.
export const dynamic = 'force-static'

export function GET() {
    return Response.json(OPENAPI, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
