import { describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { DockerHubCollector, parseRepositoryName } from './dockerhub'
import setDockerHubPreset, { dockerHubDataSchema } from './main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const rawRepo = (name: string, extra: Record<string, unknown> = {}) => ({
	name,
	namespace: 'acme',
	description: `${name} description`,
	is_private: false,
	status: 'active',
	star_count: 3,
	pull_count: 100,
	last_updated: '2026-12-01T00:00:00.000Z',
	date_registered: '2024-01-01T00:00:00.000Z',
	categories: [{ name: 'Developer tools' }],
	...extra,
})

const makeFetch = (handler: (url: URL) => Response) =>
	vi.fn(async (input: RequestInfo | URL) => handler(new URL(urlOf(input))))

describe('parseRepositoryName', () => {
	it('defaults bare names to library and preserves namespaces', () => {
		expect(parseRepositoryName('nginx')).toEqual({ namespace: 'library', name: 'nginx' })
		expect(parseRepositoryName('acme/api')).toEqual({ namespace: 'acme', name: 'api' })
		expect(parseRepositoryName('/acme/api/')).toEqual({ namespace: 'acme', name: 'api' })
	})
})

describe('DockerHubCollector', () => {
	it('collects namespaces, repositories and tags with aggregates', async () => {
		const fetchImpl = makeFetch(url => {
			const path = url.pathname
			if (path === '/v2/repositories/acme/') return json({ results: [rawRepo('api')], next: null })
			if (path === '/v2/repositories/acme/api/') return json(rawRepo('api'))
			if (path === '/v2/repositories/library/nginx/')
				return json(rawRepo('nginx', { namespace: 'library', pull_count: 500, star_count: 10 }))
			if (path === '/v2/repositories/library/nginx/tags') return json({ results: [], next: null })
			if (path === '/v2/repositories/acme/api/tags')
				return json({
					results: [
						{
							name: 'latest',
							last_updated: '2026-12-02',
							digest: 'sha256:a',
							full_size: 10,
							compressed_size: 5,
						},
						{ name: 'next', last_updated: '2026-12-03', digest: 'sha256:b' },
						{ name: 'ignored' },
					],
					next: null,
				})
			return json({ message: 'not found' }, 404)
		})
		const collector = new DockerHubCollector(
			{
				namespaces: ['acme'],
				repositories: ['nginx'],
				includeTags: true,
				maxTags: 2,
				concurrency: 2,
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(Object.keys(result.repositories).sort()).toEqual(['acme/api', 'library/nginx'])
		expect(result.repositories['acme/api']?.pullCount).toBe(100)
		expect(result.repositories['acme/api']?.tags?.map(tag => tag.name)).toEqual(['latest', 'next'])
		expect(result.repositories['acme/api']?.categories).toEqual(['Developer tools'])
		expect(result.aggregates).toMatchObject({
			totalRepositories: 2,
			totalPulls: 600,
			totalStars: 13,
		})
		expect(result.aggregates.namespaces.acme).toEqual({
			repositories: ['acme/api'],
			pulls: 100,
			stars: 3,
		})
		expect(result.aggregates.namespaces.library).toEqual({
			repositories: ['library/nginx'],
			pulls: 500,
			stars: 10,
		})
	})

	it('records partial failures and respects skipError false', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/v2/repositories/acme/') return json({ results: [rawRepo('missing')] })
			if (url.pathname === '/v2/repositories/acme/missing/') return json({ message: 'missing' }, 404)
			return json({ message: 'not found' }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new DockerHubCollector(
			{ namespaces: ['acme'], includeTags: true },
			{ fetchImpl, config: { skipError: true, skipWarn: false } },
		)
		const result = await collector.get()
		expect(result.repositories).toEqual({})
		expect(result.errors).toEqual(
			expect.arrayContaining([expect.objectContaining({ source: 'repository', target: 'acme/missing' })]),
		)
		expect(warn).toHaveBeenCalled()

		const failing = new DockerHubCollector(
			{ repositories: ['acme/missing'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true } },
		)
		await expect(failing.get()).rejects.toThrow('404')
	})

	it('handles namespace errors and tags errors', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/v2/repositories/acme/') return json({ message: 'failure' }, 500)
			if (url.pathname === '/v2/repositories/acme/api/') return json(rawRepo('api'))
			if (url.pathname === '/v2/repositories/acme/api/tags') return json({ message: 'failure' }, 500)
			return json({ message: 'not found' }, 404)
		})
		const collector = new DockerHubCollector(
			{ namespaces: ['acme'], repositories: ['acme/api'], includeTags: true },
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.repositories['acme/api']).toBeDefined()
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'namespace', target: 'acme' }),
				expect.objectContaining({ source: 'tags', target: 'acme/api' }),
			]),
		)
		collector.clearCache()
	})

	it('supports cache reuse and schema validation', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-21T00:00:00Z'))
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/v2/repositories/acme/api/') return json(rawRepo('api'))
			return json({ message: 'not found' }, 404)
		})
		const collector = new DockerHubCollector(
			{ repositories: ['acme/api'] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000 } },
		)
		const first = await collector.get()
		const calls = fetchImpl.mock.calls.length
		await collector.get()
		expect(fetchImpl).toHaveBeenCalledTimes(calls)
		expect(dockerHubDataSchema().parse(first).aggregates.totalRepositories).toBe(1)
		collector.clearCache()
		await collector.get()
		expect(fetchImpl.mock.calls.length).toBeGreaterThan(calls)
		vi.useRealTimers()
	})
})

describe('setDockerHubPreset', () => {
	it('exposes options, schema and get using global fetch', async () => {
		vi.stubGlobal(
			'fetch',
			makeFetch(url => {
				if (url.pathname === '/v2/repositories/acme/api/') return json(rawRepo('api'))
				return json({ message: 'not found' }, 404)
			}),
		)
		const preset = setDockerHubPreset({ repositories: ['acme/api'], token: 'secret' })
		expect(preset.options).toMatchObject({ repositories: ['acme/api'] })
		expect(preset.schema?.(z)).toBeDefined()
		const result = await preset.get({ config: { skipError: true, skipWarn: true } })
		expect(result.repositories['acme/api']?.pullCount).toBe(100)
		vi.unstubAllGlobals()
	})
})
