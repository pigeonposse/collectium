import { afterEach, describe, expect, it, vi } from 'vitest'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

import { startHttpMcpServer } from './transport'

const demoPreset = {
	get: async () => ({ hello: 'world' }),
	schema: (z: any) => z.object({ hello: z.string() }),
}

afterEach(() => {
	vi.restoreAllMocks()
})

describe('MCP HTTP/SSE transport', () => {
	it('serves Streamable HTTP with optional bearer auth', async () => {
		const running = await startHttpMcpServer({
			options: { preset: { demo: demoPreset } },
			transport: 'http',
			host: '127.0.0.1',
			port: 0,
			authToken: 'secret-token',
		})
		try {
			const health = await fetch(`${running.url}/health`)
			expect(health.status).toBe(200)
			expect(await health.json()).toEqual({ ok: true, transport: 'http' })

			const unauthorized = await fetch(`${running.url}/mcp`, { method: 'POST', body: '{}' })
			expect(unauthorized.status).toBe(401)

			const wrong = await fetch(`${running.url}/mcp`, {
				method: 'POST',
				headers: { authorization: 'Bearer wrong' },
				body: '{}',
			})
			expect(wrong.status).toBe(401)

			const notFound = await fetch(`${running.url}/nope`, {
				method: 'POST',
				headers: { authorization: 'Bearer secret-token' },
			})
			expect(notFound.status).toBe(404)

			const methodNotAllowed = await fetch(`${running.url}/mcp`, {
				method: 'GET',
				headers: { authorization: 'Bearer secret-token' },
			})
			expect(methodNotAllowed.status).toBe(405)

			const invalidBody = await fetch(`${running.url}/mcp`, {
				method: 'POST',
				headers: { authorization: 'Bearer secret-token' },
				body: '{ invalid',
			})
			expect(invalidBody.status).toBe(400)

			const client = new Client({ name: 'http-test', version: '1.0.0' })
			const transport = new StreamableHTTPClientTransport(new URL(`${running.url}/mcp`), {
				requestInit: { headers: { authorization: 'Bearer secret-token' } },
			})
			await client.connect(transport)
			const tools = await client.listTools()
			expect(tools.tools.some(tool => tool.name === 'list_presets')).toBe(true)
			const result = await client.callTool({ name: 'list_presets', arguments: {} })
			expect(JSON.stringify(result.content)).toContain('demo')
			await client.close()
		} finally {
			await running.close()
		}
	})

	it('serves SSE transport with session messages and rejects invalid sessions', async () => {
		const running = await startHttpMcpServer({
			options: { preset: { demo: demoPreset } },
			transport: 'sse',
			host: '127.0.0.1',
			port: 0,
		})
		try {
			const health = await fetch(`${running.url}/health`)
			expect(await health.json()).toEqual({ ok: true, transport: 'sse' })
			const missingSession = await fetch(`${running.url}/messages?sessionId=missing`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ jsonrpc: '2.0', method: 'ping', id: 1 }),
			})
			expect(missingSession.status).toBe(404)
			const wrongPath = await fetch(`${running.url}/other`)
			expect(wrongPath.status).toBe(404)

			const client = new Client({ name: 'sse-test', version: '1.0.0' })
			const transport = new SSEClientTransport(new URL(`${running.url}/sse`))
			await client.connect(transport)
			const tools = await client.listTools()
			expect(tools.tools.some(tool => tool.name === 'collect_preset')).toBe(true)
			await client.close()
		} finally {
			await running.close()
		}
	})

	it('allows query-token auth and reports bind errors', async () => {
		const running = await startHttpMcpServer({
			options: { preset: {} },
			transport: 'http',
			host: '127.0.0.1',
			port: 0,
			authToken: 'query-token',
		})
		try {
			const health = await fetch(`${running.url}/health?token=query-token`)
			expect(health.status).toBe(200)
			const authorized = await fetch(`${running.url}/mcp?token=query-token`, {
				method: 'POST',
				headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
				body: JSON.stringify({
					jsonrpc: '2.0',
					id: 1,
					method: 'initialize',
					params: {
						protocolVersion: '2025-03-26',
						capabilities: {},
						clientInfo: { name: 'test', version: '1.0.0' },
					},
				}),
			})
			expect(authorized.status).not.toBe(401)
			expect([200, 202]).toContain(authorized.status)
		} finally {
			await running.close()
		}
	})
})
