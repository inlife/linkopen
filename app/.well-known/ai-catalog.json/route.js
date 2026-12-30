import { LINK_ORIGIN } from 'utils/make-link'
import { SERVER_INFO } from 'utils/mcp-server'

// The AI catalog (https://ai-catalog.io) of this domain: directories such as
// PulseMCP find the MCP server at /mcp through it. Built once at deploy time.
export const dynamic = 'force-static'

const CATALOG = {
    specVersion: '1.0',
    host: { displayName: 'LinkOpen' },
    entries: [{
        identifier: 'urn:air:linkopen.app:mcp:linkopen',
        type: 'application/mcp-server-card+json',
        // https://github.com/modelcontextprotocol/ext-server-card
        data: {
            $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
            ...SERVER_INFO,
            // The server's name in the MCP Registry
            name: 'io.github.inlife/linkopen',
            description: 'Make obsidian://, slack:// and other app links clickable anywhere, and read LinkOpen links back',
            repository: { url: 'https://github.com/inlife/linkopen', source: 'github' },
            remotes: [{ type: 'streamable-http', url: `${LINK_ORIGIN}/mcp` }],
        },
    }],
}

export function GET() {
    return Response.json(CATALOG, {
        headers: { 'Content-Type': 'application/ai-catalog+json', 'Access-Control-Allow-Origin': '*' },
    })
}
