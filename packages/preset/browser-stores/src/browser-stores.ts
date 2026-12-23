import { fetchWithRetry } from '@collectium/core'

import { collectChrome } from './adapters/chrome'
import { collectEdge } from './adapters/edge'
import { collectFirefox } from './adapters/firefox'
import { collectOpera } from './adapters/opera'
import { collectSafari } from './adapters/safari'

import type { CollectiumConfig } from '@collectium/core'
import type {
	BrowserStore,
	BrowserStoreAdapter,
	BrowserStoreExtension,
	BrowserStoresCollectorOptions,
	BrowserStoresData,
	BrowserStoresError,
	BrowserStoresPresetData,
	BrowserStoreTarget,
} from './types'

export const BROWSER_STORES = ['firefox', 'chrome', 'edge', 'safari', 'opera'] as const

const USER_AGENT =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Collectium (+https://collectium.pigeonposse.com)'

export const DEFAULT_ADAPTERS: Record<BrowserStore, BrowserStoreAdapter> = {
	firefox: collectFirefox,
	chrome: collectChrome,
	edge: collectEdge,
	safari: collectSafari,
	opera: collectOpera,
}

const normalizeConcurrency = (value: number | undefined) => {
	if (value === undefined || !Number.isFinite(value)) return 4
	return Math.max(1, Math.floor(value))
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

const dedupeTargets = (targets: BrowserStoreTarget[] | undefined): BrowserStoreTarget[] => {
	const seen = new Set<string>()
	const output: BrowserStoreTarget[] = []
	for (const target of targets ?? []) {
		if (!target || typeof target.store !== 'string' || typeof target.id !== 'string') continue
		const store = target.store
		const id = target.id.trim()
		if (!id || !BROWSER_STORES.includes(store)) continue
		const key = `${store}:${id.toLowerCase()}`
		if (seen.has(key)) continue
		seen.add(key)
		output.push({ ...target, store, id })
	}
	return output
}

type CollectedTarget =
	{ extension: BrowserStoreExtension; error?: never } | { extension?: never; error: BrowserStoresError }

/**
 * Multi-store collector for browser extension metrics.
 *
 * Each store uses its public API when available (Firefox AMO, Safari/App Store)
 * and a best-effort HTML adapter otherwise (Chrome Web Store, Edge Add-ons,
 * Opera Add-ons). Adapters can be replaced per store through `adapters`.
 */
export class BrowserStoresCollector {
	#data: BrowserStoresPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: string }>()
	#adapters: Record<BrowserStore, BrowserStoreAdapter>

	constructor(data: BrowserStoresPresetData, opts: BrowserStoresCollectorOptions = {}) {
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

	async #fetchText(url: string, accept: string): Promise<string> {
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(url)
			if (cached && cached.expires > Date.now()) return cached.value
		}
		const response = await fetchWithRetry(
			url,
			{
				headers: {
					accept,
					'accept-language': this.#data.locale ?? 'en-US',
					'user-agent': USER_AGENT,
				},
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
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value: text })
		return text
	}

	async #getJson<T>(url: string): Promise<T> {
		const text = await this.#fetchText(url, 'application/json')
		try {
			return JSON.parse(text) as T
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			throw new Error(`Invalid JSON response from ${url}: ${message}`)
		}
	}

	async #getText(url: string): Promise<string> {
		return await this.#fetchText(url, 'text/html,application/xhtml+xml')
	}

	async #collectTarget(target: BrowserStoreTarget, fetchedAt: string): Promise<BrowserStoreExtension> {
		const adapter = this.#adapters[target.store]
		const payload = await adapter(target, {
			locale: this.#data.locale ?? 'en-US',
			country: this.#data.country ?? 'us',
			includeSeries: this.#data.includeSeries ?? false,
			fetchedAt,
			getJson: this.#getJson.bind(this),
			getText: this.#getText.bind(this),
		})
		return {
			...payload,
			store: target.store,
			id: target.id,
			slug: payload.slug || target.slug || target.id,
			sourceUrl: payload.sourceUrl ?? payload.url,
			fetchedAt,
		}
	}

	async #collectOne(target: BrowserStoreTarget, fetchedAt: string): Promise<CollectedTarget> {
		try {
			const extension = await this.#collectTarget(target, fetchedAt)
			return { extension }
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error)
			if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
			if (!this.#config.skipWarn) {
				console.warn(`[collectium/browser-stores] ${target.store}/${target.id}: ${message}`)
			}
			return { error: { store: target.store, id: target.id, message } }
		}
	}

	/**
	 * Collect metadata from all configured browser extension stores.
	 *
	 * @returns {Promise<BrowserStoresData>} Normalized extensions and per-target errors.
	 */
	async get(): Promise<BrowserStoresData> {
		const targets = dedupeTargets(this.#data.extensions)
		const concurrency = normalizeConcurrency(this.#data.concurrency)
		const fetchedAt = new Date().toISOString()
		const results = await mapWithConcurrency(targets, concurrency, target => this.#collectOne(target, fetchedAt))
		const extensions = results
			.map(result => result.extension)
			.filter((extension): extension is BrowserStoreExtension => Boolean(extension))
		const errors = results
			.map(result => result.error)
			.filter((error): error is BrowserStoresError => Boolean(error))
		return { extensions, errors }
	}
}
