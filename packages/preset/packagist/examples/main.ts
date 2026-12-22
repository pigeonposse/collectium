import { Collectium } from '../../../core/src/main'
import setPackagistPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		packagist: setPackagistPreset({
			packages: ['pigeonposse/collectium'],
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
