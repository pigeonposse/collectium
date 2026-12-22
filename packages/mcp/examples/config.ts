import { defineMcpConfig } from '../src/main'
import setGiteaPreset from '../../preset/gitea/src/main'
import setGithubPreset from '../../preset/github/src/main'
import setNpmPreset from '../../preset/npm/src/main'

export default defineMcpConfig({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			token: process.env.GITHUB_TOKEN,
		}),
		gitea: setGiteaPreset({
			url: process.env.GITEA_URL ?? 'https://gitea.example.com',
			user: 'acme',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			token: process.env.GITEA_TOKEN,
		}),
		npm: setNpmPreset({
			users: ['pigeonposse'],
			scopes: ['collectium'],
			packages: ['collectium'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
		cacheTtl: 300_000,
	},
	mcp: {
		docsDir: './docs',
		schemasDir: './build',
		cache: { local: './build/data.json' },
		checkRoots: ['.'],
	},
})
