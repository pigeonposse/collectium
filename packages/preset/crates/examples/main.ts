import { Collectium } from '../../../core/src/main'
import setCratesPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		crates: setCratesPreset({
			crates: ['serde'],
			search: ['pigeonposse'],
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
