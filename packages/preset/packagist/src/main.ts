import { PackagistCollector } from './packagist'
import { packagistDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { PackagistData, PackagistPresetData } from './types'

export * from './types'
export { PackagistCollector, PACKAGIST_REPO_URL, PACKAGIST_API_URL } from './packagist'
export { packagistDataSchema } from './schema'

/**
 * Create a reusable Packagist/Composer preset for `Collectium`.
 *
 * @param   {PackagistPresetData}            data - Packagist options.
 * @returns {PresetDefinition<PackagistData>}       Preset definition.
 */
export const setPackagistPreset = (data: PackagistPresetData): PresetDefinition<PackagistData> => {
	const collector = new PackagistCollector(data)
	return {
		options: data,
		schema: zod => packagistDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setPackagistPreset
