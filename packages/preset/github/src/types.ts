import type { SchemaFn } from '@collectium/core'
import type { GitHubOpts } from './gh/_super/types'
import type { RepoRes } from './gh/repo/main'
import type { UserRes } from './gh/user/main'

export type GithubContentKey =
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

export type GithubContentToggle = Partial<Record<GithubContentKey, boolean>>

export type GithubContentInputs = Partial<Record<GithubContentKey, string | string[]>>

export type GithubConfigMode = 'strict' | 'loose'

export type GithubPresetData = Omit<GitHubOpts, 'content' | 'fetchImpl'> & {
	/**
	 * Enable or disable content files fetched from each repository.
	 * All files are enabled by default.
	 */
	content?: GithubContentToggle
	/**
	 * Override candidate paths for a content key.
	 */
	contentInputs?: GithubContentInputs
	/**
	 * Configuration file path(s). Exact paths with extension are respected;
	 * paths without extension try `.yml` and `.yaml`.
	 *
	 * @default ['`.${user}.yml`', '`.${user}.yaml`'] derived from `data.user`
	 */
	configPath?: string[]
	/**
	 * Extra allowed project types for the `web` configuration schema.
	 */
	customType?: string[]
	/**
	 * `strict` validates all known fields and rejects unknown ones; `loose`
	 * accepts extra fields, `web` arrays, string types, license strings and paths.
	 *
	 * @default 'strict'
	 */
	configMode?: GithubConfigMode
	/**
	 * Completely custom schema for the repository config file.
	 */
	configSchema?: SchemaFn
}

export type Data = GithubPresetData

export type GitHubRateLimit = {
	limit: number
	remaining: number
	reset: number
	used: number
}

export type GitHubPresetResult = {
	repos: RepoRes
	user?: UserRes
	rate: GitHubRateLimit | false
}
