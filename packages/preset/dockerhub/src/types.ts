import type { CollectiumConfig } from '@collectium/core'

export type DockerHubTag = {
	name: string
	lastUpdated?: string
	digest?: string
	fullSize?: number
	compressedSize?: number
	status?: string
}

export type DockerHubRepository = {
	namespace: string
	name: string
	fullName: string
	url: string
	description?: string
	isPrivate?: boolean
	status?: string
	starCount: number
	pullCount: number
	lastUpdated?: string
	dateRegistered?: string
	categories?: string[]
	tags?: DockerHubTag[]
}

export type DockerHubErrorSource = 'repository' | 'tags' | 'namespace'

export type DockerHubError = {
	source: DockerHubErrorSource
	target?: string
	message: string
}

export type DockerHubNamespaceAggregate = {
	repositories: string[]
	pulls: number
	stars: number
}

export type DockerHubData = {
	repositories: Record<string, DockerHubRepository>
	aggregates: {
		totalRepositories: number
		totalPulls: number
		totalStars: number
		namespaces: Record<string, DockerHubNamespaceAggregate>
	}
	errors: DockerHubError[]
}

export type DockerHubPresetData = {
	/**
	 * Docker Hub namespaces (users or organizations) to discover repositories from.
	 */
	namespaces?: string[]
	/**
	 * Explicit repositories in `namespace/name` format (or bare `name` for `library`).
	 */
	repositories?: string[]
	/**
	 * Include repository tags.
	 *
	 * @default false
	 */
	includeTags?: boolean
	/**
	 * Maximum tags collected per repository.
	 *
	 * @default 25
	 */
	maxTags?: number
	/**
	 * Maximum listing pages fetched per namespace/tags call.
	 *
	 * @default 10
	 */
	maxPages?: number
	/**
	 * Maximum concurrent repository requests.
	 *
	 * @default 4
	 */
	concurrency?: number
	/**
	 * Optional Docker Hub JWT/PAT token for authenticated/private requests.
	 */
	token?: string
}

export type DockerHubCollectorOptions = {
	config?: CollectiumConfig
	fetchImpl?: typeof fetch
}
