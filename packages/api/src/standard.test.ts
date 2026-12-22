import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Collectium, z } from '@collectium/core'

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

const makeCollectium = (config = { skipError: true, skipWarn: true }) =>
	new Collectium(
		{
			preset: {
				demo: {
					get: async () => ({ ok: true, value: 1 }),
					schema: zod => zod.object({ ok: zod.boolean(), value: zod.number() }),
				},
			},
			custom: { status: { url: 'https://example.test/status' } },
		},
		config,
	)

describe('standard API adapter', () => {
	it('serves /all, /preset/:id and /custom and exposes an OpenAPI document', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => json({ ok: true })),
		)
		const collectium = makeCollectium()
		const app = createApp({ collectium })

		const all = await app.fetch(new Request('http://localhost/all'))
		expect(all.status).toBe(200)
		const allBody = await all.json()
		expect(allBody.preset.demo).toEqual({ ok: true, value: 1 })
		expect(allBody.custom).toEqual({ status: { ok: true } })
		expect(typeof allBody.timeout).toBe('number')

		const preset = await app.fetch(new Request('http://localhost/preset/demo'))
		expect(preset.status).toBe(200)
		expect(await preset.json()).toEqual({ ok: true, value: 1 })

		const custom = await app.fetch(new Request('http://localhost/custom'))
		expect(custom.status).toBe(200)
		expect(await custom.json()).toEqual({ status: { ok: true } })

		const doc = app.getOpenApiObject()
		expect(doc.paths).toHaveProperty('/all')
		expect(doc.paths).toHaveProperty('/preset/demo')
		expect(doc.paths).toHaveProperty('/custom')
		expect(z).toBeDefined()
	})

	it('returns a structured 500 error when a route fails', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => json({ error: 'failed' }, 500)),
		)
		const collectium = new Collectium(
			{
				preset: {
					broken: {
						get: async () => {
							throw new Error('preset failed')
						},
					},
				},
				custom: { status: { url: 'https://example.test/status' } },
			},
			{ skipError: false, skipWarn: true, retries: 0 },
		)
		const app = createApp({ collectium })
		const all = await app.fetch(new Request('http://localhost/all'))
		expect(all.status).toBe(500)

		const preset = await app.fetch(new Request('http://localhost/preset/broken'))
		expect(preset.status).toBe(500)

		const body = await preset.json()
		expect(body.status).toBe(500)
		expect(body.message).toBe('Internal Server error')
	})
})
