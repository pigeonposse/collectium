import { timingSafeEqual } from 'node:crypto'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'

import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

import { createCollectiumMcpServer } from './server'

import type { CollectiumMcpOptions, McpTransport } from './types'

export type HttpMcpOptions = {
	options: CollectiumMcpOptions
	transport?: Extract<McpTransport, 'http' | 'sse'>
	host?: string
	port?: number
	authToken?: string
}

export type RunningHttpServer = {
	server: Server
	url: string
	port: number
	close: () => Promise<void>
}

const MAX_BODY_BYTES = 1024 * 1024

const sendJson = (res: ServerResponse, status: number, payload: unknown) => {
	if (res.headersSent) return
	res.writeHead(status, { 'content-type': 'application/json' })
	res.end(JSON.stringify(payload))
}

const tokenEquals = (expected: string, actual: string) => {
	const expectedBuffer = Buffer.from(expected)
	const actualBuffer = Buffer.from(actual)
	if (expectedBuffer.length !== actualBuffer.length) return false
	return timingSafeEqual(expectedBuffer, actualBuffer)
}

const isAuthorized = (req: IncomingMessage, url: URL, authToken?: string) => {
	if (!authToken) return true
	const header = req.headers.authorization
	if (typeof header === 'string' && header.startsWith('Bearer ')) {
		if (tokenEquals(authToken, header.slice(7))) return true
	}
	const custom = req.headers['x-mcp-token']
	if (typeof custom === 'string' && tokenEquals(authToken, custom)) return true
	const query = url.searchParams.get('token')
	return Boolean(query && tokenEquals(authToken, query))
}

const readJsonBody = async (req: IncomingMessage): Promise<unknown> => {
	let size = 0
	const chunks: Buffer[] = []
	for await (const chunk of req) {
		const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
		size += buffer.length
		if (size > MAX_BODY_BYTES) throw new Error('Request body too large')
		chunks.push(buffer)
	}
	if (chunks.length === 0) return undefined
	const text = Buffer.concat(chunks).toString('utf-8')
	if (!text.trim()) return undefined
	try {
		return JSON.parse(text)
	} catch {
		throw new Error('Invalid JSON request body')
	}
}

/**
 * Start an MCP server over Streamable HTTP or legacy HTTP+SSE.
 *
 * @param   {HttpMcpOptions}         opts - Server options and transport selection.
 * @returns {Promise<RunningHttpServer>}    Running server handle with close helper.
 */
export const startHttpMcpServer = async (opts: HttpMcpOptions): Promise<RunningHttpServer> => {
	const transportKind = opts.transport ?? 'http'
	const authToken = opts.authToken ?? process.env.COLLECTIUM_MCP_AUTH_TOKEN
	const host = opts.host ?? '127.0.0.1'
	const port = opts.port ?? 3000
	const sseTransports = new Map<string, SSEServerTransport>()

	const handler = async (req: IncomingMessage, res: ServerResponse) => {
		const url = new URL(req.url ?? '/', `http://${req.headers.host ?? `${host}:${port}`}`)
		if (url.pathname === '/health') {
			sendJson(res, 200, { ok: true, transport: transportKind })
			return
		}
		if (!isAuthorized(req, url, authToken)) {
			sendJson(res, 401, { error: 'Unauthorized' })
			return
		}

		if (transportKind === 'http') {
			if (url.pathname !== '/mcp') {
				sendJson(res, 404, { error: 'Not found' })
				return
			}
			if (req.method !== 'POST') {
				res.writeHead(405, { 'content-type': 'application/json' })
				res.end(
					JSON.stringify({
						jsonrpc: '2.0',
						error: { code: -32000, message: 'Method not allowed' },
						id: null,
					}),
				)
				return
			}
			let body: unknown
			try {
				body = await readJsonBody(req)
			} catch (error) {
				sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
				return
			}
			const server = createCollectiumMcpServer({ ...opts.options, authToken: undefined })
			const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
			try {
				await server.connect(transport)
				await transport.handleRequest(req, res, body)
			} catch (error) {
				sendJson(res, 500, {
					jsonrpc: '2.0',
					error: {
						code: -32603,
						message: error instanceof Error ? error.message : 'Internal server error',
					},
					id: null,
				})
			} finally {
				res.on('close', () => {
					void transport.close().catch(() => undefined)
					void server.close().catch(() => undefined)
				})
			}
			return
		}

		if (req.method === 'GET' && url.pathname === '/sse') {
			const transport = new SSEServerTransport('/messages', res)
			const server = createCollectiumMcpServer({ ...opts.options, authToken: undefined })
			sseTransports.set(transport.sessionId, transport)
			transport.onclose = () => {
				sseTransports.delete(transport.sessionId)
			}
			try {
				await server.connect(transport)
			} catch (error) {
				sseTransports.delete(transport.sessionId)
				sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) })
			}
			return
		}

		if (req.method === 'POST' && url.pathname === '/messages') {
			const sessionId = url.searchParams.get('sessionId') ?? ''
			const transport = sseTransports.get(sessionId)
			if (!transport) {
				sendJson(res, 404, { error: 'Session not found' })
				return
			}
			try {
				const body = await readJsonBody(req)
				await transport.handlePostMessage(req, res, body)
			} catch (error) {
				sendJson(res, 400, { error: error instanceof Error ? error.message : String(error) })
			}
			return
		}

		sendJson(res, 404, { error: 'Not found' })
	}

	const httpServer = createServer((req, res) => {
		void handler(req, res).catch(error => {
			sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) })
		})
	})

	await new Promise<void>((resolvePromise, reject) => {
		httpServer.once('error', reject)
		httpServer.listen(port, host, () => resolvePromise())
	})
	const address = httpServer.address()
	const actualPort = typeof address === 'object' && address ? address.port : port

	return {
		server: httpServer,
		url: `http://${host}:${actualPort}`,
		port: actualPort,
		close: async () => {
			for (const transport of sseTransports.values()) {
				await transport.close().catch(() => undefined)
			}
			sseTransports.clear()
			await new Promise<void>((resolvePromise, reject) => {
				httpServer.close(error => (error ? reject(error) : resolvePromise()))
			})
		},
	}
}
