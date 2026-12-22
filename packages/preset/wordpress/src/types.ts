import type { CollectiumConfig } from '@collectium/core'

export type WordPressItemType = 'plugin' | 'theme'

export type WordPressItem = {
	type: WordPressItemType
	slug: string
	name?: string
	version?: string
	description?: string
	author?: string
	authorProfile?: string
	homepage?: string
	rating?: number
	numRatings?: number
	activeInstalls?: number
	downloads?: number
	lastUpdated?: string
	added?: string
	requires?: string
	requiresPhp?: string
	tested?: string
	tags?: string[]
	contributors?: string[]
	versionsCount?: number
	requiresPlugins?: string[]
	previewUrl?: string
	screenshotUrl?: string
	icons?: Record<string, string>
	banners?: Record<string, string>
	sections?: Record<string, string>
	url: string
	apiUrl: string
}

export type WordPressErrorSource = 'plugin' | 'theme' | 'author'

export type WordPressError = {
	source: WordPressErrorSource
	target?: string
	message: string
}

export type WordPressData = {
	plugins: Record<string, WordPressItem>
	themes: Record<string, WordPressItem>
	aggregates: {
		totalPlugins: number
		totalThemes: number
		totalDownloads: number
		totalActiveInstalls: number
		ranking: { type: WordPressItemType; slug: string; downloads: number; activeInstalls: number }[]
	}
	errors: WordPressError[]
}

export type WordPressPresetData = {
	/**
	 * Plugin slugs from WordPress.org.
	 */
	plugins?: string[]
	/**
	 * Theme slugs from WordPress.org.
	 */
	themes?: string[]
	/**
	 * Discover plugins by WordPress.org author username.
	 */
	authors?: string[]
	/**
	 * Maximum listing pages fetched per author.
	 *
	 * @default 4
	 */
	maxPages?: number
	/**
	 * Maximum concurrent item requests.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Include long HTML sections (description, installation, changelog, FAQ...).
	 *
	 * @default false
	 */
	includeSections?: boolean
}

export type WordPressCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
