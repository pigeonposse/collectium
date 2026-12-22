import { afterEach, describe, expect, it, vi } from 'vitest'

import { NpmCollector } from './npm'
import {
	metadataFixture,
	pointFixture,
	rangeFixture,
	scopeFixture,
	scopedMetadataFixture,
	searchFixture,
} from './__fixtures__/npm'

const REGISTRY = 'https://registry.npmjs.org'
const DOWNLOADS = 'https://api.npmjs.org'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: string) => Response | Promise<Response>) =>
	vi.fn(async (input: RequestInfo | URL) => handler(urlOf(input)))

afterEach(() => {
	vi.useRealTimers()
	vi.restoreAllMocks()
})

describe('NpmCollector', () => {
	it('collects metadata, point downloads and series for explicit packages', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-21T12:00:00.000Z'))
		const fetchImpl = makeFetch(url => {
			if (url === `${REGISTRY}/collectium`) return json(metadataFixture)
			if (url === `${REGISTRY}/@collectium%2Fcore`) return json(scopedMetadataFixture)
			if (url === `${DOWNLOADS}/downloads/point/last-week/collectium`) return json(pointFixture(150))
			if (url === `${DOWNLOADS}/downloads/point/last-week/@collectium%2Fcore`)
				return json({ ...pointFixture(50), package: '@collectium/core' })
			if (url === `${DOWNLOADS}/downloads/range/2026-12-15:2026-12-21/collectium`)
				return json(
					rangeFixture('2026-12-15', [
						['2026-12-15', 10],
						['2026-12-16', 20],
					]),
				)
			if (url === `${DOWNLOADS}/downloads/range/2026-12-15:2026-12-21/@collectium%2Fcore`)
				return json(
					rangeFixture('2026-12-15', [
						['2026-12-15', 5],
						['2026-12-16', 7],
					]),
				)
			return json({ error: 'not found' }, 404)
		})
		const collector = new NpmCollector(
			{
				packages: ['collectium', '@collectium/core'],
				period: 'last-week',
				includeSeries: true,
				seriesRange: { start: '2026-12-15', end: '2026-12-21' },
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.aggregates.totalPackages).toBe(2)
		expect(result.aggregates.totalDownloads).toBe(200)
		expect(result.aggregates.ranking).toEqual([
			{ name: 'collectium', downloads: 150 },
			{ name: '@collectium/core', downloads: 50 },
		])
		expect(result.aggregates.series).toEqual([
			{ day: '2026-12-15', downloads: 15 },
			{ day: '2026-12-16', downloads: 27 },
		])
		expect(result.packages.collectium?.metadata).toMatchObject({
			name: 'collectium',
			version: '0.3.11',
			description: 'Collect information from GitHub and other URLs',
			license: 'GPL-3.0',
			homepage: 'https://collectium.pigeonposse.com/',
			versionsCount: 2,
			deprecated: 'Use @collectium/core instead',
			publishedAt: '2026-12-21T01:55:00.000Z',
			registryUrl: `${REGISTRY}/collectium`,
			repository: {
				type: 'git',
				url: 'git+https://github.com/pigeonposse/collectium.git',
				directory: 'packages/lib',
			},
			maintainers: [{ name: 'Angelo', email: 'angelo@pigeonposse.com', username: 'angelespejo' }],
		})
		expect(result.packages.collectium?.downloads).toMatchObject({
			period: 'last-week',
			periodDownloads: 150,
			seriesDownloads: 30,
		})
	})

	it('uses the configured default period and default series range', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-21T00:00:00.000Z'))
		const urls: string[] = []
		const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
			const url = urlOf(input)
			urls.push(url)
			if (url.startsWith(`${REGISTRY}/`)) return json(metadataFixture)
			if (url.includes('/point/')) return json(pointFixture(10))
			if (url.includes('/range/')) return json(rangeFixture('2026-11-22', [['2026-11-22', 2]]))
			return json({}, 404)
		})
		const collector = new NpmCollector({ packages: ['collectium'], includeSeries: true }, { fetchImpl })
		const result = await collector.get()
		expect(result.packages.collectium?.downloads).toMatchObject({
			period: 'last-month',
			periodDownloads: 10,
			seriesDownloads: 2,
		})
		expect(urls.some(url => url.includes('/downloads/point/last-month/collectium'))).toBe(true)
		expect(urls.some(url => url.includes('/downloads/range/2026-11-22:2026-12-21/collectium'))).toBe(true)
	})

	it('resolves users and scopes and aggregates downloads by group', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.startsWith(`${REGISTRY}/-/v1/search?`))
				return json(searchFixture(['collectium', '@collectium/core']))
			if (url === `${REGISTRY}/-/org/collectium/package`)
				return json(scopeFixture(['@collectium/core', '@collectium/api']))
			if (url === `${REGISTRY}/collectium`) return json(metadataFixture)
			if (url === `${REGISTRY}/@collectium%2Fcore`) return json(scopedMetadataFixture)
			if (url === `${REGISTRY}/@collectium%2Fapi`) return json(scopedMetadataFixture)
			if (url.includes('/downloads/point/last-month/'))
				return json({
					...pointFixture(url.endsWith('collectium') ? 100 : 40),
					package: 'x',
				})
			return json({ error: 'not found' }, 404)
		})
		const collector = new NpmCollector(
			{
				users: ['angelespejo'],
				scopes: ['@collectium'],
				packages: ['collectium'],
				period: 'last-month',
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.aggregates.users.angelespejo).toEqual({
			packages: ['collectium', '@collectium/core'],
			downloads: 140,
		})
		expect(result.aggregates.scopes.collectium).toEqual({
			packages: ['@collectium/core', '@collectium/api'],
			downloads: 80,
		})
		expect(result.aggregates.totalPackages).toBe(3)
		expect(result.aggregates.totalDownloads).toBe(180)
	})

	it('supports total downloads, chunking long ranges and cache reuse', async () => {
		const rangeCalls: string[] = []
		const fetchImpl = makeFetch(url => {
			if (url === `${REGISTRY}/collectium`) return json(metadataFixture)
			if (url.includes('/downloads/point/')) return json(pointFixture(35))
			if (url.includes('/downloads/range/')) {
				rangeCalls.push(url)
				const range = url.match(/range\/([^/]+)\//)?.[1] ?? ''
				const start = range.split(':')[0] ?? '2026-01-01'
				return json(rangeFixture(start, [[start, 5]]))
			}
			return json({}, 404)
		})
		const collector = new NpmCollector(
			{
				packages: ['collectium'],
				includeTotals: true,
				totalRange: { start: '2025-01-01', end: '2026-01-10' },
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000 } },
		)
		const first = await collector.get()
		expect(rangeCalls.length).toBeGreaterThan(1)
		expect(first.packages.collectium?.downloads).toMatchObject({
			totalDownloads: 5 * rangeCalls.length,
			totalStart: '2025-01-01',
			totalEnd: '2026-01-10',
		})
		const callsBefore = fetchImpl.mock.calls.length
		const second = await collector.get()
		expect(second.packages.collectium?.downloads?.totalDownloads).toBe(
			first.packages.collectium?.downloads?.totalDownloads,
		)
		expect(fetchImpl.mock.calls.length).toBe(callsBefore)
		collector.clearCache()
		await collector.get()
		expect(fetchImpl.mock.calls.length).toBeGreaterThan(callsBefore)
	})

	it('records partial failures without failing the whole collection', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const fetchImpl = makeFetch(url => {
			if (url === `${REGISTRY}/collectium`) return json(metadataFixture)
			if (url === `${REGISTRY}/missing`) return json({ error: 'Not found' }, 404)
			if (url === `${DOWNLOADS}/downloads/point/last-month/collectium`) return json(pointFixture(12))
			if (url === `${DOWNLOADS}/downloads/point/last-month/missing`) return json({ error: 'Not found' }, 404)
			return json({}, 404)
		})
		const collector = new NpmCollector(
			{ packages: ['collectium', 'missing'], period: 'last-month' },
			{ fetchImpl, config: { skipError: true, skipWarn: false } },
		)
		const result = await collector.get()
		expect(result.aggregates.totalDownloads).toBe(12)
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'metadata', target: 'missing' }),
				expect.objectContaining({ source: 'downloads', target: 'missing' }),
			]),
		)
		expect(warn).toHaveBeenCalled()
	})

	it('throws on errors when skipError is false and retries transient responses', async () => {
		let attempts = 0
		const fetchImpl = makeFetch(url => {
			if (url === `${REGISTRY}/collectium`) {
				attempts++
				if (attempts === 1) return json({ error: 'unavailable' }, 503)
				return json(metadataFixture)
			}
			if (url.includes('/downloads/point/')) return json(pointFixture(1))
			return json({}, 404)
		})
		const retrying = new NpmCollector(
			{ packages: ['collectium'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retryDelay: 0, retries: 1 } },
		)
		const result = await retrying.get()
		expect(result.packages.collectium?.metadata?.name).toBe('collectium')
		expect(attempts).toBe(2)

		const failingFetch = makeFetch(() => json({ error: 'not found' }, 404))
		const failing = new NpmCollector(
			{ packages: ['missing'] },
			{ fetchImpl: failingFetch, config: { skipError: false, skipWarn: true } },
		)
		await expect(failing.get()).rejects.toThrow('NPM request failed with status 404')
	})

	it('enforces concurrency limits across packages', async () => {
		let active = 0
		let maxActive = 0
		const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
			const url = urlOf(input)
			active++
			maxActive = Math.max(maxActive, active)
			await new Promise(resolve => setTimeout(resolve, 5))
			active--
			if (url.includes('/downloads/point/')) return json(pointFixture(1))
			return json({ ...metadataFixture, name: 'pkg' })
		})
		const collector = new NpmCollector(
			{ packages: ['a', 'b', 'c', 'd', 'e'], concurrency: 2, period: 'last-day' },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		await collector.get()
		expect(maxActive).toBeLessThanOrEqual(2)
	})

	it('rejects invalid periods and date ranges', async () => {
		const collector = new NpmCollector({ packages: ['a'], period: 'invalid' as never })
		await expect(collector.get()).rejects.toThrow('Invalid NPM period')
		const range = new NpmCollector(
			{ packages: ['a'], includeSeries: true, seriesRange: { start: '2026-02-30', end: '2026-03-01' } },
			{ fetchImpl: vi.fn() },
		)
		await expect(range.get()).rejects.toThrow('Invalid date')
		const reversed = new NpmCollector(
			{ packages: ['a'], includeSeries: true, seriesRange: { start: '2026-03-02', end: '2026-03-01' } },
			{ fetchImpl: vi.fn() },
		)
		await expect(reversed.get()).rejects.toThrow('Invalid date range')
	})
})
