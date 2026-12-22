import { afterEach, describe, expect, it, vi } from 'vitest'

import setNpmPreset, { addDays, encodePackageName, npmDataSchema } from './main'

import { z } from '@collectium/core'

const json = (data: unknown) =>
	new Response(JSON.stringify(data), { status: 200, headers: { 'content-type': 'application/json' } })

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('NPM preset helpers', () => {
	it('encodes scoped and unscoped package names for registry URLs', () => {
		expect(encodePackageName('collectium')).toBe('collectium')
		expect(encodePackageName('@collectium/core')).toBe('@collectium%2Fcore')
		expect(encodePackageName('@scope/pkg-name')).toBe('@scope%2Fpkg-name')
	})

	it('adds days to ISO dates in UTC', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
	})

	it('builds a reusable preset definition with schema and options', () => {
		const data = {
			users: ['angelespejo'],
			scopes: ['collectium'],
			packages: ['collectium'],
			period: 'last-week' as const,
		}
		const preset = setNpmPreset(data)
		expect(preset.options).toEqual(data)
		expect(preset.schema?.(z)).toBeDefined()
		expect(preset.get).toBeTypeOf('function')
	})

	it('collects through the preset get callback and reuses its cache', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
			if (url.includes('/downloads/point/')) return json({ downloads: 7, start: '2026-12-15', end: '2026-12-21' })
			return json({
				name: 'pkg',
				'dist-tags': { latest: '1.0.0' },
				time: { '1.0.0': '2026-01-01T00:00:00.000Z' },
				versions: { '1.0.0': {} },
			})
		})
		vi.stubGlobal('fetch', fetchMock)
		const preset = setNpmPreset({ packages: ['pkg'], period: 'last-week' })
		const config = { cacheTtl: 1000, retries: 0, skipError: true, skipWarn: true }
		const result = await preset.get({ config })
		expect(result).toMatchObject({
			packages: { pkg: { downloads: { periodDownloads: 7 } } },
			aggregates: { totalDownloads: 7 },
			errors: [],
		})
		await preset.get({ config })
		expect(fetchMock).toHaveBeenCalledTimes(2)
	})

	it('exposes a Zod schema that validates empty data', () => {
		const schema = npmDataSchema(z)
		const parsed = schema.parse({
			packages: {},
			aggregates: {
				totalPackages: 0,
				totalDownloads: 0,
				ranking: [],
				users: {},
				scopes: {},
			},
			errors: [],
		})
		expect(parsed.aggregates.totalPackages).toBe(0)
		expect(() => schema.parse({ packages: {} })).toThrow()
	})
})
