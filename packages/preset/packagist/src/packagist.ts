import { fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig } from '@collectium/core'
import type {
	PackagistCollectorOptions,
	PackagistData,
	PackagistError,
	PackagistErrorSource,
	PackagistPackage,
	PackagistPresetData,
} from './types'

export const PACKAGIST_REPO_URL = 'https://repo.packagist.org'
export const PACKAGIST_API_URL = 'https://packagist.org'

type RawAuthor = { name?: string; email?: string; homepage?: string; role?: string }
type RawVersion = {
	name?: string
	description?: string
	type?: string
	license?: string | string[]
	homepage?: string
	repository?: string | { url?: string }
	keywords?: string[]
	authors?: RawAuthor[]
	version?: string
	time?: string
	abandoned?: boolean | string
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
	value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined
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

/**
 * Collector for Packagist/Composer package metadata and download stats.
 */
export class PackagistCollector {
	#data: PackagistPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: PackagistError[] = []

	constructor(data: PackagistPresetData, opts: PackagistCollectorOptions = {}) {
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

	#reportError(source: PackagistErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/packagist] ${source}${target ? ` (${target})` : ''}: ${message}`)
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
			{ headers: { accept: 'application/json' } },
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`Packagist request failed with status ${response.status}: ${url}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #search(query: string, maxPages: number) {
		const names: string[] = []
		for (let page = 1; page <= maxPages; page++) {
			const json = await this.#fetchJson<{ results?: Array<{ name?: string }>; next?: string }>(
				`${PACKAGIST_API_URL}/search.json?q=${encodeURIComponent(query)}&per_page=100&page=${page}`,
			)
			const results = Array.isArray(json.results) ? json.results : []
			for (const result of results) {
				const name = asString(result.name)
				if (name) names.push(name.toLowerCase())
			}
			if (results.length < 100 || !json.next) break
		}
		return unique(names)
	}

	async #metadata(name: string): Promise<PackagistPackage['metadata'] | undefined> {
		const [vendor, pkg] = name.split('/')
		if (!vendor || !pkg) throw new Error(`Invalid package name "${name}". Expected "vendor/package"`)
		const json = await this.#fetchJson<{ packages?: Record<string, RawVersion[]> }>(
			`${PACKAGIST_REPO_URL}/p2/${encodeURIComponent(vendor)}/${encodeURIComponent(pkg)}.json`,
		)
		const versions = json.packages?.[name] ?? Object.values(json.packages ?? {})[0]
		if (!Array.isArray(versions) || versions.length === 0)
			throw new Error(`No versions found for package "${name}"`)
		const latest = versions[0]
		const license = Array.isArray(latest.license)
			? latest.license.filter((item): item is string => typeof item === 'string')
			: typeof latest.license === 'string'
				? [latest.license]
				: undefined
		const repositoryRaw = latest.repository
		const repository = typeof repositoryRaw === 'string' ? repositoryRaw : asString(asRecord(repositoryRaw)?.url)
		const keywords = Array.isArray(latest.keywords)
			? latest.keywords.filter((item): item is string => typeof item === 'string')
			: undefined
		const authors = Array.isArray(latest.authors)
			? latest.authors.map(author => ({
					name: asString(author.name),
					email: asString(author.email),
					homepage: asString(author.homepage),
					role: asString(author.role),
				}))
			: undefined
		return {
			name: asString(latest.name) ?? name,
			description: asString(latest.description),
			type: asString(latest.type),
			license: license?.length ? license : undefined,
			homepage: asString(latest.homepage),
			repository,
			keywords: keywords?.length ? keywords : undefined,
			authors: authors?.length ? authors : undefined,
			versionsCount: versions.length,
			latestVersion: asString(latest.version),
			publishedAt: asString(latest.time),
			abandoned:
				typeof latest.abandoned === 'string' || typeof latest.abandoned === 'boolean'
					? latest.abandoned
					: undefined,
		}
	}

	async #downloads(name: string) {
		const [vendor, pkg] = name.split('/')
		if (!vendor || !pkg) throw new Error(`Invalid package name "${name}". Expected "vendor/package"`)
		const json = await this.#fetchJson<{
			package?: { downloads?: { total?: number; monthly?: number; daily?: number } }
		}>(`${PACKAGIST_API_URL}/packages/${encodeURIComponent(vendor)}/${encodeURIComponent(pkg)}.json`)
		const downloads = json.package?.downloads
		if (!downloads) throw new Error(`Downloads not found for package "${name}"`)
		return {
			total: asNumber(downloads.total),
			monthly: asNumber(downloads.monthly),
			daily: asNumber(downloads.daily),
		}
	}

	async #collectPackage(name: string): Promise<PackagistPackage> {
		const result: PackagistPackage = { name }
		try {
			result.metadata = await this.#metadata(name)
		} catch (error) {
			this.#reportError('metadata', name, error)
		}
		try {
			result.downloads = await this.#downloads(name)
		} catch (error) {
			this.#reportError('downloads', name, error)
		}
		return result
	}

	/**
	 * Collect package metadata and download statistics.
	 *
	 * @returns {Promise<PackagistData>} Normalized Packagist data.
	 */
	async get(): Promise<PackagistData> {
		this.#errors = []
		const explicit = unique(this.#data.packages).map(name => name.toLowerCase())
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
			async name => [name, await this.#collectPackage(name)] as const,
		)
		const packages = Object.fromEntries(entries) as Record<string, PackagistPackage>
		const docs = (name: string) => packages[name]?.downloads?.total ?? 0
		const ranking = Object.keys(packages)
			.map(name => ({ name, downloads: docs(name) }))
			.sort((a, b) => b.downloads - a.downloads || a.name.localeCompare(b.name))
		const values = Object.values(packages)
		return {
			packages,
			aggregates: {
				totalPackages: values.length,
				totalDownloads: values.reduce((total, pkg) => total + (pkg.downloads?.total ?? 0), 0),
				totalMonthlyDownloads: values.reduce((total, pkg) => total + (pkg.downloads?.monthly ?? 0), 0),
				totalDailyDownloads: values.reduce((total, pkg) => total + (pkg.downloads?.daily ?? 0), 0),
				ranking,
			},
			errors: [...this.#errors],
		}
	}
}
