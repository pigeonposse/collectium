import { argv } from 'node:process'

import { Collectium } from '../../../core/src/main'

import setGithubPreset from '../src/main'

const token = argv[2]

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			token,
			repoSource: 'org',
			visibility: 'public',
			configPath: ['.pigeonposse'],
			repos: ['collectium'],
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
