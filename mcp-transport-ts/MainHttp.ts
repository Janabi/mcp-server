import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { server } from './Server';

const app = express();

app.use(express.json());

app.post('/mcp', async (req, res) => {
    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
    });
    res.on('close', () => {
        transport.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
});

app.listen(4000, () => {
    console.error("Hello name MCP Server running on http");
}).on('error', (error) => {
    console.error("Fatal error in main():", error);
    //@ts-ignore
    process.exit(1);
});