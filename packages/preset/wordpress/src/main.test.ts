import { describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import setWordPressPreset, { wordPressDataSchema } from './main'
import { WordPressCollector } from './wordpress'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const makeFetch = (handler: (url: URL) => Response) =>
	vi.fn(async (input: RequestInfo | URL) => handler(new URL(urlOf(input))))

const pluginFixture = {
		slug: 'demo-plugin',
		name: 'Demo Plugin',
		version: '2.0.0',
		short_description: '<p>Demo plugin description</p>',
		author: '<a href="https://acme.test">Acme</a>',
		homepage: 'https://acme.test/demo-plugin',
		rating: 90,
		num_ratings: 42,
		active_installs: 10_000,
		downloaded: 50_000,
		last_updated: '2026-12-01 10:00am GMT',
		added: '2024-01-01',
		requires: '6.0',
		requires_php: '8.1',
		tested: '6.7',
		tags: { ecommerce: 'ecommerce' },
		contributors: { acme: {} },
		versions: { '2.0.0': 'https://example.test/2.0.0.zip', '1.0.0': 'https://example.test/1.0.0.zip' },
		icons: { '1x': 'https://acme.test/icon.png' },
		banners: { low: 'https://acme.test/banner.png' },
	},
	themeFixture = {
		slug: 'demo-theme',
		name: 'Demo Theme',
		version: '1.5.0',
		description: 'Demo theme description',
		author: { display_name: 'Acme', profile: 'https://profiles.wordpress.org/acme/' },
		homepage: 'https://acme.test/demo-theme',
		rating: 80,
		num_ratings: 5,
		downloaded: 20_000,
		last_updated: '2026-11-01',
		creation_time: '2024-02-01',
		requires: '6.1',
		requires_php: '8.0',
		tags: { blog: 'Blog' },
		preview_url: 'https://acme.test/demo-theme-preview',
		screenshot_url: 'https://acme.test/demo-theme.png',
	}

describe('WordPressCollector', () => {
	it('collects plugins, themes and author discoveries with aggregates', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.hostname === 'api.wordpress.org' && url.pathname.includes('/plugins/info/')) {
				const action = url.searchParams.get('action')
				if (action === 'plugin_information') {
					const slug = url.searchParams.get('request[slug]')
					if (slug === 'demo-plugin') return json(pluginFixture)
					if (slug === 'other-plugin')
						return json({ ...pluginFixture, slug, name: 'Other', downloaded: 1000, active_installs: 0 })
				}
				if (action === 'query_plugins') return json({ plugins: [{ slug: 'other-plugin' }], info: { pages: 1 } })
			}
			if (url.hostname === 'api.wordpress.org' && url.pathname.includes('/themes/info/')) {
				if (url.searchParams.get('action') === 'theme_information') {
					if (url.searchParams.get('request[slug]') === 'demo-theme') return json(themeFixture)
				}
			}
			return json({ message: 'not found' }, 404)
		})
		const collector = new WordPressCollector(
			{ plugins: ['demo-plugin'], themes: ['demo-theme'], authors: ['acme'] },
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual([])
		expect(Object.keys(result.plugins).sort()).toEqual(['demo-plugin', 'other-plugin'])
		expect(Object.keys(result.themes)).toEqual(['demo-theme'])
		expect(result.plugins['demo-plugin']).toMatchObject({
			type: 'plugin',
			name: 'Demo Plugin',
			version: '2.0.0',
			description: 'Demo plugin description',
			author: 'Acme',
			rating: 90,
			numRatings: 42,
			activeInstalls: 10_000,
			downloads: 50_000,
			versionsCount: 2,
			tags: ['ecommerce'],
			contributors: ['acme'],
			url: 'https://wordpress.org/plugins/demo-plugin/',
		})
		expect(result.themes['demo-theme']).toMatchObject({
			type: 'theme',
			name: 'Demo Theme',
			version: '1.5.0',
			author: 'Acme',
			authorProfile: 'https://profiles.wordpress.org/acme/',
			downloads: 20_000,
			previewUrl: 'https://acme.test/demo-theme-preview',
		})
		expect(result.aggregates).toMatchObject({
			totalPlugins: 2,
			totalThemes: 1,
			totalDownloads: 71_000,
			totalActiveInstalls: 10_000,
		})
		expect(result.aggregates.ranking.map(item => item.slug)).toEqual(['demo-plugin', 'demo-theme', 'other-plugin'])
		expect(wordPressDataSchema().parse(result).aggregates.totalPlugins).toBe(2)
	})

	it('records partial failures and respects skipError false', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.hostname === 'api.wordpress.org' && url.searchParams.get('action') === 'query_plugins')
				return json({ message: 'fail' }, 500)
			if (url.searchParams.get('request[slug]') === 'missing-plugin') return json({ error: 'Plugin not found' })
			if (url.searchParams.get('request[slug]') === 'missing-theme') return json({ error: 'Theme not found' })
			return json({ message: 'not found' }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new WordPressCollector(
			{ plugins: ['missing-plugin'], themes: ['missing-theme'], authors: ['acme'] },
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.errors).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ source: 'plugin', target: 'missing-plugin' }),
				expect.objectContaining({ source: 'theme', target: 'missing-theme' }),
				expect.objectContaining({ source: 'author', target: 'acme' }),
			]),
		)
		expect(result.plugins).toEqual({})
		expect(warn).toHaveBeenCalled()

		const failing = new WordPressCollector(
			{ plugins: ['missing-plugin'] },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow('Plugin not found')
	})

	it('supports sections, cache reuse and the preset definition', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date('2026-12-21T00:00:00Z'))
		const fetchImpl = makeFetch(url => {
			if (url.pathname.includes('/plugins/info/'))
				return json({ ...pluginFixture, sections: { description: '<p>Section</p>' } })
			return json({ message: 'not found' }, 404)
		})
		const collector = new WordPressCollector(
			{ plugins: ['demo-plugin'], includeSections: true },
			{ fetchImpl, config: { skipError: true, skipWarn: true, cacheTtl: 60_000 } },
		)
		const first = await collector.get()
		expect(first.plugins['demo-plugin']?.sections).toEqual({ description: '<p>Section</p>' })
		const calls = fetchImpl.mock.calls.length
		await collector.get()
		expect(fetchImpl).toHaveBeenCalledTimes(calls)
		collector.clearCache()
		await collector.get()
		expect(fetchImpl.mock.calls.length).toBeGreaterThan(calls)
		vi.useRealTimers()

		const preset = setWordPressPreset({ plugins: ['demo-plugin'] })
		expect(preset.options).toMatchObject({ plugins: ['demo-plugin'] })
		expect(preset.schema?.(z)).toBeDefined()

		vi.stubGlobal(
			'fetch',
			makeFetch(url => {
				if (url.pathname.includes('/plugins/info/')) return json(pluginFixture)
				return json({ message: 'not found' }, 404)
			}),
		)
		const result = await preset.get({ config: { skipError: true, skipWarn: true } })
		expect(result.plugins['demo-plugin']?.downloads).toBe(50_000)
		vi.unstubAllGlobals()
	})
})
