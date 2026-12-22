import { core } from '../../../.dovenv/core'
import setGithubPreset from '../../preset/github/src/main'
import { Checker } from '../src/main'

const config = {
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			configPath: ['.pigeonposse.yml'],
			repos: ['collectium'],
		}),
	},
	config: {
		debug: false,
		skipError: true,
		skipWarn: true,
	},
}

const check = new Checker(config)

await check.run('github', { cwd: core.workspaceDir })
