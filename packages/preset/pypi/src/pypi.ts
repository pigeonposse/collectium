import { fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig } from '@collectium/core'
import type { PyPiCollectorOptions, PyPiData, PyPiError, PyPiErrorSource, PyPiPackage, PyPiPresetData } from './types'

export const PYPI_API_URL = 'https://pypi.org/pypi'
export const PYPI_STATS_URL = 'https://pypistats.org/api'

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

type RawPyPi = {
	info?: {
		name?: string
		version?: string
		summary?: string
		description?: string
		author?: string
		author_email?: string
		maintainer?: string
		home_page?: string
		package_url?: string
		project_url?: string
		project_urls?: Record<string, string | null>
		license?: string
		keywords?: string
		requires_python?: string
		classifiers?: string[]
	}
	urls?: Array<{ upload_time_iso_8601?: string; upload_time?: string }>
	releases?: Record<string, Array<{ upload_time_iso_8601?: string; upload_time?: string }>>
}

/**
 * Collector for PyPI package metadata and pypistats download statistics.
 */
export class PyPiCollector {
	#data: PyPiPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: PyPiError[] = []

	constructor(data: PyPiPresetData, opts: PyPiCollectorOptions = {}) {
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

	#reportError(source: PyPiErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/pypi] ${source}${target ? ` (${target})` : ''}: ${message}`)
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
		if (!response.ok) throw new Error(`PyPI request failed with status ${response.status}: ${url}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #metadata(name: string): Promise<NonNullable<PyPiPackage['metadata']>> {
		const json = await this.#fetchJson<RawPyPi>(`${PYPI_API_URL}/${encodeURIComponent(name)}/json`)
		const info = json.info
		if (!info) throw new Error(`PyPI metadata not found for "${name}"`)
		const projectUrls = info.project_urls
			? Object.fromEntries(
					Object.entries(info.project_urls).filter(
						(entry): entry is [string, string] => typeof entry[1] === 'string',
					),
				)
			: undefined
		const releases = json.releases ? Object.entries(json.releases) : []
		const latestFiles = json.urls || []
		const latestTime =
			latestFiles
				.map(file => asString(file.upload_time_iso_8601) ?? asString(file.upload_time))
				.filter((value): value is string => Boolean(value))
				.sort()
				.at(-1) ||
			releases
				.flatMap(([, files]) => files)
				.map(file => asString(file.upload_time_iso_8601) ?? asString(file.upload_time))
				.filter((value): value is string => Boolean(value))
				.sort()
				.at(-1)
		return {
			name: asString(info.name) ?? name,
			version: asString(info.version),
			summary: asString(info.summary),
			description: asString(info.description),
			author: asString(info.author),
			authorEmail: asString(info.author_email),
			maintainer: asString(info.maintainer),
			homePage: asString(info.home_page),
			packageUrl: asString(info.package_url),
			projectUrl: asString(info.project_url),
			projectUrls: projectUrls && Object.keys(projectUrls).length ? projectUrls : undefined,
			license: asString(info.license),
			keywords: asString(info.keywords),
			requiresPython: asString(info.requires_python),
			classifiers: Array.isArray(info.classifiers)
				? info.classifiers.filter((item): item is string => typeof item === 'string')
				: undefined,
			versionsCount: releases.length || undefined,
			publishedAt: latestTime,
		}
	}

	async #downloads(name: string) {
		const json = await this.#fetchJson<{
			data?: { last_day?: number; last_week?: number; last_month?: number }
		}>(`${PYPI_STATS_URL}/packages/${encodeURIComponent(name)}/recent`)
		const data = json.data
		if (!data) throw new Error(`PyPI downloads not found for "${name}"`)
		return {
			lastDay: asNumber(data.last_day),
			lastWeek: asNumber(data.last_week),
			lastMonth: asNumber(data.last_month),
		}
	}

	async #collectPackage(name: string): Promise<PyPiPackage> {
		const result: PyPiPackage = { name }
		try {
			result.metadata = await this.#metadata(name)
		} catch (error) {
			this.#reportError('metadata', name, error)
		}
		if (this.#data.includeDownloads !== false) {
			try {
				result.downloads = await this.#downloads(name)
			} catch (error) {
				this.#reportError('downloads', name, error)
			}
		}
		return result
	}

	/**
	 * Collect PyPI metadata and download statistics.
	 *
	 * @returns {Promise<PyPiData>} Normalized PyPI data.
	 */
	async get(): Promise<PyPiData> {
		this.#errors = []
		const names = unique(this.#data.packages)
		const concurrency = Math.max(1, Math.floor(this.#data.concurrency ?? 4))
		const entries = await mapWithConcurrency(
			names,
			concurrency,
			async name => [name, await this.#collectPackage(name)] as const,
		)
		const packages = Object.fromEntries(entries) as Record<string, PyPiPackage>
		const downloads = (name: string) => packages[name]?.downloads?.lastMonth ?? 0
		const ranking = Object.keys(packages)
			.map(name => ({ name, downloads: downloads(name) }))
			.sort((a, b) => b.downloads - a.downloads || a.name.localeCompare(b.name))
		const values = Object.values(packages)
		return {
			packages,
			aggregates: {
				totalPackages: values.length,
				totalDownloads: values.reduce((total, item) => total + (item.downloads?.lastMonth ?? 0), 0),
				ranking,
			},
			errors: [...this.#errors],
		}
	}
}
