import { describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import setPackagistPreset, { packagistDataSchema } from './main'
import { PackagistCollector } from './packagist'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL) => Response) =>
	vi.fn(async (input: RequestInfo | URL) => handler(new URL(urlOf(input))))

const metadataFixture = {
	packages: {
		'acme/demo': [
			{
				name: 'acme/demo',
				description: 'Demo package',
				type: 'library',
				license: ['MIT'],
				homepage: 'https://demo.test',
				repository: { url: 'https://github.com/acme/demo' },
				keywords: ['demo', 'php'],
				authors: [{ name: 'Acme', email: 'dev@acme.test', role: 'Developer' }],
				version: '1.2.3',
				time: '2026-12-01T00:00:00+00:00',
			},
			{ name: 'acme/demo', version: '1.2.2' },
		],
	},
}

describe('PackagistCollector', () => {
	it('collects explicit packages and search results with aggregates', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/p2/acme/demo.json') return json(metadataFixture)
			if (url.pathname === '/packages/acme/demo.json')
				return json({ package: { downloads: { total: 1000, monthly: 100, daily: 10 } } })
			if (url.pathname === '/p2/acme/other.json')
				return json({
					packages: {
						'acme/other': [
							{
								name: 'acme/other',
								description: 'Other',
								version: '2.0.0',
								time: '2026-11-01',
								abandoned: 'Use acme/demo',
							},
						],
					},
				})
			if (url.pathname === '/packages/acme/other.json')
				return json({ package: { downloads: { total: 400, monthly: 40, daily: 4 } } })
			if (url.pathname === '/search.json') return json({ results: [{ name: 'acme/other' }], next: null })
			return json({ message: 'not found' }, 404)
		})
		const collector = new PackagistCollector(
			{ packages: ['acme/demo'], search: ['acme'], maxSearchPages: 1 },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.aggregates).toMatchObject({
			totalPackages: 2,
			totalDownloads: 1400,
			totalMonthlyDownloads: 140,
			totalDailyDownloads: 14,
		})
		expect(result.aggregates.ranking.map(item => item.name)).toEqual(['acme/demo', 'acme/other'])
		expect(result.packages['acme/demo']?.metadata).toMatchObject({
			name: 'acme/demo',
			versionsCount: 2,
			license: ['MIT'],
			repository: 'https://github.com/acme/demo',
			latestVersion: '1.2.3',
		})
		expect(result.packages['acme/other']?.metadata?.abandoned).toBe('Use acme/demo')
		expect(packagistDataSchema().parse(result).aggregates.totalPackages).toBe(2)
	})

	it('records partial metadata/downloads/search failures', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/p2/acme/broken.json') return json({ message: 'missing' }, 404)
			if (url.pathname === '/packages/acme/broken.json')
				return json({ package: { downloads: { total: 5, monthly: 1, daily: 0 } } })
			if (url.pathname === '/search.json') return json({ message: 'search fail' }, 500)
			if (url.pathname === '/p2/acme/no-downloads.json')
				return json({ packages: { 'acme/no-downloads': [{ name: 'acme/no-downloads', version: '1.0.0' }] } })
			if (url.pathname === '/packages/acme/no-downloads.json') return json({ message: 'downloads fail' }, 500)
			return json({ message: 'not found' }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new PackagistCollector(
			{ packages: ['acme/broken', 'acme/no-downloads'], search: ['x'] },
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'metadata', target: 'acme/broken' }),
				expect.objectContaining({ source: 'downloads', target: 'acme/no-downloads' }),
				expect.objectContaining({ source: 'search', target: 'x' }),
			]),
		)
		expect(result.packages['acme/broken']?.downloads?.total).toBe(5)
		expect(warn).toHaveBeenCalled()

		const failing = new PackagistCollector(
			{ packages: ['invalid'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('Expected "vendor/package"')
	})

	it('reuses cache and exposes the preset definition', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/p2/acme/demo.json') return json(metadataFixture)
			if (url.pathname === '/packages/acme/demo.json')
				return json({ package: { downloads: { total: 10, monthly: 2, daily: 1 } } })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchImpl)
		const preset = setPackagistPreset({ packages: ['acme/demo'] })
		expect(preset.options).toMatchObject({ packages: ['acme/demo'] })
		expect(preset.schema?.(z)).toBeDefined()
		const result = await preset.get({ config: { skipError: true, skipWarn: true } })
		expect(result.aggregates.totalPackages).toBe(1)
		vi.unstubAllGlobals()
	})
})
