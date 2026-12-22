import { PyPiCollector } from './pypi'
import { pyPiDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { PyPiData, PyPiPresetData } from './types'

export * from './types'
export { PyPiCollector, PYPI_API_URL, PYPI_STATS_URL } from './pypi'
export { pyPiDataSchema } from './schema'

/**
 * Create a reusable PyPI preset for `Collectium`.
 *
 * @param   {PyPiPresetData}            data - PyPI options.
 * @returns {PresetDefinition<PyPiData>}       Preset definition.
 */
export const setPyPiPreset = (data: PyPiPresetData): PresetDefinition<PyPiData> => {
	const collector = new PyPiCollector(data)
	return {
		options: data,
		schema: zod => pyPiDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setPyPiPreset
