import { Collectium } from '../../../core/src/main'
import setGiteaPreset from '../src/main'

const collectium = new Collectium({
	preset: {
		gitea: setGiteaPreset({
			url: process.env.GITEA_URL ?? 'https://gitea.example.com',
			user: 'acme',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			repos: ['collectium'],
			token: process.env.GITEA_TOKEN,
			configMode: 'loose',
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
