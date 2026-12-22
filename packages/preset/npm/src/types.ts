import type { CollectiumConfig } from '@collectium/core'

export type NpmPeriod = 'last-day' | 'last-week' | 'last-month'

export type NpmDateRange = {
	start: string
	end: string
}

export type NpmPresetData = {
	/**
	 * Custom collector ID. Defaults to `npm`.
	 */
	id?: string
	/**
	 * NPM usernames used to discover packages with `maintainer:<user>`.
	 */
	users?: string[]
	/**
	 * NPM scopes (with or without `@`) used to discover scoped packages.
	 */
	scopes?: string[]
	/**
	 * Explicit list of package names to collect. Useful when search is incomplete.
	 */
	packages?: string[]
	/**
	 * Download period used for point stats and user/scope aggregates.
	 *
	 * @default 'last-month'
	 */
	period?: NpmPeriod
	/**
	 * Include a daily download series for each package.
	 *
	 * @default false
	 */
	includeSeries?: boolean
	/**
	 * Date range for the download series (`YYYY-MM-DD`). Defaults to the period length
	 * ending today (UTC).
	 */
	seriesRange?: NpmDateRange
	/**
	 * Calculate accumulated downloads from publication date (or `totalRange.start`).
	 *
	 * @default false
	 */
	includeTotals?: boolean
	/**
	 * Optional explicit range for accumulated totals. When `start` is omitted, the
	 * package publication date is used.
	 */
	totalRange?: Partial<NpmDateRange>
	/**
	 * Maximum concurrent package requests.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Maximum pages of 250 results fetched per maintainer search.
	 *
	 * @default 4
	 */
	maxSearchPages?: number
}

export type NpmRepository = {
	type?: string
	url?: string
	directory?: string
}

export type NpmMaintainer = {
	name?: string
	email?: string
	username?: string
}

export type NpmAuthor =
	| string
	| {
			name?: string
			email?: string
			url?: string
	  }

export type NpmPackageMetadata = {
	name: string
	version?: string
	description?: string
	license?: string
	homepage?: string
	repository?: NpmRepository
	keywords?: string[]
	maintainers?: NpmMaintainer[]
	author?: NpmAuthor
	deprecated?: boolean | string
	publishedAt?: string
	createdAt?: string
	modifiedAt?: string
	versionsCount?: number
	distTags?: Record<string, string>
	registryUrl: string
}

export type NpmSeriesPoint = {
	day: string
	downloads: number
}

export type NpmPackageDownloads = {
	period: NpmPeriod
	periodDownloads?: number
	periodStart?: string
	periodEnd?: string
	series?: NpmSeriesPoint[]
	seriesDownloads?: number
	totalDownloads?: number
	totalStart?: string
	totalEnd?: string
}

export type NpmPackageData = {
	name: string
	metadata?: NpmPackageMetadata
	downloads?: NpmPackageDownloads
}

export type NpmErrorSource = 'metadata' | 'downloads' | 'series' | 'total' | 'search' | 'scope'

export type NpmError = {
	source: NpmErrorSource
	target?: string
	message: string
}

export type NpmAggregateGroup = {
	packages: string[]
	downloads: number
}

export type NpmData = {
	packages: Record<string, NpmPackageData>
	aggregates: {
		totalPackages: number
		totalDownloads: number
		ranking: {
			name: string
			downloads: number
		}[]
		series?: NpmSeriesPoint[]
		users: Record<string, NpmAggregateGroup>
		scopes: Record<string, NpmAggregateGroup>
	}
	errors: NpmError[]
}

export type NpmCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
