import type { CollectiumConfig } from '@collectium/core'

export type PyPiPackage = {
	name: string
	metadata?: {
		name: string
		version?: string
		summary?: string
		description?: string
		author?: string
		authorEmail?: string
		maintainer?: string
		homePage?: string
		packageUrl?: string
		projectUrl?: string
		projectUrls?: Record<string, string>
		license?: string
		keywords?: string
		requiresPython?: string
		classifiers?: string[]
		versionsCount?: number
		publishedAt?: string
	}
	downloads?: {
		lastDay?: number
		lastWeek?: number
		lastMonth?: number
	}
}

export type PyPiErrorSource = 'metadata' | 'downloads'

export type PyPiError = {
	source: PyPiErrorSource
	target?: string
	message: string
}

export type PyPiData = {
	packages: Record<string, PyPiPackage>
	aggregates: {
		totalPackages: number
		totalDownloads: number
		ranking: { name: string; downloads: number }[]
	}
	errors: PyPiError[]
}

export type PyPiPresetData = {
	/**
	 * Explicit PyPI project names.
	 */
	packages?: string[]
	/**
	 * Fetch download statistics from pypistats.org.
	 *
	 * @default true
	 */
	includeDownloads?: boolean
	/**
	 * Maximum concurrent package requests.
	 *
	 * @default 4
	 */
	concurrency?: number
}

export type PyPiCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
