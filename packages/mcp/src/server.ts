import { realpath } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

import { Checker } from '@collectium/check'
import { Collectium } from '@collectium/core'
import setCratesPreset from '@collectium/preset-crates'
import setDockerHubPreset from '@collectium/preset-dockerhub'
import setGiteaPreset from '@collectium/preset-gitea'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'
import setPackagistPreset from '@collectium/preset-packagist'
import setPyPiPreset from '@collectium/preset-pypi'
import setWordPressPreset from '@collectium/preset-wordpress'

import { extractCachedPreset, readCachedData, resolveCacheSource } from './cache'
import { registerPrompts } from './prompts'
import { registerResources, resolveResourceRoots } from './resources'
import { getPresetContent, serializeContentSchemas } from './schemas'
import { isPathInside, parseConfigOverrides, sanitizeValue, toJsonSchemaSafe } from './utils'

import type { CollectiumConfig, PresetDefinition } from '@collectium/core'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'
import type { CollectiumMcpOptions, PackageEcosystem, ToolConfigOverrides } from './types'

export const BUILT_IN_ECOSYSTEMS: PackageEcosystem[] = ['npm', 'pypi', 'packagist', 'crates', 'dockerhub', 'wordpress']

const EMPTY_CONTENT = {
	config: false,
	package: false,
	readme: false,
	composer: false,
	security: false,
	contributing: false,
	support: false,
	codeOfConduct: false,
	logo: false,
	banner: false,
} as const

const runtimeConfigShape = {
	timeout: z.number().int().min(0).max(120_000).optional().describe('Per-request timeout in ms (0 disables it)'),
	retries: z.number().int().min(0).max(5).optional().describe('Number of retries for transient failures'),
	retryDelay: z.number().int().min(0).max(10_000).optional().describe('Base retry delay in ms'),
	cacheTtl: z.number().int().min(0).max(3_600_000).optional().describe('In-memory cache TTL in ms'),
	skipError: z.boolean().optional().describe('Isolate failures instead of throwing'),
	skipWarn: z.boolean().optional().describe('Suppress warnings'),
}

const runtimeConfigSchema = z.object(runtimeConfigShape).optional()

const toolResult = (payload: Record<string, unknown>): CallToolResult => ({
	content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
	structuredContent: payload,
})

const toolError = (message: string, details: Record<string, unknown> = {}): CallToolResult => ({
	content: [{ type: 'text', text: JSON.stringify({ error: message, ...details }, null, 2) }],
	structuredContent: { error: message, ...details },
	isError: true,
})

const asErrorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

/**
 * Create a full Collectium MCP server with tools, resources and prompts.
 *
 * @param   {CollectiumMcpOptions} [options] - Configured presets, config, docs/cache locations and security options.
 * @returns {McpServer}                        Configured MCP server (connect it to a transport).
 * @example
 * const server = createCollectiumMcpServer({
 *   preset: { github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }) },
 * })
 */
