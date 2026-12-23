import { readFileSync } from 'node:fs'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { BrowserStoresCollector } from './browser-stores'
import setBrowserStoresPreset, { browserStoresDataSchema } from './main'

import type { BrowserStoreAdapter } from './types'

const fixture = (name: string) => readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), 'utf8')

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const text = (data: string, status = 200) => new Response(data, { status, headers: { 'content-type': 'text/html' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL, init?: RequestInit) => Response) =>
	vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => handler(new URL(urlOf(input)), init))

const installAllStoresFetch = () => {
	const firefox = fixture('firefox-addon.json')
	const versions = fixture('firefox-versions.json')
	const chrome = fixture('chrome-detail.html')
	const edge = fixture('edge-detail.html')
	const safari = fixture('safari-lookup.json')
	const opera = fixture('opera-detail.html')
	return makeFetch((url, init) => {
		expect(new Headers(init?.headers).get('user-agent')).toContain('Collectium')
		if (url.hostname === 'addons.mozilla.org' && url.pathname.endsWith('/versions/'))
			return json(JSON.parse(versions))
		if (url.hostname === 'addons.mozilla.org' && url.pathname.endsWith('/addon/ublock-origin/'))
			return json(JSON.parse(firefox))
		if (url.hostname === 'chromewebstore.google.com') return text(chrome)
		if (url.hostname === 'microsoftedge.microsoft.com') return text(edge)
		if (url.hostname === 'itunes.apple.com') return json(JSON.parse(safari))
		if (url.hostname === 'addons.opera.com') return text(opera)
		return json({ message: 'not found' }, 404)
	})
}

afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('BrowserStoresCollector', () => {
	it('collects all stores in input order with normalized metadata and schema-compatible output', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-23T10:00:00.000Z'))
		const fetchImpl = installAllStoresFetch()
		const collector = new BrowserStoresCollector(
			{
				extensions: [
					{ store: 'firefox', id: 'ublock-origin' },
					{ store: 'chrome', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm' },
					{ store: 'edge', id: 'odfafepnkmbhccpbejgmiehpchacaeak' },
					{ store: 'safari', id: '1402042596' },
					{ store: 'opera', id: 'ublock' },
				],
				includeSeries: true,
				concurrency: 2,
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.extensions.map(item => item.store)).toEqual(['firefox', 'chrome', 'edge', 'safari', 'opera'])
		expect(result.extensions.every(item => item.fetchedAt === '2026-12-23T10:00:00.000Z')).toBe(true)
		expect(result.extensions[0]).toMatchObject({
			store: 'firefox',
			id: 'ublock-origin',
			slug: 'ublock-origin',
			name: 'uBlock Origin',
			url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/',
			developer: 'Raymond Hill, Contributor',
			description: 'An efficient wide-spectrum content blocker.',
			icon: 'https://addons.mozilla.org/user-media/addon_icons/607/607454-64.png',
			categories: ['privacy-security'],
			rating: 4.8,
			ratingsCount: 22403,
			reviewsCount: 5941,
			version: '1.78.0',
			updatedAt: '2026-12-20T23:21:59.000Z',
			price: 0,
			users: 11712479,
			weeklyDownloads: 231117,
			downloadsKind: 'unavailable',
			permissions: ['storage', 'webRequest'],
			hostPermissions: ['<all_urls>', 'https://example.com/*', 'https://host.test/*'],
			compatibleBrowsers: ['firefox', 'android'],
			featured: true,
			seriesKind: 'release-history',
			series: [
				{ date: '2026-11-01T00:00:00.000Z', version: '1.77.0' },
				{ date: '2026-12-20T23:19:15.000Z', version: '1.78.0' },
			],
		})
		expect(result.extensions[0]?.downloads).toBeUndefined()
		expect(result.extensions[0]?.sourceUrl).toContain('/api/v5/addons/addon/ublock-origin/')

		expect(result.extensions[1]).toMatchObject({
			store: 'chrome',
			id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm',
			slug: 'cjpalhdlnbpafiamejdnhcphjbkeiagm',
			name: 'uBlock Origin',
			developer: 'Raymond Hill',
			description: 'Efficient wide-spectrum content blocker.',
			rating: 4.8,
			ratingsCount: 22403,
			users: 23000000,
			version: '1.78.0',
			manifestVersion: 3,
			categories: ['privacy'],
			permissions: ['storage', 'webRequest'],
			hostPermissions: ['<all_urls>'],
			downloadsKind: 'unavailable',
			compatibleBrowsers: ['chrome'],
			sourceUrl: 'https://chromewebstore.google.com/detail/cjpalhdlnbpafiamejdnhcphjbkeiagm',
		})

		expect(result.extensions[2]).toMatchObject({
			store: 'edge',
			id: 'odfafepnkmbhccpbejgmiehpchacaeak',
			name: 'uBlock Origin',
			users: 14008309,
			rating: 4.5,
			ratingsCount: 2709,
			downloadsKind: 'unavailable',
			compatibleBrowsers: ['edge'],
			sourceUrl: 'https://microsoftedge.microsoft.com/addons/detail/odfafepnkmbhccpbejgmiehpchacaeak',
		})
		expect(result.extensions[2]?.description).toBeUndefined()

		expect(result.extensions[3]).toMatchObject({
			store: 'safari',
			id: '1402042596',
			slug: 'com.betafish.adblock-mac',
			name: 'AdBlock for Safari & VPN',
			developer: 'Adblock Inc.',
			description: 'Block ads in Safari.',
			icon: 'https://is1-ssl.mzstatic.com/image/thumb/icon/512x512bb.png',
			categories: ['Productivity', 'Utilities'],
			rating: 4.5,
			ratingsCount: 1200,
			version: '4.0.9',
			updatedAt: '2026-12-10T13:49:54.000Z',
			price: 0,
			downloadsKind: 'unavailable',
			compatibleBrowsers: ['safari'],
			url: 'https://apps.apple.com/us/app/adblock-for-safari-vpn/id1402042596',
		})
		expect(result.extensions[3]?.sourceUrl).toContain('itunes.apple.com/lookup?id=1402042596')
		expect(result.extensions[3]?.users).toBeUndefined()

		expect(result.extensions[4]).toMatchObject({
			store: 'opera',
			id: 'ublock',
			slug: 'ublock',
			name: 'uBlock Origin',
			developer: 'gorhill',
			description: 'An efficient blocker: easy on memory and CPU footprint.',
			icon: 'https://addons-media.operacdn.com/icon.png',
			categories: ['Privacy & Security'],
			rating: 4.8,
			ratingsCount: 5374,
			version: '1.78.0',
			updatedAt: '2026-12-21T00:00:00.000Z',
			price: 0,
			downloads: 15710461,
			downloadsKind: 'exact',
			compatibleBrowsers: ['opera'],
			url: 'https://addons.opera.com/en/extensions/details/ublock/',
		})
		expect(() => browserStoresDataSchema().parse(result)).not.toThrow()
	})

	it('records errors, warns, honors skipError=false and reports malformed JSON', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.hostname === 'addons.mozilla.org' && url.pathname.includes('missing'))
				return json({ detail: 'Not found' }, 404)
			if (url.hostname === 'addons.mozilla.org' && url.pathname.includes('bad-json'))
				return new Response('not-json', { status: 200 })
			if (url.hostname === 'itunes.apple.com')
				return json({
					resultCount: 1,
					results: [
						{ trackId: 1533370228, trackName: 'A video', kind: 'tv-season', wrapperType: 'tvSeason' },
					],
				})
			if (url.hostname === 'chromewebstore.google.com')
				return text('<html><head><title>Chrome Web Store</title></head><body></body></html>')
			return json({}, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new BrowserStoresCollector(
			{
				extensions: [
					{ store: 'firefox', id: 'missing' },
					{ store: 'firefox', id: 'bad-json' },
					{ store: 'safari', id: '1533370228' },
					{ store: 'chrome', id: 'not-rendered' },
				],
			},
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.extensions).toEqual([])
		expect(result.errors).toHaveLength(4)
		expect(result.errors.map(error => `${error.store}/${error.id}`)).toEqual([
			'firefox/missing',
			'firefox/bad-json',
			'safari/1533370228',
			'chrome/not-rendered',
		])
		expect(result.errors[1]?.message).toContain('Invalid JSON response')
		expect(result.errors[2]?.message).toContain('not a macOS software listing')
		expect(result.errors[3]?.message).toContain('not found or page layout changed')
		expect(warn).toHaveBeenCalledTimes(4)

		const failing = new BrowserStoresCollector(
			{ extensions: [{ store: 'firefox', id: 'missing' }] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('404')
	})

	it('supports custom adapters, bounded concurrency, deduplication and cache', async () => {
		let active = 0
		let maxActive = 0
		const calls: string[] = []
		const adapter: BrowserStoreAdapter = async (target, context) => {
			calls.push(`${target.id}:${context.fetchedAt}`)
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
		const collector = new BrowserStoresCollector(
			{
				extensions: [
					{ store: 'firefox', id: 'a' },
					{ store: 'firefox', id: 'b' },
					{ store: 'firefox', id: 'c' },
					{ store: 'firefox', id: 'a' },
				],
				concurrency: 2,
				adapters: { firefox: adapter },
			},
			{ config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(maxActive).toBe(2)
		expect(calls).toHaveLength(3)
		expect(result.errors).toEqual([])
		expect(result.extensions.map(item => item.id)).toEqual(['a', 'b', 'c'])
		expect(result.extensions[0]).toMatchObject({
			store: 'firefox',
			id: 'a',
			slug: 'a',
			name: 'Extension a',
			url: 'https://example.test/a',
			sourceUrl: 'https://example.test/a',
		})

		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-23T12:00:00.000Z'))
		const firefox = fixture('firefox-addon.json')
		let apiCalls = 0
		const fetchImpl = makeFetch(url => {
			if (url.hostname === 'addons.mozilla.org' && url.pathname.endsWith('/versions/'))
				return json({ detail: 'should not be requested' }, 404)
			apiCalls++
			if (url.hostname === 'addons.mozilla.org') return json(JSON.parse(firefox))
			return json({}, 404)
		})
		const cached = new BrowserStoresCollector(
			{ extensions: [{ store: 'firefox', id: 'ublock-origin' }] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000, retries: 0 } },
		)
		const first = await cached.get()
		expect(first.errors).toEqual([])
		expect(apiCalls).toBe(1)
		expect(first.extensions[0]?.series).toBeUndefined()
		await cached.get()
		expect(apiCalls).toBe(1)
		cached.clearCache()
		await cached.get()
		expect(apiCalls).toBe(2)
		expect(fetchImpl.mock.calls.some(([input]) => urlOf(input).includes('/versions/'))).toBe(false)
	})

	it('parses Chrome JSON-LD/meta fallback and textual user ranges', async () => {
		const html = `<!doctype html><html><head>
			<title>Fallback Extension - Chrome Web Store</title>
			<meta property="og:image" content="https://img.test/icon.png" />
			<script type="application/ld+json">${JSON.stringify({
				'@type': 'SoftwareApplication',
				name: 'Fallback Extension',
				description: 'From JSON-LD',
				url: 'https://chromewebstore.google.com/detail/fallback-id',
				aggregateRating: { ratingValue: 4.2, ratingCount: 150 },
				author: { name: 'Acme' },
				softwareVersion: '2.0.0',
				offers: { price: 1.99 },
				applicationCategory: 'Productivity',
			})}</script>
		</head><body><div>10,000+ users</div></body></html>`
		const fetchImpl = makeFetch(url => {
			if (url.hostname === 'chromewebstore.google.com') return text(html)
			return json({}, 404)
		})
		const collector = new BrowserStoresCollector(
			{ extensions: [{ store: 'chrome', id: 'fallback-id', slug: 'fallback-extension' }] },
			{ fetchImpl, config: { skipError: true, skipWarn: true, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(result.extensions[0]).toMatchObject({
			store: 'chrome',
			id: 'fallback-id',
			slug: 'fallback-extension',
			name: 'Fallback Extension',
			url: 'https://chromewebstore.google.com/detail/fallback-id',
			developer: 'Acme',
			description: 'From JSON-LD',
			icon: 'https://img.test/icon.png',
			rating: 4.2,
			ratingsCount: 150,
			version: '2.0.0',
			price: 1.99,
			categories: ['Productivity'],
			users: '10,000+',
			sourceUrl: 'https://chromewebstore.google.com/detail/fallback-extension/fallback-id',
		})
	})

	it('exposes the preset definition and works through Collectium', async () => {
		const preset = setBrowserStoresPreset({
			extensions: [{ store: 'firefox', id: 'ublock-origin' }],
		})
		expect(preset.options).toMatchObject({ extensions: [{ store: 'firefox', id: 'ublock-origin' }] })
		expect(preset.schema?.(z)).toBeDefined()
		vi.stubGlobal('fetch', installAllStoresFetch())
		const result = await preset.get({
			config: { skipError: true, skipWarn: true, retries: 0, cacheTtl: 0, timeout: 1000 },
		})
		expect(result.extensions[0]?.name).toBe('uBlock Origin')
	})
})
