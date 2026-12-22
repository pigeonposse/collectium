import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Collectium } from '@collectium/core'

import { createApp } from './standard'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

beforeEach(() => {
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('standard API adapter', () => {
	it('serves /all and /custom and exposes an OpenAPI document', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => json({ ok: true })),
		)
		const collectium = new Collectium(
			{ custom: { status: { url: 'https://example.test/status' } } },
			{ skipError: true, skipWarn: true },
		)
		const app = createApp({ collectium })

		const all = await app.fetch(new Request('http://localhost/all'))
		expect(all.status).toBe(200)
		const allBody = await all.json()
		expect(allBody.custom).toEqual({ status: { ok: true } })
		expect(typeof allBody.timeout).toBe('number')

		const custom = await app.fetch(new Request('http://localhost/custom'))
		expect(custom.status).toBe(200)
		expect(await custom.json()).toEqual({ status: { ok: true } })

		const doc = app.getOpenApiObject()
		expect(doc.paths).toHaveProperty('/all')
		expect(doc.paths).toHaveProperty('/custom')
	})

	it('returns a structured 500 error when a route fails', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => json({ error: 'failed' }, 500)),
		)
		const collectium = new Collectium({
			custom: { status: { url: 'https://example.test/status' } },
			config: { skipError: false, skipWarn: true },
		})
		const app = createApp({ collectium })
		const res = await app.fetch(new Request('http://localhost/all'))
		expect(res.status).toBe(500)
		const body = await res.json()
		expect(body.status).toBe(500)
		expect(body.message).toBe('Internal Server error')
	})
})
