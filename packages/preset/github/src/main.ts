import { configSchema as defaultConfigSchema, configTags } from './config'
import { isImagePath } from './images'
import { GitHub } from './gh/main'
import { GitHubRepo } from './gh/repo/main'
import { GitHubUser } from './gh/user/main'

import type { Any, PresetDefinition, SchemaFn, Zod, ZodAnyType } from '@collectium/core'
import type { GitHubOpts } from './gh/_super/types'
import type { ConfigType } from './config'
import type { Data, GithubContentKey, GithubPresetData, GitHubPresetResult, GitHubRateLimit } from './types'

export * from './types'
export { GitHub } from './gh/main'
export type { GitHubOpts } from './gh/_super/types'
export type { RepoMeta, RepoRes } from './gh/repo/main'
export type { UserRes } from './gh/user/main'
export { configSchema, configTags } from './config'
export { matchPatterns } from './matcher'
export { isImagePath } from './images'

const resolveConfigPaths = (configPath: string[] | undefined, user: string) => {
	const sources = configPath?.length ? configPath : [`.${user}`]
	const paths = sources.flatMap(path => {
		if (/\.(ya?ml)$/i.test(path)) return [path]
		return [`${path}.yml`, `${path}.yaml`]
	})
	return Array.from(new Set(paths))
}

const buildContentEntries = (data: GithubPresetData) => {
	const defaults: Record<GithubContentKey, { input: string | string[]; schema?: SchemaFn }> = {
		config: {
			input: resolveConfigPaths(data.configPath, data.user),
			schema:
				data.configSchema ||
				((zod: Zod): ZodAnyType => defaultConfigSchema(zod, data.customType, data.configMode || 'strict')),
		},
		package: {
			input: 'package.json',
			schema: zod => zod.object({}).passthrough().optional(),
		},
		readme: {
			input: 'README.md',
			schema: zod => zod.string(),
		},
		composer: {
			input: 'composer.json',
			schema: zod => zod.object({}).passthrough().optional(),
		},
		security: {
			input: 'SECURITY.md',
			schema: zod => zod.string().optional(),
		},
		contributing: {
			input: 'CONTRIBUTING.md',
			schema: zod => zod.string().optional(),
		},
		support: {
			input: 'SUPPORT.md',
			schema: zod => zod.string().optional(),
		},
		codeOfConduct: {
			input: 'CODE_OF_CONDUCT.md',
			schema: zod => zod.string().optional(),
		},
		logo: {
			input: ['docs/public/logo.png', 'docs/logo.png'],
			schema: zod => zod.string().optional(),
		},
		banner: {
			input: ['docs/public/banner.png', 'docs/banner.png'],
			schema: zod => zod.string().optional(),
		},
	}

	const entries: Record<string, { input: string | string[]; schema?: SchemaFn }> = {}
	for (const [key, entry] of Object.entries(defaults) as [
		GithubContentKey,
		{ input: string | string[]; schema?: SchemaFn },
	][]) {
		if (data.content?.[key] === false) continue
		const input = data.contentInputs?.[key] ?? entry.input
		entries[key] = { input, schema: entry.schema }
	}
	return entries
}

const setString = (value: Any, fallback?: string) => (typeof value === 'string' && value ? value : fallback)

const setBool = (value: Any, fallback?: boolean) => (typeof value === 'boolean' ? value : fallback)

const setStringArray = (value: Any, fallback?: string[]) => {
	const res = Array.isArray(value) ? value.filter(item => typeof item === 'string') : fallback
	return res && res.length ? res : undefined
}

