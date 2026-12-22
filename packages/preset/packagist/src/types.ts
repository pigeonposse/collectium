import type { CollectiumConfig } from '@collectium/core'

export type PackagistAuthor = {
	name?: string
	email?: string
	homepage?: string
	role?: string
}

export type PackagistPackage = {
	name: string
	metadata?: {
		name: string
		description?: string
		type?: string
		license?: string[]
		homepage?: string
		repository?: string
		keywords?: string[]
		authors?: PackagistAuthor[]
		versionsCount?: number
		latestVersion?: string
		publishedAt?: string
		abandoned?: boolean | string
	}
	downloads?: {
		total?: number
		monthly?: number
		daily?: number
	}
}

export type PackagistErrorSource = 'metadata' | 'downloads' | 'search'

export type PackagistError = {
	source: PackagistErrorSource
	target?: string
	message: string
}

export type PackagistData = {
	packages: Record<string, PackagistPackage>
	aggregates: {
		totalPackages: number
		totalDownloads: number
		totalMonthlyDownloads: number
		totalDailyDownloads: number
		ranking: { name: string; downloads: number }[]
	}
	errors: PackagistError[]
}

export type PackagistPresetData = {
	/**
	 * Explicit Composer package names (`vendor/package`).
	 */
	packages?: string[]
	/**
	 * Search queries used to discover packages through Packagist search.
	 */
	search?: string[]
	/**
	 * Maximum search result pages fetched per query.
	 *
	 * @default 2
	 */
	maxSearchPages?: number
	/**
	 * Maximum concurrent package requests.
	 *
	 * @default 4
	 */
	concurrency?: number
}

export type PackagistCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
