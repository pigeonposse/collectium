import { Collectium } from '../../../core/src/main'
import setWordPressPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		wordpress: setWordPressPreset({
			plugins: ['woocommerce'],
			themes: ['twentytwentyfour'],
			authors: ['pigeonposse'],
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
