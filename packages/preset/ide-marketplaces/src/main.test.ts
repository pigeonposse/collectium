import { readFileSync } from 'node:fs'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { IdeMarketplacesCollector } from './ide-marketplaces'
import setIdeMarketplacesPreset, { ideMarketplacesDataSchema } from './main'

import type { IdeMarketplaceAdapter } from './types'

const fixture = (name: string) => readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), 'utf8')

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL, init?: RequestInit) => Response) =>
	vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => handler(new URL(urlOf(input)), init))

const installAllMarketplacesFetch = () => {
	const vscodeDetail = JSON.parse(fixture('vscode-query.json')) as {
		results: Array<{ extensions: Array<{ versions: Array<{ version: string }> }> }>
	}
	const vscodeDetailVersion = vscodeDetail.results[0]?.extensions[0]?.versions[0]?.version
	const vscodeVersions = fixture('vscode-versions.json')
	const openvsxDetail = fixture('openvsx-detail.json')
	const openvsxVersion = fixture('openvsx-version.json')
	const jetbrainsPlugin = fixture('jetbrains-plugin.json')
	const jetbrainsUpdates = fixture('jetbrains-updates.json')
	const jetbrainsRating = fixture('jetbrains-rating.json')
	const jetbrainsSearch = fixture('jetbrains-search.json')
	const openVersions = JSON.parse(openvsxDetail) as { allVersions?: Record<string, string> }
	const versionTimestamps: Record<string, string> = {
		'2026.14.0': '2026-12-10T03:46:40.460040Z',
		'2026.10.0': '2026-11-12T08:00:00.000Z',
		'2026.4.0': '2026-04-01T12:00:00.000Z',
	}
	return makeFetch((url, init) => {
		expect(new Headers(init?.headers).get('user-agent')).toContain('Collectium')
		if (url.hostname === 'marketplace.visualstudio.com') {
			expect(init?.method).toBe('POST')
			const body = JSON.parse(String(init?.body ?? '{}')) as { flags?: number }
			if (body.flags === 1) return json(JSON.parse(vscodeVersions))
			return json(vscodeDetail)
		}
		if (url.hostname === 'open-vsx.org') {
			const match = /\/api\/ms-python\/python\/([^/]+)$/.exec(url.pathname)
			if (match && match[1] !== 'latest') {
				const version = match[1] as string
				const data = JSON.parse(openvsxVersion) as Record<string, unknown>
				return json({
					...data,
					version,
					timestamp: versionTimestamps[version] ?? data.timestamp,
				})
			}
			if (url.pathname === '/api/ms-python/python') return json(JSON.parse(openvsxDetail))
			if (Object.values(openVersions.allVersions ?? {}).some(value => value === url.href))
				return json(JSON.parse(openvsxVersion))
			return json({ error: 'Extension not found' }, 404)
		}
		if (url.hostname === 'plugins.jetbrains.com') {
			if (url.pathname === '/api/searchPlugins') return json(JSON.parse(jetbrainsSearch))
			if (url.pathname === '/api/plugins/164/rating') return json(JSON.parse(jetbrainsRating))
			if (url.pathname === '/api/plugins/164/updates') return json(JSON.parse(jetbrainsUpdates))
			if (url.pathname === '/api/plugins/164') return json(JSON.parse(jetbrainsPlugin))
			return json({ message: 'Not found' }, 404)
		}
		if (vscodeDetailVersion && url.hostname === 'example.test') return json({ message: 'not used' }, 404)
		return json({ message: 'not found' }, 404)
	})
}

afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('IdeMarketplacesCollector', () => {
	it('collects VS Code, Open VSX and JetBrains in input order with normalized metadata and schema-compatible output', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-24T10:00:00.000Z'))
		const fetchImpl = installAllMarketplacesFetch()
		const collector = new IdeMarketplacesCollector(
			{
				extensions: [
					{ store: 'vscode', id: 'ms-python.python' },
					{ store: 'openvsx', id: 'ms-python.python' },
					{ store: 'jetbrains', id: '164' },
				],
				includeSeries: true,
				seriesLimit: 3,
				concurrency: 2,
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.extensions.map(item => item.store)).toEqual(['vscode', 'openvsx', 'jetbrains'])
		expect(result.extensions.every(item => item.fetchedAt === '2026-12-24T10:00:00.000Z')).toBe(true)

		expect(result.extensions[0]).toMatchObject({
			store: 'vscode',
			id: 'ms-python.python',
			slug: 'ms-python.python',
			name: 'Python',
			url: 'https://marketplace.visualstudio.com/items?itemName=ms-python.python',
			publisher: 'Microsoft',
			publisherVerified: true,
			description:
				'Python language support with extension access points for IntelliSense (Pylance), Debugging (Python Debugger), linting, formatting, refactoring, unit tests, and more.',
			icon: 'https://ms-python.gallerycdn.vsassets.io/extensions/ms-python/python/2026.15.2026121701/1797505243680/Microsoft.VisualStudio.Services.Icons.Default',
			categories: ['Programming Languages', 'Debuggers', 'Data Science', 'Machine Learning'],
			rating: 4.215624809265137,
			ratingsCount: 640,
			version: '2026.15.2026121701',
			updatedAt: '2026-12-17T11:12:47.690Z',
			releasedAt: '2016-01-19T15:03:11.337Z',
			price: 0,
			pricingModel: 'Free',
			installs: 250178964,
			downloads: 3679759,
			downloadsKind: 'exact',
			extensionPack: ['ms-python.vscode-pylance', 'ms-python.debugpy', 'ms-python.vscode-python-envs'],
			engines: { vscode: '^1.95.0' },
			targetPlatforms: ['alpine-arm64', 'darwin-x64', 'darwin-arm64'],
			extensionKind: ['workspace', 'web'],
			preRelease: true,
			seriesKind: 'release-history',
			series: [
				{ date: '2026-11-12T08:00:00.000Z', version: '2026.10.0' },
				{ date: '2026-12-10T03:46:40.460Z', version: '2026.14.0' },
				{ date: '2026-12-17T11:12:47.690Z', version: '2026.15.2026121701' },
			],
		})
		expect(result.extensions[0]?.sourceUrl).toBe(
			'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery',
		)
		expect(result.extensions[0]?.trendingWeekly).toBe(0.2532397278471827)

		expect(result.extensions[1]).toMatchObject({
			store: 'openvsx',
			id: 'ms-python.python',
			slug: 'ms-python.python',
			name: 'Python',
			url: 'https://open-vsx.org/extension/ms-python/python',
			publisher: 'ms-python',
			publisherVerified: true,
			rating: 3.875,
			ratingsCount: 16,
			version: '2026.14.0',
			updatedAt: '2026-12-10T03:46:40.460Z',
			license: 'MIT',
			repository: 'https://github.com/Microsoft/vscode-python.git',
			homepage: 'https://github.com/Microsoft/vscode-python',
			downloads: 68382176,
			downloadsKind: 'exact',
			engines: { vscode: '^1.95.0' },
			targetPlatforms: ['universal'],
			extensionKind: ['workspace', 'web'],
			preRelease: false,
			seriesKind: 'release-history',
		})
		expect(result.extensions[1]?.sourceUrl).toBe('https://open-vsx.org/api/ms-python/python')
		expect(result.extensions[1]?.series).toHaveLength(3)
		expect(result.extensions[1]?.series?.[0]).toMatchObject({ version: '2026.4.0' })
		expect(result.extensions[1]?.installs).toBeUndefined()

		expect(result.extensions[2]).toMatchObject({
			store: 'jetbrains',
			id: '164',
			slug: 'IdeaVIM',
			name: 'IdeaVim',
			url: 'https://plugins.jetbrains.com/plugin/164-ideavim',
			publisher: 'JetBrains s.r.o.',
			publisherVerified: true,
			description: 'Bring the power of Vim to your JetBrains IDE. Includes & supports motions.',
			icon: 'https://plugins.jetbrains.com/files/164/1239305/icon/default.svg',
			categories: ['Editor', 'Keymap'],
			rating: 4.43,
			ratingsCount: 348,
			version: '2.50.0',
			updatedAt: '2026-12-18T09:15:34.000Z',
			price: 0,
			pricingModel: 'FREE',
			downloads: 22823523,
			downloadsKind: 'exact',
			family: 'intellij',
			repository: 'https://github.com/JetBrains/ideavim',
			compatibleWith: {
				IDEA: '2025.3+',
				WEBSTORM: '2025.3+',
			},
			seriesKind: 'release-history',
		})
		expect(result.extensions[2]?.sourceUrl).toBe('https://plugins.jetbrains.com/api/plugins/164')
		expect(result.extensions[2]?.series).toHaveLength(2)
		expect(result.extensions[2]?.series?.[1]).toMatchObject({ version: '2.50.0' })
		expect(result.extensions[2]?.installs).toBeUndefined()
		expect(() => ideMarketplacesDataSchema().parse(result)).not.toThrow()
	})

	it('records errors, warns, honors skipError=false, parses malformed JSON and resolves xmlId via search', async () => {
		const fetchImpl = makeFetch((url, init) => {
			if (url.hostname === 'marketplace.visualstudio.com') {
				const body = JSON.parse(String(init?.body ?? '{}')) as {
					filters?: Array<{ criteria?: Array<{ value?: string }> }>
				}
				if (body.filters?.[0]?.criteria?.[0]?.value === 'missing.extension')
					return json({ results: [{ extensions: [] }] })
				return json({ results: [{ extensions: [] }] })
			}
			if (url.hostname === 'open-vsx.org') {
				if (url.pathname === '/api/bad/extension') return new Response('not-json', { status: 200 })
				return json({ error: 'Extension not found' }, 404)
			}
			if (url.hostname === 'plugins.jetbrains.com') {
				if (url.pathname === '/api/searchPlugins') return json(JSON.parse(fixture('jetbrains-search.json')))
				if (url.pathname === '/api/plugins/164/rating')
					return json(JSON.parse(fixture('jetbrains-rating.json')))
				if (url.pathname === '/api/plugins/164/updates')
					return json(JSON.parse(fixture('jetbrains-updates.json')))
				if (url.pathname === '/api/plugins/164') return json(JSON.parse(fixture('jetbrains-plugin.json')))
				if (url.pathname === '/api/plugins/999') return json({ message: 'Not found' }, 404)
			}
			return json({}, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new IdeMarketplacesCollector(
			{
				extensions: [
					{ store: 'vscode', id: 'missing.extension' },
					{ store: 'openvsx', id: 'bad/extension' },
					{ store: 'openvsx', id: 'missing.extension' },
					{ store: 'jetbrains', id: 'missing' },
					{ store: 'openvsx', id: 'invalid-id' },
				],
			},
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.extensions).toEqual([])
		expect(result.errors).toHaveLength(5)
		expect(result.errors.map(error => `${error.store}/${error.id}`)).toEqual([
			'vscode/missing.extension',
			'openvsx/bad/extension',
			'openvsx/missing.extension',
			'jetbrains/missing',
			'openvsx/invalid-id',
		])
		expect(result.errors[0]?.message).toContain('not found')
		expect(result.errors[1]?.message).toContain('Invalid JSON response')
		expect(result.errors[2]?.message).toContain('404')
		expect(result.errors[3]?.message).toContain('JetBrains plugin "missing" not found')
		expect(result.errors[4]?.message).toContain('must use')
		expect(warn).toHaveBeenCalledTimes(5)

		const resolved = await new IdeMarketplacesCollector(
			{ extensions: [{ store: 'jetbrains', id: 'IdeaVIM' }] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		).get()
		expect(resolved.errors).toEqual([])
		expect(resolved.extensions[0]?.id).toBe('IdeaVIM')
		expect(resolved.extensions[0]?.slug).toBe('IdeaVIM')
		expect(resolved.extensions[0]?.version).toBe('2.50.0')

		const failing = new IdeMarketplacesCollector(
			{ extensions: [{ store: 'jetbrains', id: '999' }] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('404')
	})

	it('supports custom adapters, bounded concurrency, deduplication and cache', async () => {
		let active = 0
		let maxActive = 0
		const calls: string[] = []
		const adapter: IdeMarketplaceAdapter = async (target, context) => {
			calls.push(`${target.id}:${context.seriesLimit}:${context.includeSeries}:${context.fetchedAt}`)
			active++
			maxActive = Math.max(maxActive, active)
			await new Promise(resolve => setTimeout(resolve, target.id === 'a' ? 20 : 5))
			active--
			return {
				slug: target.id,
				name: `Extension ${target.id}`,
				url: `https://example.test/${target.id}`,
			}
		}
		const collector = new IdeMarketplacesCollector(
			{
				extensions: [
					{ store: 'vscode', id: 'a' },
					{ store: 'vscode', id: 'b' },
					{ store: 'vscode', id: 'c' },
					{ store: 'vscode', id: 'a' },
				],
				concurrency: 2,
				seriesLimit: 500,
				adapters: { vscode: adapter },
			},
			{ config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(maxActive).toBe(2)
		expect(calls).toHaveLength(3)
		expect(calls[0]).toContain(':100:false:')
		expect(result.errors).toEqual([])
		expect(result.extensions.map(item => item.id)).toEqual(['a', 'b', 'c'])
		expect(result.extensions[0]).toMatchObject({
			store: 'vscode',
			id: 'a',
			slug: 'a',
			name: 'Extension a',
			url: 'https://example.test/a',
			sourceUrl: 'https://example.test/a',
		})

		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-24T12:00:00.000Z'))
		let apiCalls = 0
		const fetchImpl = makeFetch(url => {
			apiCalls++
			if (url.hostname === 'open-vsx.org') return json(JSON.parse(fixture('openvsx-detail.json')))
			return json({}, 404)
		})
		const cached = new IdeMarketplacesCollector(
			{ extensions: [{ store: 'openvsx', id: 'ms-python.python' }] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000, retries: 0 } },
		)
		const first = await cached.get()
		expect(first.errors).toEqual([])
		expect(apiCalls).toBe(1)
		await cached.get()
		expect(apiCalls).toBe(1)
		cached.clearCache()
		await cached.get()
		expect(apiCalls).toBe(2)
	})

	it('handles VS Code optional fields, Open VSX dependency shapes and JetBrains update fallbacks', async () => {
		const vscodeMinimal = {
			results: [
				{
					extensions: [
						{
							publisher: { publisherName: 'acme', displayName: 'Acme' },
							extensionName: 'demo',
							displayName: 'Demo',
							versions: [
								{
									version: '1.0.0',
									lastUpdated: '2026-01-01T00:00:00Z',
									properties: [
										{
											key: 'Microsoft.VisualStudio.Code.ExtensionDependencies',
											value: 'acme.dep, acme.other',
										},
									],
								},
							],
							statistics: [{ statisticName: 'ratingcount', value: 0 }],
						},
					],
				},
			],
		}
		const openvsxDeps = {
			namespace: 'acme',
			name: 'demo',
			displayName: 'Demo',
			version: '1.0.0',
			timestamp: '2026-01-02T00:00:00Z',
			dependencies: ['acme.dep', { namespace: 'acme', extension: 'other' }, { id: 'third' }],
			downloadCount: 0,
			targetPlatform: undefined,
			downloadSizes: { 'linux-x64': 123, 'win32-x64': 456 },
		}
		const fetchImpl = makeFetch((url, init) => {
			if (url.hostname === 'marketplace.visualstudio.com') {
				const body = JSON.parse(String(init?.body ?? '{}')) as { flags?: number }
				if (body.flags === 1) return json({ results: [] })
				return json(vscodeMinimal)
			}
			if (url.hostname === 'open-vsx.org') return json(openvsxDeps)
			if (url.hostname === 'plugins.jetbrains.com') {
				if (url.pathname === '/api/plugins/999/updates') return json({ message: 'fail' }, 500)
				if (url.pathname === '/api/plugins/999/rating') return json({ votes: {} })
				if (url.pathname === '/api/plugins/999')
					return json({
						id: 999,
						name: 'Fallback',
						xmlId: 'fallback',
						description: '<p>Fallback &nbsp; plugin</p>',
						preview: 'Preview',
						downloads: 5,
						pricingModel: 'PAID',
					})
			}
			return json({}, 404)
		})
		const result = await new IdeMarketplacesCollector(
			{
				extensions: [
					{ store: 'vscode', id: 'acme.demo' },
					{ store: 'openvsx', id: 'acme/demo' },
					{ store: 'jetbrains', id: '999' },
				],
				includeSeries: true,
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		).get()
		expect(result.errors).toEqual([])
		expect(result.extensions[0]).toMatchObject({
			store: 'vscode',
			name: 'Demo',
			downloadsKind: 'unavailable',
			dependencies: ['acme.dep', 'acme.other'],
		})
		expect(result.extensions[0]?.rating).toBeUndefined()
		expect(result.extensions[0]?.installs).toBeUndefined()
		expect(result.extensions[0]?.downloads).toBeUndefined()
		expect(result.extensions[0]?.extensionPack).toBeUndefined()
		expect(result.extensions[0]?.series).toBeUndefined()
		expect(result.extensions[0]?.seriesKind).toBeUndefined()
		expect(result.extensions[1]).toMatchObject({
			store: 'openvsx',
			slug: 'acme.demo',
			downloads: 0,
			downloadsKind: 'exact',
			dependencies: ['acme.dep', 'acme.other', 'third'],
			targetPlatforms: ['linux-x64', 'win32-x64'],
		})
		expect(result.extensions[2]).toMatchObject({
			store: 'jetbrains',
			slug: 'fallback',
			description: 'Fallback plugin',
			pricingModel: 'PAID',
			downloads: 5,
		})
		expect(result.extensions[2]?.price).toBeUndefined()
		expect(result.extensions[2]?.rating).toBeUndefined()
		expect(result.extensions[2]?.ratingsCount).toBeUndefined()
		expect(result.extensions[2]?.series).toBeUndefined()
		expect(result.extensions[2]?.seriesKind).toBeUndefined()
		expect(result.extensions[2]?.updatedAt).toBeUndefined()
	})

	it('exposes the preset definition and works through Collectium', async () => {
		const preset = setIdeMarketplacesPreset({
			extensions: [{ store: 'vscode', id: 'ms-python.python' }],
		})
		expect(preset.options).toMatchObject({ extensions: [{ store: 'vscode', id: 'ms-python.python' }] })
		expect(preset.schema?.(z)).toBeDefined()
		vi.stubGlobal('fetch', installAllMarketplacesFetch())
		const result = await preset.get({
			config: { skipError: true, skipWarn: true, retries: 0, cacheTtl: 0, timeout: 1000 },
		})
		expect(result.extensions[0]?.name).toBe('Python')
	})
})
