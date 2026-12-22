import { describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import setPyPiPreset, { pyPiDataSchema } from './main'
import { PyPiCollector } from './pypi'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL) => Response) =>
	vi.fn(async (input: RequestInfo | URL) => handler(new URL(urlOf(input))))

const pypiFixture = {
	info: {
		name: 'demo',
		version: '1.2.3',
		summary: 'Demo package',
		description: 'Long description',
		author: 'Acme',
		author_email: 'dev@acme.test',
		maintainer: 'Acme team',
		home_page: 'https://demo.test',
		package_url: 'https://pypi.org/project/demo/',
		project_url: 'https://pypi.org/project/demo/',
		project_urls: { Source: 'https://github.com/acme/demo', Docs: null },
		license: 'MIT',
		keywords: 'demo, test',
		requires_python: '>=3.10',
		classifiers: ['Programming Language :: Python'],
	},
	urls: [{ upload_time_iso_8601: '2026-12-01T00:00:00Z' }],
	releases: {
		'1.0.0': [{ upload_time_iso_8601: '2025-01-01T00:00:00Z' }],
		'1.2.3': [{ upload_time_iso_8601: '2026-12-01T00:00:00Z' }],
	},
}

describe('PyPiCollector', () => {
	it('collects metadata and downloads with aggregates', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/pypi/demo/json') return json(pypiFixture)
			if (url.pathname === '/pypi/other/json')
				return json({ ...pypiFixture, info: { ...pypiFixture.info, name: 'other', version: '0.1.0' } })
			if (url.pathname === '/api/packages/demo/recent')
				return json({ data: { last_day: 10, last_week: 50, last_month: 100 } })
			if (url.pathname === '/api/packages/other/recent')
				return json({ data: { last_day: 1, last_week: 5, last_month: 20 } })
			return json({ message: 'not found' }, 404)
		})
		const collector = new PyPiCollector(
			{ packages: ['demo', 'other'] },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.aggregates).toMatchObject({ totalPackages: 2, totalDownloads: 120 })
		expect(result.aggregates.ranking.map(item => item.name)).toEqual(['demo', 'other'])
		expect(result.packages.demo?.metadata).toMatchObject({
			name: 'demo',
			version: '1.2.3',
			summary: 'Demo package',
			projectUrls: { Source: 'https://github.com/acme/demo' },
			versionsCount: 2,
			publishedAt: '2026-12-01T00:00:00Z',
		})
		expect(result.packages.demo?.downloads).toEqual({ lastDay: 10, lastWeek: 50, lastMonth: 100 })
		expect(pyPiDataSchema().parse(result).aggregates.totalDownloads).toBe(120)
	})

	it('supports disabling downloads and partial failures', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/pypi/demo/json') return json(pypiFixture)
			if (url.pathname === '/pypi/missing/json') return json({ message: 'missing' }, 404)
			if (url.pathname === '/api/packages/demo/recent') return json({ message: 'stats down' }, 500)
			return json({ message: 'not found' }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new PyPiCollector(
			{ packages: ['demo', 'missing'] },
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'metadata', target: 'missing' }),
				expect.objectContaining({ source: 'downloads', target: 'demo' }),
			]),
		)
		expect(warn).toHaveBeenCalled()
		const withoutDownloads = new PyPiCollector(
			{ packages: ['demo'], includeDownloads: false },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const noDownloadsResult = await withoutDownloads.get()
		expect(noDownloadsResult.packages.demo?.downloads).toBeUndefined()

		const failing = new PyPiCollector(
			{ packages: ['missing'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('404')
	})

	it('handles fallback publication dates, string numbers and missing response data', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/pypi/fallback/json')
				return json({
					info: { name: 'fallback', version: '0.1.0' },
					releases: { '0.1.0': [{ upload_time: '2025-01-01T00:00:00Z' }] },
				})
			if (url.pathname === '/pypi/broken/json') return json({})
			if (url.pathname === '/api/packages/fallback/recent')
				return json({ data: { last_day: '2', last_week: '7', last_month: '30' } })
			if (url.pathname === '/api/packages/broken/recent') return json({})
			return json({ message: 'not found' }, 404)
		})
		const collector = new PyPiCollector(
			{ packages: ['fallback', 'broken'] },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.packages.fallback?.metadata?.publishedAt).toBe('2025-01-01T00:00:00Z')
		expect(result.packages.fallback?.downloads).toEqual({ lastDay: 2, lastWeek: 7, lastMonth: 30 })
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'metadata', target: 'broken' }),
				expect.objectContaining({ source: 'downloads', target: 'broken' }),
			]),
		)
	})

	it('exposes the preset definition with schema and get', async () => {
		vi.stubGlobal(
			'fetch',
			makeFetch(url => {
				if (url.pathname === '/pypi/demo/json') return json(pypiFixture)
				if (url.pathname === '/api/packages/demo/recent')
					return json({ data: { last_day: 1, last_week: 2, last_month: 3 } })
				return json({ message: 'not found' }, 404)
			}),
		)
		const preset = setPyPiPreset({ packages: ['demo'] })
		expect(preset.options).toMatchObject({ packages: ['demo'] })
		expect(preset.schema?.(z)).toBeDefined()
		const result = await preset.get({ config: { skipError: true, skipWarn: true } })
		expect(result.packages.demo?.metadata?.version).toBe('1.2.3')
		vi.unstubAllGlobals()
	})
})
