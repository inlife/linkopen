import { createMcpHandler, localhostAllowedOrigins, originValidationResponse } from '@modelcontextprotocol/server'
import { createServer } from 'utils/mcp-server'

// https://linkopen.app/mcp: the MCP server for AI assistants, over Streamable
// HTTP. No sign-in and no sessions; every request gets a fresh server. Requests
// hold people's links, so neither they nor the SDK's errors are ever logged.
// Documented on /integrations/mcp.

const handler = createMcpHandler(createServer)

// Every answer takes milliseconds. Nobody gets to hold a connection open.
export const maxDuration = 10

// Anyone may use it, like /api/link: pages, browser extensions and desktop
// apps. It reads no cookies and has nothing to protect. The MCP specification
// wants the Origin checked all the same, against DNS rebinding: a plain http
// page posing as the address of a copy that runs locally. Tauri's apps on
// Windows have a plain http origin of their own.
function refuseOrigin(request) {
    if (!/^http:/i.test(request.headers.get('origin'))) return null
    return originValidationResponse(request, [...localhostAllowedOrigins(), 'tauri.localhost'])
}

// Only the 2025-03-26 protocol had batches, many messages in one request. It
// wants servers to take them; this one doesn't, on purpose. The SDK does, and
// one that cancels its own call never gets an answer.
async function refuseBatch(request) {
    if (request.method !== 'POST' || !(await request.clone().text()).trimStart().startsWith('[')) return null
    return Response.json(
        { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Send one message per request' } },
        { status: 400 },
    )
}

async function handle(request) {
    const response = refuseOrigin(request) ?? await refuseBatch(request) ?? await handler.fetch(request)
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
