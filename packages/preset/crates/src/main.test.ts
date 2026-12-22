import { describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { CratesCollector } from './crates'
import setCratesPreset, { cratesDataSchema } from './main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL, init?: RequestInit) => Response) =>
	vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => handler(new URL(urlOf(input)), init))

const crateFixture = (name: string, extra: Record<string, unknown> = {}) => ({
	crate: {
		name,
		description: `${name} crate`,
		downloads: 1000,
		recent_downloads: 100,
		max_version: '1.2.3',
		max_stable_version: '1.2.3',
		newest_version: '1.2.3',
		created_at: '2024-01-01T00:00:00Z',
		updated_at: '2026-12-01T00:00:00Z',
		homepage: `https://${name}.test`,
		repository: `https://github.com/acme/${name}`,
		documentation: `https://docs.${name}.test`,
		keywords: ['demo'],
		categories: ['command-line-utilities'],
		...extra,
	},
	versions: [{ num: '1.2.3' }, { num: '1.2.2' }],
})

describe('CratesCollector', () => {
	it('collects explicit crates and search results with aggregates', async () => {
		const fetchImpl = makeFetch((url, init) => {
			expect(new Headers(init?.headers).get('user-agent')).toContain('collectium')
			if (url.pathname === '/api/v1/crates/demo') return json(crateFixture('demo'))
			if (url.pathname === '/api/v1/crates/other')
				return json(crateFixture('other', { downloads: 500, recent_downloads: 50 }))
			if (url.pathname === '/api/v1/crates')
				return json({ crates: [{ name: 'other' }], meta: { next_page: null } })
			return json({ errors: [{ detail: 'not found' }] }, 404)
		})
		const collector = new CratesCollector(
			{ crates: ['demo'], search: ['demo'], maxSearchPages: 1 },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.aggregates).toMatchObject({
			totalPackages: 2,
			totalDownloads: 1500,
			totalRecentDownloads: 150,
		})
		expect(result.aggregates.ranking.map(item => item.name)).toEqual(['demo', 'other'])
		expect(result.packages.demo?.metadata).toMatchObject({
			name: 'demo',
			downloads: 1000,
			recentDownloads: 100,
			maxVersion: '1.2.3',
			versionsCount: 2,
			keywords: ['demo'],
			categories: ['command-line-utilities'],
		})
		expect(cratesDataSchema().parse(result).aggregates.totalDownloads).toBe(1500)
	})

	it('records partial failures and respects skipError false', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/api/v1/crates/missing') return json({ errors: [] }, 404)
			if (url.pathname === '/api/v1/crates') return json({ errors: [] }, 500)
			return json({ errors: [] }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new CratesCollector(
			{ crates: ['missing'], search: ['bad'] },
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'metadata', target: 'missing' }),
				expect.objectContaining({ source: 'search', target: 'bad' }),
			]),
		)
		expect(warn).toHaveBeenCalled()

		const failing = new CratesCollector(
			{ crates: ['missing'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('404')
	})

	it('supports cache reuse and exposes the preset definition', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-21T00:00:00Z'))
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/api/v1/crates/demo') return json(crateFixture('demo'))
			return json({ errors: [] }, 404)
		})
		const collector = new CratesCollector(
			{ crates: ['demo'] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000 } },
		)
		await collector.get()
		const calls = fetchImpl.mock.calls.length
		await collector.get()
		expect(fetchImpl).toHaveBeenCalledTimes(calls)
		collector.clearCache()
		await collector.get()
		expect(fetchImpl.mock.calls.length).toBeGreaterThan(calls)
		vi.useRealTimers()

		const preset = setCratesPreset({ crates: ['demo'] })
		expect(preset.options).toMatchObject({ crates: ['demo'] })
		expect(preset.schema?.(z)).toBeDefined()

		vi.stubGlobal(
			'fetch',
			makeFetch(url => {
				if (url.pathname === '/api/v1/crates/demo') return json(crateFixture('demo'))
				return json({ errors: [] }, 404)
			}),
		)
		const result = await preset.get({ config: { skipError: true, skipWarn: true } })
		expect(result.packages.demo?.metadata?.downloads).toBe(1000)
		vi.unstubAllGlobals()
	})
})
