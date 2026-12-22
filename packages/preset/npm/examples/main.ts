import { Collectium } from '../../../core/src/main'

import setNpmPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		npm: setNpmPreset({
			users: ['pigeonposse', 'angelespejo'],
			scopes: ['collectium'],
			packages: ['collectium'],
			period: 'last-month',
			includeSeries: true,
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
