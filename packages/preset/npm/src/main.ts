import { NpmCollector } from './npm'
import { npmDataSchema } from './schema'

import type { NpmPresetData } from './types'
import type { CollectiumOpts } from '@collectium/core'

export * from './types'
export { NpmCollector, encodePackageName, addDays, NPM_REGISTRY_URL, NPM_DOWNLOADS_URL } from './npm'
export { npmDataSchema } from './schema'

/**
 * Create a ready-to-use Collectium configuration for collecting NPM data.
 *
 * `setNpmPreset` registers a custom collector (default ID `npm`) that resolves
 * packages from explicit names, maintainer searches and scopes, then collects
 * registry metadata, point downloads, optional daily series and optional
 * accumulated totals. It returns normalized packages plus aggregates by user,
 * scope, ranking and date.
 *
 * @param   {NpmPresetData}                         data - NPM collection options.
 * @param   {Omit<CollectiumOpts, 'custom'>}        opts - Global Collectium options.
 * @returns {CollectiumOpts}                             Collectium options object.
 * @example
 * import setNpmPreset from '@collectium/preset-npm'
 * const config = setNpmPreset({
 *   users: ['pigeonposse'],
 *   scopes: ['collectium'],
 *   packages: ['collectium'],
 *   period: 'last-month',
 *   includeSeries: true,
 * })
 */
export const setNpmPreset = (data: NpmPresetData, opts: Omit<CollectiumOpts, 'custom'> = {}): CollectiumOpts => {
	const id = data.id ?? 'npm'
	const config = { skipError: true, skipWarn: true, ...opts.config }
	const collector = new NpmCollector(data, { config })

	return {
		...opts,
		config,
		custom: {
			[id]: {
				get: async ({ config: runtimeConfig }) => {
					collector.setConfig(runtimeConfig)
					return await collector.get()
				},
				schema: zod => npmDataSchema(zod),
			},
		},
	}
}

export default setNpmPreset