export const createCollectiumMcpServer = (options: CollectiumMcpOptions = {}): McpServer => {
	const presets = options.preset ?? {}
	const defaultConfig: CollectiumConfig = options.config ?? {}
	const collectium = new Collectium({ preset: presets, custom: options.custom, config: defaultConfig })
	const resolvedConfig: CollectiumConfig = collectium.config
	const { docsRoots, schemaRoots } = resolveResourceRoots(options)

	const server = new McpServer(
		{
			name: options.name ?? 'collectium',
			version: options.version ?? '1.0.0',
		},
		{
			instructions:
				'Collectium exposes provider presets (GitHub, Gitea, npm, Docker Hub, Packagist, PyPI, crates.io, WordPress) as structured tools and resources. Use list_presets and get_preset_schema to discover configured data, and prefer tools over scraping. Never expose tokens or credentials.',
		},
	)

	const mergedConfig = (overrides?: ToolConfigOverrides): CollectiumConfig =>
		({ ...defaultConfig, ...parseConfigOverrides(overrides) }) as CollectiumConfig

	const safeContent = (definition: PresetDefinition<unknown>) => getPresetContent(definition, resolvedConfig)

	server.registerTool(
		'list_presets',
		{
			title: 'List configured presets',
			description:
				'List the presets configured in this MCP server, their safe options, result/content schema availability and built-in wrapper ecosystems.',
			inputSchema: {},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async () => {
			const configured = Object.entries(collectium.presets).map(([id, entry]) => {
				const content = safeContent(entry.definition)
				return {
					id,
					options: sanitizeValue(entry.definition.options) ?? null,
					hasSchema: Boolean(entry.definition.schema),
					contentKeys: content ? Object.keys(content) : [],
				}
			})
			return toolResult({
				configured,
				builtIn: ['github', 'gitea', ...BUILT_IN_ECOSYSTEMS],
				ecosystems: BUILT_IN_ECOSYSTEMS,
				repositoryProviders: ['github', 'gitea'],
			})
		},
	)

	server.registerTool(
		'collect_preset',
		{
			title: 'Collect data from a configured preset',
			description:
				'Execute one of the configured Collectium presets and return its normalized, schema-validated data.',
			inputSchema: {
				preset: z.string().min(1).describe('Configured preset ID (see list_presets)'),
				config: runtimeConfigSchema.describe('Optional runtime config overrides'),
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
		},
		async ({ preset, config }) => {
			if (!Object.prototype.hasOwnProperty.call(presets, preset))
				return toolError(`Preset "${preset}" is not configured`, {
					available: Object.keys(presets),
				})
			const startedAt = performance.now()
			try {
				const instance = new Collectium({
					preset: presets,
					custom: options.custom,
					config: mergedConfig(config),
				})
				const data = await instance.collectPreset(preset)
				return toolResult({
					preset,
					data: sanitizeValue(data) ?? null,
					durationMs: Math.round(performance.now() - startedAt),
				})
			} catch (error) {
				return toolError(asErrorMessage(error), { preset })
			}
		},
	)

	server.registerTool(
		'get_preset_schema',
		{
			title: 'Get JSON schemas for a configured preset',
			description:
				'Return the JSON Schema of a configured preset result and the content file schemas exposed for check/builder.',
			inputSchema: {
				preset: z.string().min(1).describe('Configured preset ID (see list_presets)'),
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ preset }) => {
			const entry = collectium.presets[preset]
			if (!entry) return toolError(`Preset "${preset}" is not configured`, { available: Object.keys(presets) })
			const resultSchema = toJsonSchemaSafe(entry.schema as never, 'output')
			const content = serializeContentSchemas(safeContent(entry.definition))
			return toolResult({
				preset,
				schema: resultSchema,
				content: content ?? {},
			})
		},
	)

	server.registerTool(
		'check_project',
		{
			title: 'Check local project files',
			description:
				'Validate local files against the content schemas of a configured preset using @collectium/check. The working directory must be inside the allowed roots.',
			inputSchema: {
				preset: z.string().min(1).describe('Configured preset ID (usually "github" or "gitea")'),
				cwd: z.string().optional().describe('Directory to validate (defaults to the first allowed root)'),
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ preset, cwd }) => {
			const roots = options.checkRoots?.length
				? options.checkRoots.map(root => resolve(root))
				: [resolve(process.cwd())]
			const requested = resolve(cwd ?? roots[0] ?? process.cwd())
			let realRequested = requested
			try {
				realRequested = await realpath(requested)
			} catch {
				// Let the checker report missing files/roots.
			}
			let allowed = false
			for (const root of roots) {
				let realRoot = root
				try {
					realRoot = await realpath(root)
				} catch {
					// Keep resolved root.
				}
				if (isPathInside(realRoot, realRequested)) {
					allowed = true
					break
				}
			}
			if (!allowed)
				return toolError('cwd is outside the allowed check roots', {
					allowedRoots: roots,
				})
			try {
				const checker = new Checker({
					preset: presets,
					custom: options.custom,
					config: resolvedConfig,
				})
				const result = await checker.validate(preset, { cwd: requested })
				return toolResult(sanitizeValue(result) as Record<string, unknown>)
			} catch (error) {
				return toolError(asErrorMessage(error), { preset })
			}
		},
	)

	server.registerTool(
		'query_cached_data',
		{
			title: 'Query cached Collectium data',
			description:
				'Read the latest snapshot persisted by @collectium/api/local (JSON) or @collectium/api/sqlite (SQLite). Paths are configured on the server; no arbitrary filesystem paths are accepted.',
			inputSchema: {
				source: z.enum(['local', 'sqlite']).optional().describe('Cache source (defaults to configured source)'),
				preset: z.string().optional().describe('Return only this preset result instead of the full snapshot'),
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ source, preset }) => {
			try {
				const resolved = resolveCacheSource(options.cache, source)
				const cached = await readCachedData(options.cache, source)
				const data = extractCachedPreset(cached.data, preset)
				return toolResult({
					source: resolved.source,
					...(preset ? { preset } : {}),
					data: sanitizeValue(data) ?? null,
				})
			} catch (error) {
				return toolError(asErrorMessage(error))
			}
		},
	)

	server.registerTool(
		'get_package_metadata',
		{
			title: 'Get package metadata',
			description:
				'Convenience wrapper over package/container presets. Collect metadata and downloads for npm, PyPI, Packagist, crates.io, Docker Hub or WordPress.org packages.',
			inputSchema: {
				ecosystem: z.enum(['npm', 'pypi', 'packagist', 'crates', 'dockerhub', 'wordpress']),
				packages: z
					.array(z.string().min(1).max(200))
					.min(1)
					.max(25)
					.describe(
						'Package names (npm names, PyPI/Packagist names, crates, Docker repos as namespace/name or WordPress slugs)',
					),
				period: z
					.enum(['last-day', 'last-week', 'last-month'])
					.optional()
					.describe('npm download period (default: last-month)'),
				wordpressType: z
					.enum(['plugins', 'themes'])
					.optional()
					.describe('WordPress item type (default: plugins)'),
				includeTags: z.boolean().optional().describe('Docker Hub: include repository tags'),
				maxTags: z.number().int().min(0).max(100).optional().describe('Docker Hub: max tags per repo'),
				config: runtimeConfigSchema,
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
		},
		async args => {
			try {
				let definition: PresetDefinition<unknown>
				switch (args.ecosystem) {
					case 'npm':
						definition = setNpmPreset({
							packages: args.packages,
							...(args.period ? { period: args.period } : {}),
						})
						break
					case 'pypi':
						definition = setPyPiPreset({ packages: args.packages })
						break
					case 'packagist':
						definition = setPackagistPreset({ packages: args.packages })
						break
					case 'crates':
						definition = setCratesPreset({ crates: args.packages })
						break
					case 'dockerhub':
						definition = setDockerHubPreset({
							repositories: args.packages,
							includeTags: args.includeTags ?? false,
							...(args.maxTags !== undefined ? { maxTags: args.maxTags } : {}),
						})
						break
					case 'wordpress':
						definition = setWordPressPreset(
							args.wordpressType === 'themes' ? { themes: args.packages } : { plugins: args.packages },
						)
						break
				}
				const data = await definition.get({ config: mergedConfig(args.config) })
				return toolResult({
					ecosystem: args.ecosystem,
					...(args.wordpressType ? { wordpressType: args.wordpressType } : {}),
					data: sanitizeValue(data) ?? null,
				})
			} catch (error) {
				return toolError(asErrorMessage(error), { ecosystem: args.ecosystem })
			}
		},
	)

	server.registerTool(
		'get_repository_info',
		{
			title: 'Get repository metadata',
			description:
				'Convenience wrapper for GitHub or Gitea repositories. Tokens are read from server config/environment (GITHUB_TOKEN / GITEA_TOKEN) and are never accepted as tool arguments.',
			inputSchema: {
				provider: z.enum(['github', 'gitea']).describe('Repository provider'),
				user: z.string().min(1).max(120).describe('User or organization login'),
				userType: z.enum(['user', 'org']).optional(),
				repos: z.array(z.string().min(1).max(200)).max(100).optional(),
				repoSource: z.enum(['auto', 'authenticated', 'user', 'org']).optional(),
				visibility: z.enum(['public', 'all']).optional(),
				includeForks: z.boolean().optional(),
				includeArchived: z.boolean().optional(),
				includeContent: z.boolean().optional().describe('Fetch repository content files (default: false)'),
				includeUser: z.boolean().optional().describe('Include profile metadata (default: true)'),
				includeSocial: z.boolean().optional(),
				includeFunding: z.boolean().optional(),
				includeTeams: z.boolean().optional(),
				includePinned: z.boolean().optional(),
				includeRateLimit: z.boolean().optional(),
				releases: z.union([z.boolean(), z.literal('no-assets')]).optional(),
				branch: z.string().optional(),
				branchMode: z.enum(['fixed', 'repository']).optional(),
				config: runtimeConfigSchema,
			},
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
		},
		async args => {
			try {
				const config = mergedConfig(args.config)
				let definition: PresetDefinition<unknown>
				if (args.provider === 'github') {
					const token = options.githubToken ?? process.env.GITHUB_TOKEN
					definition = setGithubPreset({
						user: args.user,
						token,
						...(args.userType ? { userType: args.userType } : {}),
						...(args.repos ? { repos: args.repos } : {}),
						...(args.repoSource ? { repoSource: args.repoSource } : {}),
						...(args.visibility ? { visibility: args.visibility } : {}),
						...(args.includeForks !== undefined ? { includeForks: args.includeForks } : {}),
						...(args.includeArchived !== undefined ? { includeArchived: args.includeArchived } : {}),
						...(args.releases !== undefined ? { releases: args.releases } : {}),
						...(args.branch ? { branch: args.branch } : {}),
						...(args.branchMode ? { branchMode: args.branchMode } : {}),
						includeUser: args.includeUser ?? true,
						includeSocial: args.includeSocial ?? false,
						includeFunding: args.includeFunding ?? false,
						includeTeams: args.includeTeams ?? false,
						includePinned: args.includePinned ?? false,
						includeRateLimit: args.includeRateLimit ?? false,
						...(args.includeContent ? {} : { content: EMPTY_CONTENT }),
					})
				} else {
					const url = options.giteaUrl ?? process.env.GITEA_URL
					if (!url)
						return toolError('Gitea URL is not configured. Set GITEA_URL or --gitea-url on the MCP server.')
					const parsed = new URL(url)
					if (!['http:', 'https:'].includes(parsed.protocol))
						return toolError('Gitea URL must use http or https')
					const token = options.giteaToken ?? process.env.GITEA_TOKEN
					definition = setGiteaPreset({
						url,
						user: args.user,
						token,
						...(args.userType ? { userType: args.userType } : {}),
						...(args.repos ? { repos: args.repos } : {}),
						...(args.repoSource ? { repoSource: args.repoSource } : {}),
						...(args.visibility ? { visibility: args.visibility } : {}),
						...(args.includeForks !== undefined ? { includeForks: args.includeForks } : {}),
						...(args.includeArchived !== undefined ? { includeArchived: args.includeArchived } : {}),
						...(args.releases !== undefined ? { releases: args.releases } : {}),
						...(args.branch ? { branch: args.branch } : {}),
						...(args.branchMode ? { branchMode: args.branchMode } : {}),
						includeUser: args.includeUser ?? true,
						...(args.includeContent ? {} : { content: EMPTY_CONTENT }),
					})
				}
				const data = await definition.get({ config })
				return toolResult({
					provider: args.provider,
					data: sanitizeValue(data) ?? null,
				})
			} catch (error) {
				return toolError(asErrorMessage(error), { provider: args.provider })
			}
		},
	)

	registerResources({
		server,
		collectium,
		presets,
		config: resolvedConfig,
		docsRoots,
		schemaRoots,
		cache: options.cache,
	})
	registerPrompts(server, { presetIds: Object.keys(presets) })

	return server
}

export const createMcpServer = createCollectiumMcpServer
