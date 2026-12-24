import { IdeMarketplacesCollector } from './ide-marketplaces'
import { ideMarketplacesDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { IdeMarketplacesData, IdeMarketplacesPresetData } from './types'

export * from './types'
export { IdeMarketplacesCollector, IDE_MARKETPLACES, DEFAULT_ADAPTERS } from './ide-marketplaces'
export { VSCODE_MARKETPLACE_API_URL } from './adapters/vscode'
export { OPEN_VSX_API_URL } from './adapters/openvsx'
export { JETBRAINS_MARKETPLACE_API_URL } from './adapters/jetbrains'
export { ideMarketplaceExtensionSchema, ideMarketplacesDataSchema } from './schema'

/**
 * Create a reusable multi-marketplace IDE extension preset for `Collectium`.
 *
 * Supports VS Code Marketplace (public gallery endpoint, best-effort),
 * Open VSX (documented REST API) and JetBrains Marketplace (public API).
 *
 * @param   {IdeMarketplacesPresetData}            data - IDE marketplaces options.
 * @returns {PresetDefinition<IdeMarketplacesData>}      Preset definition.
 */
export const setIdeMarketplacesPreset = (data: IdeMarketplacesPresetData): PresetDefinition<IdeMarketplacesData> => {
	const collector = new IdeMarketplacesCollector(data)
	return {
		options: data,
		schema: zod => ideMarketplacesDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setIdeMarketplacesPreset
