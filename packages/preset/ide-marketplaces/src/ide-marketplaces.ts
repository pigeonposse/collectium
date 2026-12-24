import { fetchWithRetry } from '@collectium/core'

import { collectJetbrains } from './adapters/jetbrains'
import { collectOpenVsx } from './adapters/openvsx'
import { collectVscode } from './adapters/vscode'

import type { CollectiumConfig } from '@collectium/core'
import type {
	IdeMarketplace,
	IdeMarketplaceAdapter,
	IdeMarketplaceAdapterContext,
	IdeMarketplaceExtension,
	IdeMarketplacesCollectorOptions,
	IdeMarketplacesData,
	IdeMarketplacesError,
	IdeMarketplacesPresetData,
	IdeMarketplaceTarget,
} from './types'

export const IDE_MARKETPLACES = ['vscode', 'openvsx', 'jetbrains'] as const

const USER_AGENT =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Collectium (+https://collectium.pigeonposse.com)'

export const DEFAULT_ADAPTERS: Record<IdeMarketplace, IdeMarketplaceAdapter> = {
	vscode: collectVscode,
	openvsx: collectOpenVsx,
	jetbrains: collectJetbrains,
}

const normalizeConcurrency = (value: number | undefined) => {
	if (value === undefined || !Number.isFinite(value)) return 4
	return Math.max(1, Math.floor(value))
}

const normalizeSeriesLimit = (value: number | undefined) => {
	if (value === undefined || !Number.isFinite(value)) return 25
	return Math.min(100, Math.max(1, Math.floor(value)))
}

const mapWithConcurrency = async <T, R>(
	items: T[],
	limit: number,
	fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> => {
	const results: R[] = []
	let nextIndex = 0
	const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
		while (true) {
			const current = nextIndex++
			if (current >= items.length) return
			results[current] = await fn(items[current] as T, current)
		}
	})
	await Promise.all(workers)
	return results
}

const dedupeTargets = (targets: IdeMarketplaceTarget[] | undefined): IdeMarketplaceTarget[] => {
	const seen = new Set<string>()
	const output: IdeMarketplaceTarget[] = []
	for (const target of targets ?? []) {
		if (!target || typeof target.store !== 'string' || typeof target.id !== 'string') continue
		const store = target.store
		const id = target.id.trim()
		if (!id || !IDE_MARKETPLACES.includes(store)) continue
		const key = `${store}:${id.toLowerCase()}`
		if (seen.has(key)) continue
		seen.add(key)
		output.push({ store, id })
	}
	return output
}

type CollectedTarget =
	{ extension: IdeMarketplaceExtension; error?: never } | { extension?: never; error: IdeMarketplacesError }

type RequestBody = {
	body?: string
	headers?: Record<string, string>
}

/**
 * Multi-marketplace collector for IDE extension metrics.
 *
 * Uses the public VS Code Marketplace gallery endpoint (best-effort, non-official),
 * the documented Open VSX REST API and the public JetBrains Marketplace API.
 * Adapters can be replaced per marketplace through `adapters`.
 */
export class IdeMarketplacesCollector {
	#data: IdeMarketplacesPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: string }>()
	#adapters: Record<IdeMarketplace, IdeMarketplaceAdapter>

	constructor(data: IdeMarketplacesPresetData, opts: IdeMarketplacesCollectorOptions = {}) {
		this.#data = data
		this.#initialConfig = opts.config ?? {}
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig }
		this.#fetchImpl = opts.fetchImpl
		this.#adapters = { ...DEFAULT_ADAPTERS, ...data.adapters }
	}

	setConfig(config?: CollectiumConfig) {
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig, ...config }
	}

	clearCache() {
		this.#cache.clear()
	}

	async #fetchText(url: string, accept: string, cacheKey: string, request: RequestBody = {}): Promise<string> {
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(cacheKey)
			if (cached && cached.expires > Date.now()) return cached.value
		}
		const headers: Record<string, string> = {
			accept,
			'accept-language': this.#data.locale ?? 'en-US',
			'user-agent': USER_AGENT,
			...request.headers,
		}
		if (request.body !== undefined) headers['content-type'] = 'application/json'
		const response = await fetchWithRetry(
			url,
			{
				method: request.body === undefined ? 'GET' : 'POST',
				headers,
				body: request.body,
			},
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`Request failed with status ${response.status}: ${url}`)
		const text = await response.text()
		if (cacheTtl > 0) this.#cache.set(cacheKey, { expires: Date.now() + cacheTtl, value: text })
		return text
	}

	async #getJson<T>(url: string): Promise<T> {
		const text = await this.#fetchText(url, 'application/json', `GET:${url}`)
		try {
			return JSON.parse(text) as T
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			throw new Error(`Invalid JSON response from ${url}: ${message}`)
		}
	}

	async #postJson<T>(url: string, body: unknown, headers?: Record<string, string>): Promise<T> {
		const serialized = JSON.stringify(body)
		const cacheKey = `POST:${url}:${JSON.stringify(headers ?? {})}:${serialized}`
		const text = await this.#fetchText(url, 'application/json', cacheKey, { body: serialized, headers })
		try {
			return JSON.parse(text) as T
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			throw new Error(`Invalid JSON response from ${url}: ${message}`)
		}
	}

	async #collectTarget(target: IdeMarketplaceTarget, fetchedAt: string): Promise<IdeMarketplaceExtension> {
		const adapter = this.#adapters[target.store]
		const context: IdeMarketplaceAdapterContext = {
			locale: this.#data.locale ?? 'en-US',
			includeSeries: this.#data.includeSeries ?? false,
			seriesLimit: normalizeSeriesLimit(this.#data.seriesLimit),
			fetchedAt,
			getJson: this.#getJson.bind(this),
			postJson: this.#postJson.bind(this),
		}
		const payload = await adapter(target, context)
		return {
			...payload,
			store: target.store,
			id: target.id,
			slug: payload.slug || target.id,
			sourceUrl: payload.sourceUrl ?? payload.url,
			fetchedAt,
		}
	}

	async #collectOne(target: IdeMarketplaceTarget, fetchedAt: string): Promise<CollectedTarget> {
		try {
			const extension = await this.#collectTarget(target, fetchedAt)
			return { extension }
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
			if (!this.#config.skipWarn) {
				console.warn(`[collectium/ide-marketplaces] ${target.store}/${target.id}: ${message}`)
			}
			return {
				error: {
					store: target.store,
					id: target.id,
					message,
				},
			}
		}
	}

	/**
	 * Collect metadata from all configured IDE marketplaces.
	 *
	 * @returns {Promise<IdeMarketplacesData>} Normalized extensions and per-target errors.
	 */
	async get(): Promise<IdeMarketplacesData> {
		const targets = dedupeTargets(this.#data.extensions)
		const concurrency = normalizeConcurrency(this.#data.concurrency)
		const fetchedAt = new Date().toISOString()
		const results = await mapWithConcurrency(targets, concurrency, target => this.#collectOne(target, fetchedAt))
		const extensions = results
			.map(result => result.extension)
			.filter((extension): extension is IdeMarketplaceExtension => Boolean(extension))
		const errors = results
			.map(result => result.error)
			.filter((error): error is IdeMarketplacesError => Boolean(error))
		return { extensions, errors }
	}
}
