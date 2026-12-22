import { WordPressCollector } from './wordpress'
import { wordPressDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { WordPressData, WordPressPresetData } from './types'

export * from './types'
export { WordPressCollector, WORDPRESS_PLUGINS_API_URL, WORDPRESS_THEMES_API_URL } from './wordpress'
export { wordPressDataSchema } from './schema'

/**
 * Create a reusable WordPress.org preset for `Collectium`.
 *
 * Collects plugins and themes by slug and can discover plugins by author.
 *
 * @param   {WordPressPresetData}            data - WordPress.org options.
 * @returns {PresetDefinition<WordPressData>}       Preset definition.
 */
export const setWordPressPreset = (data: WordPressPresetData): PresetDefinition<WordPressData> => {
	const collector = new WordPressCollector(data)
	return {
		options: data,
		schema: zod => wordPressDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setWordPressPreset
