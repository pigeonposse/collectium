import { configTags } from './config'
import { GiteaCollector, resolveGiteaContent } from './gitea'
import { giteaDataSchema } from './schema'

import type { Any, PresetDefinition } from '@collectium/core'
import type { ConfigType } from './config'
import type { GiteaPresetData, GiteaPresetResult, GiteaRepo } from './types'

export * from './types'
export { GiteaCollector, resolveGiteaContent } from './gitea'
export { giteaDataSchema } from './schema'
export { configSchema, configTags } from './config'
export { matchPatterns } from './matcher'

const setString = (value: Any, fallback?: string) => (typeof value === 'string' && value ? value : fallback)
const setBool = (value: Any, fallback?: boolean) => (typeof value === 'boolean' ? value : fallback)
const setStringArray = (value: Any, fallback?: string[]) => {
	const res = Array.isArray(value) ? value.filter(item => typeof item === 'string') : fallback
	return res && res.length ? res : undefined
}

/**
 * Derive a `web` config entry from `package.json`/`composer.json` metadata when no
 * config file exists in a Gitea repository.
 *
 * @param   {Any}     data - Repository data.
 * @param   {object}  opts - Custom type options.
 * @returns {Any}          Repository data, possibly with a derived config content.
 */
export const deriveConfigFromPackage = (data: Any, opts: { customType?: string[] }): Any => {
	const pkgContent = data.content?.package?.content
	const composerContent = data.content?.composer?.content
	if (!data.content || (!pkgContent && !composerContent)) return data
	if (!data.content.config?.content && (setString(pkgContent?.name) || setString(composerContent?.name))) {
		const pkg = data.content.package?.content || {}
		const composer = data.content.composer?.content || {}
		if (setBool(pkg.extra?.config) === false) return data
		const name = (setString(pkg.name) || setString(composer.name)) as string
		const desc = setString(pkg.description) || setString(composer.description)
		const homepage = setString(pkg.homepage) || setString(composer.homepage)
		const getTypes = (): string[] | undefined => {
			const types = setString(pkg.extra?.type) ? [setString(pkg.extra?.type)] : setStringArray(pkg.extra?.type)
			if (!types) return
			const validTypes = configTags(opts.customType)
			if (types.every(value => value && validTypes.includes(value)))
				return types.filter((value): value is string => typeof value === 'string')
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
		if (url) data.content = { ...data.content, config: { url, content: config } }
		if (!data.homepage) data.homepage = homepage
		if (!data.desc) data.desc = desc
		if (!data.tags) data.tags = setStringArray(pkg.keywords) || setStringArray(composer.keywords)
	}
	return data
}

/**
 * Create a reusable Gitea preset for `Collectium`.
 *
 * Collects Gitea repositories (REST API v1), file contents, releases and profile
 * metadata with configurable discovery filters and content schema.
 *
 * @param   {GiteaPresetData}            data - Gitea preset options.
 * @returns {PresetDefinition<GiteaPresetResult>}        Preset definition.
 * @example
 * const collectium = new Collectium({
 *   preset: {
 *     gitea: setGiteaPreset({
 *       url: 'https://gitea.example.com',
 *       user: 'acme',
 *       userType: 'org',
 *       token: process.env.GITEA_TOKEN,
 *     }),
 *   },
 * })
 */
export const setGiteaPreset = (data: GiteaPresetData): PresetDefinition<GiteaPresetResult> => {
	const userHook = data.hook
	const contentEntries = resolveGiteaContent(data)
	const composedData: GiteaPresetData = {
		...data,
		hook: {
			filterRepo: userHook?.filterRepo,
			onContent: async params => {
				const base = params.path.endsWith('.png') && params.content ? params.url : params.content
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

	return {
		options: data,
		content: () => contentEntries,
		schema: zod => giteaDataSchema(zod),
		get: async ({ config }) => {
			const collector = new GiteaCollector(composedData, { config })
			return await collector.get()
		},
	}
}

export type { GiteaRepo, GiteaPresetData, GiteaPresetResult }
export default setGiteaPreset
