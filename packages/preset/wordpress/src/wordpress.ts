import { fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig } from '@collectium/core'
import type {
	WordPressCollectorOptions,
	WordPressData,
	WordPressError,
	WordPressErrorSource,
	WordPressItem,
	WordPressItemType,
	WordPressPresetData,
} from './types'

export const WORDPRESS_PLUGINS_API_URL = 'https://api.wordpress.org/plugins/info/1.2/'
export const WORDPRESS_THEMES_API_URL = 'https://api.wordpress.org/themes/info/1.2/'

const asString = (value: unknown) => (typeof value === 'string' && value ? value : undefined)
const unique = (values: string[] | undefined) =>
	Array.from(new Set((values ?? []).map(value => value.trim()).filter(Boolean)))

const stripHtml = (value: unknown) =>
	asString(value)
		?.replace(/<[^>]*>/g, '')
		.trim() || undefined

const stringRecord = (value: unknown) => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
	const entries = Object.entries(value as Record<string, unknown>).filter(
		(entry): entry is [string, string] => typeof entry[1] === 'string',
	)
	return entries.length ? Object.fromEntries(entries) : undefined
}

const mapWithConcurrency = async <T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) => {
	const results: R[] = []
	let index = 0
	const workers = Array.from({ length: Math.min(Math.max(1, Math.floor(limit)), items.length) }, async () => {
		while (true) {
			const current = index++
			if (current >= items.length) return
			results[current] = await fn(items[current])
		}
	})
	await Promise.all(workers)
	return results
}

const normalizeTags = (value: unknown) => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
	const tags = Object.keys(value as Record<string, unknown>)
	return tags.length ? tags : undefined
}

const normalizeContributors = (value: unknown) => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
	const contributors = Object.keys(value as Record<string, unknown>)
	return contributors.length ? contributors : undefined
}

const normalizeVersions = (value: unknown) => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return 0
	return Object.keys(value as Record<string, unknown>).length
}

/**
 * Collector for WordPress.org plugin and theme metadata.
 */
export class WordPressCollector {
	#data: WordPressPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: WordPressError[] = []

