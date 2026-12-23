import { Collectium } from '../../../core/src/main'
import setBrowserStoresPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		browser: setBrowserStoresPreset({
			extensions: [
				{ store: 'firefox', id: 'ublock-origin' },
				{ store: 'chrome', id: 'cjpalhdlnbpafiamejdnhcphjbkeiagm' },
				{ store: 'edge', id: 'odfafepnkmbhccpbejgmiehpchacaeak' },
				{ store: 'safari', id: '1402042596' },
				{ store: 'opera', id: 'ublock' },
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
