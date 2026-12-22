import type { CollectiumConfig } from '@collectium/core'

export type CratesPackage = {
	name: string
	metadata?: {
		name: string
		description?: string
		downloads: number
		recentDownloads?: number
		maxVersion?: string
		maxStableVersion?: string
		newestVersion?: string
		createdAt?: string
		updatedAt?: string
		homepage?: string
		repository?: string
		documentation?: string
		keywords?: string[]
		categories?: string[]
		versionsCount?: number
	}
}

export type CratesErrorSource = 'metadata' | 'search'

export type CratesError = {
	source: CratesErrorSource
	target?: string
	message: string
}

export type CratesData = {
	packages: Record<string, CratesPackage>
	aggregates: {
		totalPackages: number
		totalDownloads: number
		totalRecentDownloads: number
		ranking: { name: string; downloads: number }[]
	}
	errors: CratesError[]
}

export type CratesPresetData = {
	/**
	 * Explicit crate names.
	 */
	crates?: string[]
	/**
	 * Search queries used to discover crates through crates.io search.
	 */
	search?: string[]
	/**
	 * Maximum search result pages fetched per query.
	 *
	 * @default 2
	 */
	maxSearchPages?: number
	/**
	 * Maximum concurrent crate requests.
	 *
	 * @default 4
	 */
	concurrency?: number
}

export type CratesCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
