import { argv } from 'node:process'

import { Collectium } from '../../core/src/main'
import setGithubPreset from '../../preset/github/src/main'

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
			includePinned: false,
			content: {
				package: true,
				readme: true,
				logo: true,
			},
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

const data = await collectium.get()

console.dir(data, { depth: 4 })
