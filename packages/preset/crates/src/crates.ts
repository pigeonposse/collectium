import { fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig } from '@collectium/core'
import type {
	CratesCollectorOptions,
	CratesData,
	CratesError,
	CratesErrorSource,
	CratesPackage,
	CratesPresetData,
} from './types'

export const CRATES_API_URL = 'https://crates.io/api/v1'

const asString = (value: unknown) => (typeof value === 'string' && value ? value : undefined)
const asNumber = (value: unknown) => (typeof value === 'number' ? value : Number(value) || 0)
const unique = (values: string[] | undefined) =>
	Array.from(new Set((values ?? []).map(value => value.trim()).filter(Boolean)))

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

type RawCrate = {
	id?: string
	name?: string
	description?: string | null
	downloads?: number
	recent_downloads?: number | null
	max_version?: string
	max_stable_version?: string | null
	newest_version?: string
	created_at?: string
	updated_at?: string
	homepage?: string | null
	repository?: string | null
	documentation?: string | null
	keywords?: string[]
	categories?: string[]
}

/**
 * Collector for crates.io package metadata and download statistics.
 */
export class CratesCollector {
	#data: CratesPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: CratesError[] = []

	constructor(data: CratesPresetData, opts: CratesCollectorOptions = {}) {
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

	#reportError(source: CratesErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/crates] ${source}${target ? ` (${target})` : ''}: ${message}`)
		this.#errors.push({ source, target, message })
	}

	async #fetchJson<T>(url: string): Promise<T> {
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(url)
			if (cached && cached.expires > Date.now()) return cached.value as T
		}
		const response = await fetchWithRetry(
			url,
			{
				headers: {
					accept: 'application/json',
					'user-agent': 'collectium (+https://collectium.pigeonposse.com)',
				},
			},
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`crates.io request failed with status ${response.status}: ${url}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #search(query: string, maxPages: number) {
		const names: string[] = []
		for (let page = 1; page <= maxPages; page++) {
			const json = await this.#fetchJson<{
				crates?: Array<{ name?: string }>
				meta?: { next_page?: string | null }
			}>(`${CRATES_API_URL}/crates?q=${encodeURIComponent(query)}&per_page=100&page=${page}`)
			const crates = Array.isArray(json.crates) ? json.crates : []
			for (const item of crates) {
				const name = asString(item.name)
				if (name) names.push(name)
			}
			if (crates.length < 100 || !json.meta?.next_page) break
		}
		return unique(names)
	}

	async #metadata(name: string): Promise<NonNullable<CratesPackage['metadata']>> {
		const json = await this.#fetchJson<{ crate?: RawCrate; versions?: unknown[] }>(
			`${CRATES_API_URL}/crates/${encodeURIComponent(name)}`,
		)
		const crate = json.crate
		if (!crate) throw new Error(`crate "${name}" not found`)
		const keywords = Array.isArray(crate.keywords)
			? crate.keywords.filter((item): item is string => typeof item === 'string')
			: undefined
		const categories = Array.isArray(crate.categories)
			? crate.categories.filter((item): item is string => typeof item === 'string')
			: undefined
		return {
			name: asString(crate.name) ?? name,
			description: asString(crate.description),
			downloads: asNumber(crate.downloads),
			recentDownloads: typeof crate.recent_downloads === 'number' ? crate.recent_downloads : undefined,
			maxVersion: asString(crate.max_version),
			maxStableVersion: asString(crate.max_stable_version),
			newestVersion: asString(crate.newest_version),
			createdAt: asString(crate.created_at),
			updatedAt: asString(crate.updated_at),
			homepage: asString(crate.homepage),
			repository: asString(crate.repository),
			documentation: asString(crate.documentation),
			keywords: keywords?.length ? keywords : undefined,
			categories: categories?.length ? categories : undefined,
			versionsCount: Array.isArray(json.versions) ? json.versions.length : undefined,
		}
	}

	async #collectCrate(name: string): Promise<CratesPackage> {
		const result: CratesPackage = { name }
		try {
			result.metadata = await this.#metadata(name)
		} catch (error) {
			this.#reportError('metadata', name, error)
		}
		return result
	}

	/**
	 * Collect crate metadata and download statistics.
	 *
	 * @returns {Promise<CratesData>} Normalized crates.io data.
	 */
	async get(): Promise<CratesData> {
		this.#errors = []
		const explicit = unique(this.#data.crates)
		const discovered: string[] = []
		const maxPages = Math.max(1, Math.floor(this.#data.maxSearchPages ?? 2))
		for (const query of unique(this.#data.search)) {
			try {
				discovered.push(...(await this.#search(query, maxPages)))
			} catch (error) {
				this.#reportError('search', query, error)
			}
		}
		const names = unique([...explicit, ...discovered])
		const concurrency = Math.max(1, Math.floor(this.#data.concurrency ?? 4))
		const entries = await mapWithConcurrency(
			names,
			concurrency,
			async name => [name, await this.#collectCrate(name)] as const,
		)
		const packages = Object.fromEntries(entries) as Record<string, CratesPackage>
		const downloads = (name: string) => packages[name]?.metadata?.downloads ?? 0
		const ranking = Object.keys(packages)
			.map(name => ({ name, downloads: downloads(name) }))
			.sort((a, b) => b.downloads - a.downloads || a.name.localeCompare(b.name))
		const values = Object.values(packages)
		return {
			packages,
			aggregates: {
				totalPackages: values.length,
				totalDownloads: values.reduce((total, item) => total + (item.metadata?.downloads ?? 0), 0),
				totalRecentDownloads: values.reduce((total, item) => total + (item.metadata?.recentDownloads ?? 0), 0),
				ranking,
			},
			errors: [...this.#errors],
		}
	}
}
