import { Collectium } from '../../../core/src/main'
import setDockerHubPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		dockerhub: setDockerHubPreset({
			namespaces: ['pigeonposse'],
			repositories: ['library/nginx'],
			includeTags: true,
			maxTags: 10,
		}),
	},
	config: {
		debug: false,
		skipError: true,
		skipWarn: true,
	},
})

const data = await collectium.get()

console.dir(data, { depth: 6 })
