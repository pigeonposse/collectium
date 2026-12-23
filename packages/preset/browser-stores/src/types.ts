import type { CollectiumConfig } from '@collectium/core'

export type BrowserStore = 'firefox' | 'chrome' | 'edge' | 'safari' | 'opera'

export type BrowserStoreDownloadsKind = 'exact' | 'range' | 'estimate' | 'unavailable'

export type BrowserStoreSeriesKind = 'release-history' | 'usage'

export type BrowserStoreTarget = {
	/** Store to query. */
	store: BrowserStore
	/** Store-specific identifier (Firefox slug/GUID, Chrome/Edge ID, App Store ID or Opera slug). */
	id: string
	/** Optional listing slug. Used in URLs when the store supports slug + id pairs. */
	slug?: string
}

export type BrowserStoreSeriesPoint = {
	/** ISO date of the data point. */
	date: string
	/** Reported users for the point when available. */
	users?: number
	/** Reported downloads for the point when available. */
	downloads?: number
	/** Version associated with a release-history point. */
	version?: string
}

export type BrowserStoreExtension = {
	store: BrowserStore
	id: string
	slug: string
	name: string
	url: string
	developer?: string
	description?: string
	icon?: string
	categories?: string[]
	rating?: number
	ratingsCount?: number
	reviewsCount?: number
	version?: string
	updatedAt?: string
	price?: number
	/** Current users as reported by the store (number or textual range such as `10,000+`). */
	users?: number | string
	/** Cumulative downloads when exposed by the store. */
	downloads?: number
	downloadsKind?: BrowserStoreDownloadsKind
	/** Downloads in the last week when the store reports a rolling window instead of a total. */
	weeklyDownloads?: number
	manifestVersion?: number
	permissions?: string[]
	hostPermissions?: string[]
	compatibleBrowsers?: string[]
	featured?: boolean
	/** URL of the API endpoint or HTML listing used as data source. */
	sourceUrl: string
	fetchedAt: string
	/** Optional series points when `includeSeries` is enabled and a source is available. */
	series?: BrowserStoreSeriesPoint[]
	seriesKind?: BrowserStoreSeriesKind
}

export type BrowserStoresError = {
	store: BrowserStore
	id: string
	sourceUrl?: string
	message: string
}

export type BrowserStoresData = {
	extensions: BrowserStoreExtension[]
	errors: BrowserStoresError[]
}

export type BrowserStoreAdapterPayload = Omit<BrowserStoreExtension, 'store' | 'id' | 'sourceUrl' | 'fetchedAt'> & {
	sourceUrl?: string
}

export type BrowserStoreAdapterContext = {
	locale: string
	country: string
	includeSeries: boolean
	fetchedAt: string
	/** Shared retry/cache-aware JSON request helper. */
	getJson: <T>(url: string) => Promise<T>
	/** Shared retry/cache-aware HTML/text request helper. */
	getText: (url: string) => Promise<string>
}

export type BrowserStoreAdapter = (
	target: BrowserStoreTarget,
	context: BrowserStoreAdapterContext,
) => Promise<BrowserStoreAdapterPayload>

export type BrowserStoresPresetData = {
	/**
	 * Extensions to query. Each item targets a store and uses its store-specific identifier.
	 */
	extensions?: BrowserStoreTarget[]
	/**
	 * Maximum number of extensions processed concurrently.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Include available historical points. Firefox AMO adds public release history.
	 *
	 * @default false
	 */
	includeSeries?: boolean
	/**
	 * Locale used by store APIs and pages.
	 *
	 * @default 'en-US'
	 */
	locale?: string
	/**
	 * Country used by Safari/App Store lookup.
	 *
	 * @default 'us'
	 */
	country?: string
	/**
	 * Advanced: replace built-in adapters for a store (for official feeds or custom sources).
	 */
	adapters?: Partial<Record<BrowserStore, BrowserStoreAdapter>>
}

export type BrowserStoresCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
