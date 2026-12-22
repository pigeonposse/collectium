import type { CollectiumConfig, SchemaFn } from '@collectium/core'

export type GiteaContentKey =
	| 'config'
	| 'package'
	| 'readme'
	| 'composer'
	| 'security'
	| 'contributing'
	| 'support'
	| 'codeOfConduct'
	| 'logo'
	| 'banner'

export type GiteaContentToggle = Partial<Record<GiteaContentKey, boolean>>
export type GiteaContentInputs = Partial<Record<GiteaContentKey, string | string[]>>
export type GiteaConfigMode = 'strict' | 'loose'

export type GiteaRepoSource = 'auto' | 'authenticated' | 'user' | 'org'

export type GiteaContentEntry = {
	input: string | string[]
	schema?: SchemaFn
}

export type GiteaRepo = {
	id: string
	fullName: string
	owner: string
	url: string
	desc?: string
	homepage?: string
	isPrivate: boolean
	isArchived: boolean
	isFork: boolean
	isEmpty: boolean
	isMirror: boolean
	stars: number
	watchers: number
	forks: number
	issues: number
	openPullRequests: number
	releasesCount: number
	size?: number
	language?: string
	tags?: string[]
	createdAt?: string
	updatedAt?: string
	pushedAt?: string
	defaultBranch?: string
	content?: Record<
		string,
		{
			url: string
			content?: unknown
		}
	>
	releases?: {
		url: string
		tag: string
		name: string
		body?: string
		isDraft: boolean
		isPrerelease: boolean
		createdAt?: string
		publishedAt?: string
		assets?: {
			name: string
			id: number
			size: number
			downloadURL?: string
			downloads: number
			createdAt?: string
		}[]
	}[]
}

export type GiteaRepoMeta = Omit<GiteaRepo, 'content' | 'releases'>

export type GiteaUser = {
	id: string
	avatar?: string
	email?: string
	name?: string
	description?: string
	website?: string
	location?: string
	followers?: number
	following?: number
	isAdmin?: boolean
	createdAt?: string
}

export type GiteaPresetData = {
	/**
	 * Base URL of the Gitea instance (for example `https://gitea.com` or `https://git.example.com/gitea`).
	 */
	url: string
	/**
	 * Gitea user or organization login.
	 */
	user: string
	/**
	 * Gitea access token. Recommended for private repositories and higher rate limits.
	 */
	token?: string
	/**
	 * @default 'user'
	 */
	userType?: 'user' | 'org'
	/**
	 * Repository listing source.
	 *
	 * @default 'auto'
	 */
	repoSource?: GiteaRepoSource
	/**
	 * Visibility filter.
	 *
	 * @default 'all'
	 */
	visibility?: 'public' | 'all'
	/**
	 * Repository name glob patterns (supports `!` exclusions).
	 *
	 * @default ['*']
	 */
	repos?: string[]
	/**
	 * Maximum repository listing pages (50 repositories per page).
	 *
	 * @default 10
	 */
	maxPages?: number
	/**
	 * Include fork repositories.
	 *
	 * @default true
	 */
	includeForks?: boolean
	/**
	 * Include archived repositories.
	 *
	 * @default true
	 */
	includeArchived?: boolean
	/**
	 * Exclude repositories by `owner/name`.
	 */
	excludeRepos?: string[]
	/**
	 * Fixed branch for content reads.
	 *
	 * @default 'main'
	 */
	branch?: string
	/**
	 * `fixed` uses `branch`; `repository` uses each repository's `default_branch`.
	 *
	 * @default 'fixed'
	 */
	branchMode?: 'fixed' | 'repository'
	/**
	 * Fetch releases (`true` / `'no-assets'`) or skip them (`false`).
	 *
	 * @default false
	 */
	releases?: boolean | 'no-assets'
	/**
	 * Enable/disable content files fetched from each repository.
	 */
	content?: GiteaContentToggle
	/**
	 * Override candidate paths per content key.
	 */
	contentInputs?: GiteaContentInputs
	/**
	 * Repository config file path(s).
	 */
	configPath?: string[]
	/**
	 * Extra allowed project types for the config schema.
	 */
	customType?: string[]
	/**
	 * Config schema mode.
	 *
	 * @default 'strict'
	 */
	configMode?: GiteaConfigMode
	/**
	 * Custom schema for repository config files.
	 */
	configSchema?: SchemaFn
	/**
	 * Fetch user/org profile metadata.
	 *
	 * @default true
	 */
	includeUser?: boolean
	/**
	 * Hooks for repository content/lifecycle.
	 */
	hook?: {
		onContent?: (params: {
			opts: GiteaPresetData
			id: string
			path: string
			url: string | undefined
			content: unknown
		}) => unknown | Promise<unknown>
		filterRepo?: (params: { repo: GiteaRepoMeta; opts: GiteaPresetData }) => boolean | Promise<boolean>
		afterRepo?: (params: {
			opts: GiteaPresetData
			data: GiteaRepo
		}) => GiteaRepo | false | undefined | Promise<GiteaRepo | false | undefined>
	}
	/**
	 * Extra request headers.
	 */
	requestHeaders?: Record<string, string>
	/**
	 * Optional fetch implementation (tests/custom transports).
	 */
	fetchImpl?: typeof fetch
}

export type GiteaCollectorConfig = CollectiumConfig

export type GiteaPresetResult = {
	repos: GiteaRepo[]
	user?: GiteaUser
	url: string
}

export type GiteaCollectorOptions = {
	config?: GiteaCollectorConfig
	fetchImpl?: typeof fetch
}
