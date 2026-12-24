import type { CollectiumConfig } from '@collectium/core'

export type IdeMarketplace = 'vscode' | 'openvsx' | 'jetbrains'

export type IdeMarketplaceDownloadsKind = 'exact' | 'range' | 'estimate' | 'unavailable'

export type IdeMarketplaceSeriesKind = 'release-history' | 'usage'

export type IdeMarketplaceTarget = {
	/** Marketplace to query. */
	store: IdeMarketplace
	/**
	 * Marketplace-specific identifier.
	 *
	 * - `vscode` and `openvsx`: `publisher.name` (or `publisher/name`).
	 * - `jetbrains`: numeric plugin id or plugin `xmlId`.
	 */
	id: string
}

export type IdeMarketplaceSeriesPoint = {
	/** ISO date of the release data point. */
	date: string
	/** Version associated with the release-history point. */
	version?: string
	/** Reported downloads for the point when available. */
	downloads?: number
	/** Reported installs for the point when available. */
	installs?: number
	/** Release channel when the marketplace exposes one (for example JetBrains EAP/stable). */
	channel?: string
}

export type IdeMarketplaceExtension = {
	store: IdeMarketplace
	id: string
	slug: string
	name: string
	url: string
	publisher?: string
	publisherVerified?: boolean
	description?: string
	icon?: string
	categories?: string[]
	tags?: string[]
	rating?: number
	ratingsCount?: number
	reviewsCount?: number
	version?: string
	updatedAt?: string
	releasedAt?: string
	price?: number
	pricingModel?: string
	license?: string
	repository?: string
	homepage?: string
	/**
	 * Current install counter reported by the marketplace. This is **not** a
	 * count of unique users and is kept separate from `downloads`.
	 */
	installs?: number
	/** Download counter reported by the marketplace when available. */
	downloads?: number
	downloadsKind?: IdeMarketplaceDownloadsKind
	/**
	 * Source-provided trend signals. VS Code Marketplace reports relative
	 * trending ratios, not absolute counts.
	 */
	trendingDaily?: number
	trendingWeekly?: number
	trendingMonthly?: number
	dependencies?: string[]
	extensionPack?: string[]
	engines?: Record<string, string>
	compatibleWith?: Record<string, string>
	targetPlatforms?: string[]
	extensionKind?: string[]
	preRelease?: boolean
	family?: string
	/** URL of the API endpoint used as data source. */
	sourceUrl: string
	fetchedAt: string
	/** Optional release-history points when `includeSeries` is enabled. */
	series?: IdeMarketplaceSeriesPoint[]
	seriesKind?: IdeMarketplaceSeriesKind
}

export type IdeMarketplacesError = {
	store: IdeMarketplace
	id: string
	sourceUrl?: string
	message: string
}

export type IdeMarketplacesData = {
	extensions: IdeMarketplaceExtension[]
	errors: IdeMarketplacesError[]
}

export type IdeMarketplaceAdapterPayload = Omit<IdeMarketplaceExtension, 'store' | 'id' | 'sourceUrl' | 'fetchedAt'> & {
	sourceUrl?: string
}

export type IdeMarketplaceAdapterContext = {
	locale: string
	includeSeries: boolean
	seriesLimit: number
	fetchedAt: string
	/** Shared retry/cache-aware JSON GET helper. */
	getJson: <T>(url: string) => Promise<T>
	/** Shared retry/cache-aware JSON POST helper with optional request headers. */
	postJson: <T>(url: string, body: unknown, headers?: Record<string, string>) => Promise<T>
}

export type IdeMarketplaceAdapter = (
	target: IdeMarketplaceTarget,
	context: IdeMarketplaceAdapterContext,
) => Promise<IdeMarketplaceAdapterPayload>

export type IdeMarketplacesPresetData = {
	/**
	 * Extensions or plugins to query. Each item targets a marketplace and uses
	 * its marketplace-specific identifier.
	 */
	extensions?: IdeMarketplaceTarget[]
	/**
	 * Maximum number of entries processed concurrently.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Include available release-history points.
	 *
	 * @default false
	 */
	includeSeries?: boolean
	/**
	 * Maximum number of series points per entry, between `1` and `100`.
	 *
	 * @default 25
	 */
	seriesLimit?: number
	/**
	 * Locale used in request headers and marketplace endpoints.
	 *
	 * @default 'en-US'
	 */
	locale?: string
	/**
	 * Advanced: replace built-in adapters for a marketplace (for official feeds or custom sources).
	 */
	adapters?: Partial<Record<IdeMarketplace, IdeMarketplaceAdapter>>
}

export type IdeMarketplacesCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
