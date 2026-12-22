import { Collectium } from '../../../core/src/main'
import setPyPiPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		pypi: setPyPiPreset({
			packages: ['requests'],
			includeDownloads: true,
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
