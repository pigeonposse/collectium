import { Collectium } from '../../../core/src/main'
import setIdeMarketplacesPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		ide: setIdeMarketplacesPreset({
			extensions: [
				{ store: 'vscode', id: 'ms-python.python' },
				{ store: 'openvsx', id: 'ms-python.python' },
				{ store: 'jetbrains', id: '164' },
			],
			concurrency: 4,
			includeSeries: true,
		}),
	},
	config: {
		debug: false,
		skipError: true,
		skipWarn: true,
		cacheTtl: 10 * 60 * 1000,
	},
})

const data = await collectium.get()
console.dir(data, { depth: 6 })
