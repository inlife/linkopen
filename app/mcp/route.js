import { createMcpHandler, localhostAllowedOrigins, originValidationResponse } from '@modelcontextprotocol/server'
import { createServer } from 'utils/mcp-server'

// https://linkopen.app/mcp: the MCP server for AI assistants, over Streamable
// HTTP. No sign-in and no sessions; every request gets a fresh server. Requests
// hold people's links, so neither they nor the SDK's errors are ever logged.
// Documented on /integrations/mcp.

const handler = createMcpHandler(createServer)

// Pages on any https site may use it, like /api/link, and so may browser
// extensions: it reads no cookies and has nothing to protect. The MCP
// specification wants the Origin checked all the same, against DNS rebinding:
// a plain http page posing as the address of a copy that runs locally.
const WELCOME_ORIGIN = /^(https|[a-z-]+-extension):\/\//

async function handle(request) {
    const refused = WELCOME_ORIGIN.test(request.headers.get('origin'))
        ? null
        : originValidationResponse(request, localhostAllowedOrigins())
    const response = refused ?? await handler.fetch(request)
    response.headers.set('Access-Control-Allow-Origin', '*')
    return response
}

// GET and DELETE belong to older protocol versions with sessions; they get a 405
export { handle as GET, handle as POST, handle as DELETE }

export function OPTIONS() {
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': '*',
            'Access-Control-Max-Age': '86400',
        },
    })
}
