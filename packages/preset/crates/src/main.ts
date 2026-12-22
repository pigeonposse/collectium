import { CratesCollector } from './crates'
import { cratesDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { CratesData, CratesPresetData } from './types'

export * from './types'
export { CratesCollector, CRATES_API_URL } from './crates'
export { cratesDataSchema } from './schema'

/**
 * Create a reusable crates.io preset for `Collectium`.
 *
 * @param   {CratesPresetData}            data - crates.io options.
 * @returns {PresetDefinition<CratesData>}       Preset definition.
 */
export const setCratesPreset = (data: CratesPresetData): PresetDefinition<CratesData> => {
	const collector = new CratesCollector(data)
	return {
		options: data,
		schema: zod => cratesDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setCratesPreset
