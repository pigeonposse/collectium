import { Collectium } from '@collectium/core'
import { argv } from 'node:process'

import createLocalApp from '../src/local'
import createSqliteApp from '../src/sqlite'
import createApp from '../src/standard'
import setGithubPreset from '../../preset/github/src/main'

const token = argv[2]

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			token,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

const app = argv.includes('local')
	? createLocalApp({
			collectium,
			opts: { path: './build/test.json' },
		})
	: argv.includes('db')
		? createSqliteApp({
				collectium,
				opts: { path: './build/test.db' },
			})
		: createApp({ collectium })

export default app
