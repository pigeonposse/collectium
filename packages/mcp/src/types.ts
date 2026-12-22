import type { CollectiumConfig, CustomOpts, PresetMap } from '@collectium/core'

export type McpTransport = 'stdio' | 'http' | 'sse'

export type McpCacheOptions = {
	/** Path to a JSON snapshot written by `@collectium/api/local`. */
	local?: string
	/** Path to a SQLite database written by `@collectium/api/sqlite`. */
	sqlite?: string
}

export type CollectiumMcpOptions = {
	/** Configured presets keyed by ID (same format as `CollectiumOpts.preset`). */
	preset?: PresetMap
	/** Optional custom URL/callback collector config. */
	custom?: CustomOpts
	/** Default global Collectium config for configured presets. */
	config?: CollectiumConfig
	/** MCP server name. */
	name?: string
	/** MCP server version. */
	version?: string
	/** Extra documentation roots exposed as `collectium://docs/...` resources. */
	docsDir?: string | string[]
	/** Extra generated JSON/OpenAPI directories exposed as `collectium://schemas/...` resources. */
	schemasDir?: string | string[]
	/** Cached data paths readable by `query_cached_data` and cache resources. */
	cache?: McpCacheOptions
	/** Allowed roots for `check_project`. Defaults to `process.cwd()`. */
	checkRoots?: string[]
	/** Token used by the GitHub wrapper tool. Defaults to `GITHUB_TOKEN`. */
	githubToken?: string
	/** Token used by the Gitea wrapper tool. Defaults to `GITEA_TOKEN`. */
	giteaToken?: string
	/** Base URL used by the Gitea wrapper tool. Defaults to `GITEA_URL`. */
	giteaUrl?: string
	/** Optional bearer token required for HTTP/SSE transports. */
	authToken?: string
	/** CLI/transport defaults (not needed for programmatic `createCollectiumMcpServer`). */
	transport?: McpTransport
	host?: string
	port?: number
}

export type McpConfigFile = {
	preset?: PresetMap
	custom?: CustomOpts
	config?: CollectiumConfig
	mcp?: Omit<CollectiumMcpOptions, 'preset' | 'custom' | 'config'>
}

export type ToolConfigOverrides = {
	timeout?: number
	retries?: number
	retryDelay?: number
	cacheTtl?: number
	skipError?: boolean
	skipWarn?: boolean
}

export type PackageEcosystem = 'npm' | 'pypi' | 'packagist' | 'crates' | 'dockerhub' | 'wordpress'

export type RepositoryProvider = 'github' | 'gitea'
