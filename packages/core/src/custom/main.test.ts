import { afterEach, describe, expect, it, vi } from 'vitest'

import { Custom } from './main'
import { z } from '../_shared/validate'

const response = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

describe('Custom collector', () => {
	afterEach(() => vi.unstubAllGlobals())

	it('fetches, parses and validates custom URLs', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => response({ version: '1.0.0' })),
		)
		const custom = new Custom(
			{
				status: {
					url: 'https://example.test/status',
					schema: zod => zod.object({ version: zod.string() }).passthrough(),
					on: content => {
						if (typeof content === 'object' && content !== null) {
							return { ...(content as object), transformed: true }
						}
						return content
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await custom.get()
		expect(result).toEqual({ status: { version: '1.0.0', transformed: true } })
	})

	it('caches responses when cacheTtl is enabled', async () => {
		const fetchMock = vi.fn(async () => response({ ok: true }))
		vi.stubGlobal('fetch', fetchMock)
		const custom = new Custom({ data: { url: 'https://example.test/data' } }, { cacheTtl: 60_000 })
		await custom.get()
		await custom.get()
		expect(fetchMock).toHaveBeenCalledTimes(1)
	})

	it('handles HTTP errors according to skipError', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => response({ error: 'not found' }, 404)),
		)
		const skipped = new Custom({ data: { url: 'https://example.test/missing' } }, { skipError: true })
		await expect(skipped.get()).resolves.toBeUndefined()

		const throwing = new Custom({ data: { url: 'https://example.test/missing' } })
		await expect(throwing.get()).rejects.toThrow('GET_CUSTOM')
	})

	it('uses schema-less values directly', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => response({ any: true })),
		)
		const custom = new Custom({ plain: { url: 'https://example.test/plain' } })
		await expect(custom.get()).resolves.toEqual({ plain: { any: true } })
		const schema = custom.schema.res.safeParse({ plain: { any: true } })
		expect(schema.success).toBe(true)
	})

	it('uses a custom get callback and reports missing url errors', async () => {
		const custom = new Custom(
			{
				computed: {
					get: async ({ config }) => ({ cached: config.cacheTtl, ok: true }),
					schema: zod => zod.object({ cached: zod.number().optional(), ok: zod.boolean() }),
				},
			},
			{ cacheTtl: 500, skipError: true, skipWarn: true },
		)
		await expect(custom.get()).resolves.toEqual({ computed: { cached: 500, ok: true } })

		const missing = new Custom({ broken: {} }, { skipError: false, skipWarn: true })
		await expect(missing.get()).rejects.toMatchObject({
			message: 'GET_CUSTOM',
			data: {
				e: expect.objectContaining({
					message: expect.stringContaining('requires a url or a get callback'),
				}),
			},
		})
	})

	it('exposes zod from the shared validator', () => {
		expect(typeof z.object).toBe('function')
	})
})
