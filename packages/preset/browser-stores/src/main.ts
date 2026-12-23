import { BrowserStoresCollector } from './browser-stores'
import { browserStoresDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { BrowserStoresData, BrowserStoresPresetData } from './types'

export * from './types'
export { BrowserStoresCollector, BROWSER_STORES, DEFAULT_ADAPTERS } from './browser-stores'
export { FIREFOX_ADDONS_API_URL } from './adapters/firefox'
export { ITUNES_LOOKUP_URL } from './adapters/safari'
export { browserStoreExtensionSchema, browserStoresDataSchema } from './schema'

/**
 * Create a reusable multi-store browser extension preset for `Collectium`.
 *
 * Supports Firefox Add-ons (AMO API v5), Safari/App Store (iTunes lookup API),
 * and best-effort HTML adapters for Chrome Web Store, Microsoft Edge Add-ons
 * and Opera Add-ons.
 *
 * @param   {BrowserStoresPresetData}            data - Browser stores options.
 * @returns {PresetDefinition<BrowserStoresData>}      Preset definition.
 */
export const setBrowserStoresPreset = (data: BrowserStoresPresetData): PresetDefinition<BrowserStoresData> => {
	const collector = new BrowserStoresCollector(data)
	return {
		options: data,
		schema: zod => browserStoresDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setBrowserStoresPreset
