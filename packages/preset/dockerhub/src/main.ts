import { DockerHubCollector } from './dockerhub'
import { dockerHubDataSchema } from './schema'

import type { PresetDefinition } from '@collectium/core'
import type { DockerHubData, DockerHubPresetData } from './types'

export * from './types'
export { DockerHubCollector, DOCKERHUB_API_URL, parseRepositoryName } from './dockerhub'
export { dockerHubDataSchema } from './schema'

/**
 * Create a reusable Docker Hub preset for `Collectium`.
 *
 * Collects repositories by namespace and/or explicit repository names,
 * including pull counts, stars, metadata and optional tags.
 *
 * @param   {DockerHubPresetData}            data - Docker Hub options.
 * @returns {PresetDefinition<DockerHubData>}       Preset definition.
 * @example
 * const collectium = new Collectium({
 *   preset: {
 *     dockerhub: setDockerHubPreset({
 *       namespaces: ['pigeonposse'],
 *       includeTags: true,
 *     }),
 *   },
 * })
 */
export const setDockerHubPreset = (data: DockerHubPresetData): PresetDefinition<DockerHubData> => {
	const collector = new DockerHubCollector(data)
	return {
		options: data,
		schema: zod => dockerHubDataSchema(zod),
		get: async ({ config }) => {
			collector.setConfig(config)
			return await collector.get()
		},
	}
}

export default setDockerHubPreset