const deriveConfigFromPackage = (data: Any, opts: { customType?: string[] }): Any => {
	const pkgContent = data.content?.package?.content
	const composerContent = data.content?.composer?.content
	if (!data.content || (!pkgContent && !composerContent)) return data

	if (!data.content.config?.content && (setString(pkgContent?.name) || setString(composerContent?.name))) {
		const pkg = data.content.package?.content || {}
		const composer = data.content.composer?.content || {}
		const noConfig = setBool(pkg.extra?.config) === false
		if (noConfig) return data

		const name = (setString(pkg.name) || setString(composer.name)) as string
		const desc = setString(pkg.description) || setString(composer.description)
		const homepage = setString(pkg.homepage) || setString(composer.homepage)
		const getTypes = (): string[] | undefined => {
			const types = setString(pkg.extra?.type) ? [setString(pkg.extra?.type)] : setStringArray(pkg.extra?.type)
			if (!types) return
			const validTypes = configTags(opts.customType)
			const isValid = types.every(value => value && validTypes.includes(value))
			if (isValid) return types.filter((value): value is string => typeof value === 'string')
		}
		const config: ConfigType = {
			web: {
				[name]: {
					name: setString(pkg.extra?.productName, name),
					type: getTypes() || ['library'],
					status: 'active',
					version: setString(pkg.version) || setString(composer.version),
					desc,
					homepage,
					changelog: setString(pkg.extra?.changelogURL) || setString(pkg.extra?.changelogUrl),
					docs: setString(pkg.extra?.docsURL) || setString(pkg.extra?.docsUrl),
					library: setString(pkg.extra?.libraryURL) || setString(pkg.extra?.libraryUrl),
					container: setString(pkg.extra?.containerURL) || setString(pkg.extra?.containerUrl),
					services: {
						npm: setString(pkg.extra?.npmURL) || setString(pkg.extra?.npmUrl),
						jsr: setString(pkg.extra?.jsrURL) || setString(pkg.extra?.jsrUrl),
						dockerhub: setString(pkg.extra?.dockerhubURL) || setString(pkg.extra?.dockerhubUrl),
					},
					logo: setString(data.content.logo?.url),
					logoMode: 'multiple',
					banner: setString(data.content.banner?.url),
				},
			},
		} as ConfigType

		const url = setString(data.content.package?.url) || setString(data.content.composer?.url)

		if (url)
			data.content = {
				...data.content,
				config: {
					url,
					content: config,
				},
			}

		if (!data.license) data.license = { key: setString(pkg.license) || setString(composer.license) }
		if (!data.homepage) data.homepage = homepage
		if (!data.desc) data.desc = desc
		if (!data.tags) data.tags = setStringArray(pkg.keywords) || setStringArray(composer.keywords)
	}

	return data
}

/**
 * Create a reusable GitHub preset for `Collectium`.
 *
 * The preset owns the GitHub collector (REST + GraphQL with native fetch),
 * repository listing filters, content schema, config derivation and result
 * schema. Register it under any key:
 *
 * ```ts
 * const collectium = new Collectium({
 *   preset: {
 *     github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
 *   },
 * })
 * ```
 *
 * @param   {Data}                         data - GitHub preset options.
 * @returns {PresetDefinition<GitHubPresetResult>} Preset definition.
 */
export const setGithubPreset = (data: Data): PresetDefinition<GitHubPresetResult> => {
	const contentEntries = buildContentEntries(data)
	const userHook = data.hook
	const {
		hook: _hook,
		configPath: _configPath,
		customType: _customType,
		content: _content,
		contentInputs: _contentInputs,
		configMode: _configMode,
		configSchema: _configSchema,
		...githubRest
	} = data

	const githubOpts: GitHubOpts = {
		...githubRest,
		content: contentEntries,
		hook: {
			filterRepo: userHook?.filterRepo,
			onContent: async params => {
				const base = isImagePath(params.path) && !params.content ? params.url : params.content
				if (!userHook?.onContent) return base
				const result = await userHook.onContent({ ...params, content: base })
				return result === undefined ? base : result
			},
			afterRepo: async params => {
				const derived = deriveConfigFromPackage(params.data, { customType: data.customType })
				if (!userHook?.afterRepo) return derived
				const result = await userHook.afterRepo({ ...params, data: derived })
				if (result === undefined) return derived
				return result
			},
		},
	}

	const repo = new GitHubRepo(githubOpts)
	const user = new GitHubUser(githubOpts)

	const resultSchema = (zod: Zod) =>
		zod.object({
			repos: repo.schema.res,
			user: user.schema.res.optional(),
			rate: zod.union([
				zod.object({
					limit: zod.number(),
					remaining: zod.number(),
					reset: zod.number(),
					used: zod.number(),
				}),
				zod.literal(false),
			]),
		})

	return {
		options: data,
		content: () => contentEntries,
		schema: resultSchema,
		get: async ({ config }) => {
			const github = new GitHub({ default: githubOpts }, config)
			const result = await github.get()
			const entry = result.data?.default
			const rate = result.rate as GitHubRateLimit | false
			return {
				repos: (entry?.repo || []) as GitHubPresetResult['repos'],
				user: entry?.user,
				rate,
			}
		},
	}
}

// Keep helper exported for advanced custom presets/tests.
export { deriveConfigFromPackage }

export default setGithubPreset