	constructor(data: WordPressPresetData, opts: WordPressCollectorOptions = {}) {
		this.#data = data
		this.#initialConfig = opts.config ?? {}
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig }
		this.#fetchImpl = opts.fetchImpl
	}

	setConfig(config?: CollectiumConfig) {
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig, ...config }
	}

	clearCache() {
		this.#cache.clear()
	}

	#reportError(source: WordPressErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/wordpress] ${source}${target ? ` (${target})` : ''}: ${message}`)
		this.#errors.push({ source, target, message })
	}

	async #fetchJson<T>(url: URL): Promise<T> {
		const cacheKey = url.href
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(cacheKey)
			if (cached && cached.expires > Date.now()) return cached.value as T
		}
		const response = await fetchWithRetry(
			url,
			{ headers: { accept: 'application/json' } },
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`WordPress request failed with status ${response.status}: ${url.href}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(cacheKey, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #discoverByAuthor(author: string) {
		const slugs: string[] = []
		const maxPages = Math.max(1, Math.floor(this.#data.maxPages ?? 4))
		for (let page = 1; page <= maxPages; page++) {
			const url = new URL(WORDPRESS_PLUGINS_API_URL)
			url.searchParams.set('action', 'query_plugins')
			url.searchParams.set('request[author]', author)
			url.searchParams.set('request[per_page]', '100')
			url.searchParams.set('request[page]', String(page))
			const json = await this.#fetchJson<{ plugins?: Array<{ slug?: string }>; info?: { pages?: number } }>(url)
			const plugins = Array.isArray(json.plugins) ? json.plugins : []
			for (const plugin of plugins) {
				const slug = asString(plugin.slug)
				if (slug) slugs.push(slug)
			}
			if (plugins.length < 100 || page >= (json.info?.pages ?? page)) break
		}
		return unique(slugs)
	}

	async #plugin(slug: string): Promise<WordPressItem> {
		const url = new URL(WORDPRESS_PLUGINS_API_URL)
		url.searchParams.set('action', 'plugin_information')
		url.searchParams.set('request[slug]', slug)
		url.searchParams.set('request[fields][downloaded]', '1')
		url.searchParams.set('request[fields][icons]', '1')
		url.searchParams.set('request[fields][banners]', '1')
		if (!this.#data.includeSections) url.searchParams.set('request[fields][sections]', '0')
		const raw = await this.#fetchJson<Record<string, unknown>>(url)
		if (raw.error) throw new Error(asString(raw.error) || 'Plugin not found')
		const authorValue = raw.author
		return {
			type: 'plugin',
			slug,
			name: asString(raw.name),
			version: asString(raw.version),
			description: stripHtml(raw.short_description),
			author: stripHtml(authorValue),
			homepage: asString(raw.homepage),
			rating: typeof raw.rating === 'number' ? raw.rating : undefined,
			numRatings: typeof raw.num_ratings === 'number' ? raw.num_ratings : undefined,
			activeInstalls: typeof raw.active_installs === 'number' ? raw.active_installs : undefined,
			downloads: typeof raw.downloaded === 'number' ? raw.downloaded : undefined,
			lastUpdated: asString(raw.last_updated),
			added: asString(raw.added),
			requires: asString(raw.requires),
			requiresPhp: asString(raw.requires_php),
			tested: asString(raw.tested),
			tags: normalizeTags(raw.tags),
			contributors: normalizeContributors(raw.contributors),
			versionsCount: normalizeVersions(raw.versions),
			requiresPlugins: Array.isArray(raw.requires_plugins)
				? raw.requires_plugins.filter((item): item is string => typeof item === 'string')
				: undefined,
			icons: stringRecord(raw.icons),
			banners: stringRecord(raw.banners),
			sections: this.#data.includeSections ? stringRecord(raw.sections) : undefined,
			url: `https://wordpress.org/plugins/${slug}/`,
			apiUrl: url.href,
		}
	}

	async #theme(slug: string): Promise<WordPressItem> {
		const url = new URL(WORDPRESS_THEMES_API_URL)
		url.searchParams.set('action', 'theme_information')
		url.searchParams.set('request[slug]', slug)
		const raw = await this.#fetchJson<Record<string, unknown>>(url)
		if (raw.error) throw new Error(asString(raw.error) || 'Theme not found')
		const authorRaw = raw.author
		const author =
			typeof authorRaw === 'string'
				? stripHtml(authorRaw)
				: stripHtml((authorRaw as Record<string, unknown> | undefined)?.display_name)
		const authorProfile =
			typeof authorRaw === 'object' && authorRaw
				? asString((authorRaw as Record<string, unknown>).profile)
				: undefined
		const version = asString(raw.version)
		return {
			type: 'theme',
			slug,
			name: asString(raw.name),
			version,
			description: stripHtml(raw.description),
			author,
			authorProfile,
			homepage: asString(raw.homepage),
			rating: typeof raw.rating === 'number' ? raw.rating : undefined,
			numRatings: typeof raw.num_ratings === 'number' ? raw.num_ratings : undefined,
			activeInstalls: typeof raw.active_installs === 'number' ? raw.active_installs : undefined,
			downloads: typeof raw.downloaded === 'number' ? raw.downloaded : undefined,
			lastUpdated: asString(raw.last_updated),
			added: asString(raw.creation_time),
			requires: asString(raw.requires),
			requiresPhp: asString(raw.requires_php),
			tags: normalizeTags(raw.tags),
			previewUrl: asString(raw.preview_url),
			screenshotUrl: asString(raw.screenshot_url),
			sections: this.#data.includeSections ? stringRecord(raw.sections) : undefined,
			url: `https://wordpress.org/themes/${slug}/`,
			apiUrl: url.href,
		}
	}

	async #collectItem(type: WordPressItemType, slug: string) {
		try {
			return type === 'plugin' ? await this.#plugin(slug) : await this.#theme(slug)
		} catch (error) {
			this.#reportError(type, slug, error)
			return undefined
		}
	}

	/**
	 * Collect WordPress.org plugin and theme metadata.
	 *
	 * @returns {Promise<WordPressData>} Normalized WordPress.org data.
	 */
	async get(): Promise<WordPressData> {
		this.#errors = []
		const pluginSlugs: string[] = []
		const discovered: string[] = []
		for (const author of unique(this.#data.authors)) {
			try {
				discovered.push(...(await this.#discoverByAuthor(author)))
			} catch (error) {
				this.#reportError('author', author, error)
			}
		}
		pluginSlugs.push(...unique([...(this.#data.plugins ?? []), ...discovered]))
		const themeSlugs = unique(this.#data.themes)

		const concurrency = Math.max(1, Math.floor(this.#data.concurrency ?? 4))
		const pluginEntries = await mapWithConcurrency(pluginSlugs, concurrency, async slug => {
			const item = await this.#collectItem('plugin', slug)
			return item ? [slug, item] : undefined
		})
		const themeEntries = await mapWithConcurrency(themeSlugs, concurrency, async slug => {
			const item = await this.#collectItem('theme', slug)
			return item ? [slug, item] : undefined
		})

		const plugins = Object.fromEntries(
			pluginEntries.filter((entry): entry is [string, WordPressItem] => Boolean(entry)),
		)
		const themes = Object.fromEntries(
			themeEntries.filter((entry): entry is [string, WordPressItem] => Boolean(entry)),
		)
		const all = [...Object.values(plugins), ...Object.values(themes)]
		const ranking = all
			.map(item => ({
				type: item.type,
				slug: item.slug,
				downloads: item.downloads ?? 0,
				activeInstalls: item.activeInstalls ?? 0,
			}))
			.sort(
				(a, b) =>
					b.downloads - a.downloads || b.activeInstalls - a.activeInstalls || a.slug.localeCompare(b.slug),
			)

		return {
			plugins,
			themes,
			aggregates: {
				totalPlugins: Object.keys(plugins).length,
				totalThemes: Object.keys(themes).length,
				totalDownloads: all.reduce((total, item) => total + (item.downloads ?? 0), 0),
				totalActiveInstalls: all.reduce((total, item) => total + (item.activeInstalls ?? 0), 0),
				ranking,
			},
			errors: [...this.#errors],
		}
	}
}
