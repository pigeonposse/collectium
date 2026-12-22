import setGithubPreset from '../../preset/github/src/main'

export default {
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			configPath: ['.pigeonposse'],
			repos: ['collectium'],
		}),
	},
	config: {
		debug: false,
		skipError: true,
		skipWarn: true,
	},
}
