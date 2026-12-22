import { NpmCollector } from './npm'
import { npmDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { NpmData, NpmPresetData } from './types'

export * from './types'
export { NpmCollector, encodePackageName, addDays, NPM_REGISTRY_URL, NPM_DOWNLOADS_URL } from './npm'
export { npmDataSchema } from './schema'

/**
 * Create a reusable NPM preset for `Collectium`.
 *
 * Register it under any key in `Collectium`:
 *
 * ```ts
 * const collectium = new Collectium({
 *   preset: {
 *     npm: setNpmPreset({
 *       users: ['pigeonposse'],
 *       scopes: ['collectium'],
 *       packages: ['collectium'],
 *       period: 'last-month',
 *       includeSeries: true,
 *     }),
 *   },
 * })
 * ```
 *
 * The collector resolves packages from explicit names, maintainer searches
 * and scopes, then collects registry metadata, point downloads, optional
 * daily series and optional accumulated totals. It returns normalized
 * packages plus aggregates by user, scope, ranking and date.
 *
 * @param   {NpmPresetData}             data - NPM collection options.
 * @returns {PresetDefinition<NpmData>}       Preset definition.
 */
export const setNpmPreset = (data: NpmPresetData): PresetDefinition<NpmData> => {
	const collector = new NpmCollector(data)

	return {
		options: data,
		schema: zod => npmDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setNpmPreset
