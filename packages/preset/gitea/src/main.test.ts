import { afterEach, describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { configSchema, configTags } from './config'
import { GiteaCollector } from './gitea'
import setGiteaPreset, { deriveConfigFromPackage, giteaDataSchema } from './main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const rawRepo = (name: string, extra: Record<string, unknown> = {}) => ({
	id: 1,
	name,
	full_name: `acme/${name}`,
	owner: { login: 'acme' },
	html_url: `https://gitea.test/acme/${name}`,
	description: `${name} description`,
	website: `https://${name}.test`,
	private: false,
	archived: false,
	fork: false,
	empty: false,
	mirror: false,
	size: 10,
	language: 'TypeScript',
	topics: ['demo'],
	stars_count: 2,
	forks_count: 1,
	watchers_count: 1,
	open_issues_count: 0,
	open_pr_counter: 0,
	release_counter: 1,
	created_at: '2024-01-01T00:00:00Z',
	updated_at: '2024-01-02T00:00:00Z',
	pushed_at: '2024-01-03T00:00:00Z',
	default_branch: 'main',
	...extra,
})

const content = (text: string) => json({ encoding: 'base64', content: Buffer.from(text).toString('base64') })

const makeFetch = (handler: (url: URL) => Response) =>
	vi.fn(async (input: RequestInfo | URL) => handler(new URL(urlOf(input))))

afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

const baseData = { url: 'https://gitea.test', user: 'acme', userType: 'org' as const }

const inputOf = (entry: unknown) => {
	if (entry && typeof entry === 'object' && !Array.isArray(entry) && 'input' in entry)
		return (entry as { input?: string | string[] }).input
	return entry as string | string[] | undefined
}

describe('Gitea preset', () => {
	it('collects repos, filters flags, content, releases and user metadata', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/api/v1/orgs/acme/repos') {
				expect(url.searchParams.get('limit')).toBe('50')
				return json([
					rawRepo('public'),
					rawRepo('private', { private: true }),
					rawRepo('forked', { fork: true }),
					rawRepo('archived', { archived: true }),
					rawRepo('excluded'),
					rawRepo('other'),
				])
			}
			if (url.pathname === '/api/v1/repos/acme/public/contents/package.json')
				return content(
					JSON.stringify({ name: 'public', version: '1.0.0', extra: { productName: 'Public', type: 'cli' } }),
				)
			if (url.pathname === '/api/v1/repos/acme/public/contents/README.md') return content('# Public')
			if (url.pathname === '/api/v1/repos/acme/public/contents/docs/logo.png') return content('png')
			if (url.pathname === '/api/v1/repos/acme/public/releases')
				return json([
					{
						html_url: 'https://gitea.test/acme/public/releases/tag/v1',
						tag_name: 'v1',
						name: 'v1',
						body: 'notes',
						draft: false,
						prerelease: false,
						created_at: '2024-01-01T00:00:00Z',
						published_at: '2024-01-02T00:00:00Z',
						assets: [
							{
								name: 'app.zip',
								id: 2,
								size: 10,
								browser_download_url: 'https://gitea.test/app.zip',
								download_count: 3,
							},
						],
					},
				])
			if (url.pathname === '/api/v1/orgs/acme')
				return json({ username: 'acme', description: 'Acme org', avatar_url: 'a' })
			return json({ message: 'not found' }, 404)
		})
		const collector = new GiteaCollector(
			{
				...baseData,
				repoSource: 'org',
				visibility: 'public',
				includeForks: false,
				includeArchived: false,
				excludeRepos: ['acme/excluded'],
				repos: ['public', 'private', 'forked', 'archived', 'excluded'],
				releases: true,
				content: {
					package: true,
					readme: true,
					logo: true,
					config: false,
					composer: false,
					security: false,
					contributing: false,
					support: false,
					codeOfConduct: false,
					banner: false,
				},
				hook: {
					afterRepo: ({ data }) => deriveConfigFromPackage(data, {}) as never,
				},
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.repos).toHaveLength(1)
		const repo = result.repos[0]!
		expect(repo.fullName).toBe('acme/public')
		expect(repo.owner).toBe('acme')
		expect(repo.pushedAt).toBe('2024-01-03T00:00:00Z')
		expect(repo.content?.package?.content).toMatchObject({ name: 'public', version: '1.0.0' })
		expect(repo.content?.config?.content).toMatchObject({
			web: { public: expect.objectContaining({ name: 'Public', type: ['cli'] }) },
		})
		expect(repo.content?.logo?.content).toBe('png')
		expect(repo.releases?.[0]?.assets?.[0]).toMatchObject({ name: 'app.zip', downloads: 3 })
		expect(result.user).toMatchObject({ id: 'acme', description: 'Acme org', avatar: 'a' })
		expect(giteaDataSchema().parse(result).repos).toHaveLength(1)
	})

	it('supports user listing, branchMode repository and no-assets releases', async () => {
		const requests: string[] = []
		const fetchImpl = makeFetch(url => {
			requests.push(url.href)
			if (url.pathname === '/api/v1/users/someone/repos')
				return json([rawRepo('master-repo', { owner: { login: 'someone' }, default_branch: 'master' })])
			if (url.pathname.includes('/contents/package.json')) return content('{}')
			if (url.pathname.endsWith('/releases')) return json([{ tag_name: 'v1', assets: [] }])
			if (url.pathname === '/api/v1/users/someone') return json({ login: 'someone', followers_count: 4 })
			return json({ message: 'not found' }, 404)
		})
		const collector = new GiteaCollector(
			{
				url: 'https://gitea.test/',
				user: 'someone',
				repoSource: 'user',
				branchMode: 'repository',
				releases: 'no-assets',
				includeUser: true,
				content: { package: true, readme: false },
			},
			{ fetchImpl, config: { skipError: true, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.repos[0]?.defaultBranch).toBe('master')
		expect(result.repos[0]?.releases?.[0]?.assets).toBeUndefined()
		expect(requests.some(url => url.includes('contents/package.json') && url.includes('ref=master'))).toBe(true)
		expect(requests.some(url => url.includes('/api/v1/users/someone'))).toBe(true)
		expect(result.user?.followers).toBe(4)
	})

	it('handles errors, skipError=false, contributor hooks and content toggles', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/api/v1/orgs/acme/repos') return json([rawRepo('demo'), rawRepo('skip')])
			if (url.pathname.includes('/contents/')) return json({ message: 'missing' }, 404)
			if (url.pathname === '/api/v1/orgs/acme') return json({ message: 'user fail' }, 500)
			return json({ message: 'not found' }, 404)
		})
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const collector = new GiteaCollector(
			{
				...baseData,
				repoSource: 'org',
				content: { package: true },
				hook: { filterRepo: ({ repo }) => repo.id !== 'skip' },
			},
			{ fetchImpl, config: { skipError: true, skipWarn: false, retries: 0 } },
		)
		const result = await collector.get()
		expect(result.repos.map(repo => repo.id)).toEqual(['demo'])
		expect(result.user).toBeUndefined()
		expect(warn).toHaveBeenCalled()

		const failing = new GiteaCollector(
			{ ...baseData, repoSource: 'org', content: {} },
			{ fetchImpl, config: { skipError: false, skipWarn: true, retries: 0 } },
		)
		await expect(failing.get()).rejects.toThrow()
	})

	it('supports authenticated listing, custom content inputs, filterRepo false and schema failures', async () => {
		const fetchImpl = makeFetch(url => {
			if (url.pathname === '/api/v1/user/repos') return json([rawRepo('demo'), rawRepo('filtered')])
			if (url.pathname.endsWith('/contents/custom.json'))
				return json({ encoding: 'utf-8', content: JSON.stringify({ ok: true }) })
			if (url.pathname === '/api/v1/users/acme') return json({ login: 'acme' })
			return json({ message: 'not found' }, 404)
		})
		const collector = new GiteaCollector(
			{
				...baseData,
				userType: 'user',
				token: 'token',
				repoSource: 'authenticated',
				contentInputs: { package: 'custom.json' },
				content: {
					package: true,
					config: false,
					readme: false,
					composer: false,
					security: false,
					contributing: false,
					support: false,
					codeOfConduct: false,
					logo: false,
					banner: false,
				},
				hook: {
					filterRepo: ({ repo }) => repo.id !== 'filtered',
					onContent: ({ content, id }) => (id === 'package' ? content : null),
				},
			},
			{ fetchImpl, config: { skipError: false, skipWarn: true } },
		)
		const result = await collector.get()
		expect(result.repos).toHaveLength(1)
		expect(result.repos[0]?.content?.package?.content).toEqual({ ok: true })
		expect(result.repos[0]?.content?.config).toBeUndefined()

		const badSchemaCollector = new GiteaCollector(
			{
				...baseData,
				repoSource: 'org',
				content: {
					package: true,
					config: false,
					readme: false,
					composer: false,
					security: false,
					contributing: false,
					support: false,
					codeOfConduct: false,
					logo: false,
					banner: false,
				},
				hook: { afterRepo: () => false },
			},
			{
				fetchImpl: makeFetch(url =>
					url.pathname.endsWith('/contents/package.json')
						? content(JSON.stringify({ invalid: true }))
						: json([rawRepo('demo')]),
				),
				config: { skipError: true, skipWarn: true },
			},
		)
		const badResult = await badSchemaCollector.get()
		expect(badResult.repos).toBeDefined()
	})

	it('validates config schema modes and derives config from package data', () => {
		const strict = configSchema(z)
		expect(() => strict.parse({ web: { demo: { name: 'Demo', unknown: true } } })).toThrow()
		expect(configTags(['custom'])).toContain('custom')
		const loose = configSchema(z, [], 'loose')
		const parsed = loose.parse({
			web: [{ name: 'Demo', type: 'custom-type', license: 'MIT', logo: 'logo.png', extra: true }],
		}) as { web?: Array<Record<string, unknown>> }
		expect(parsed.web?.[0]).toMatchObject({ name: 'Demo', type: 'custom-type', logo: 'logo.png', extra: true })
		const data = deriveConfigFromPackage(
			{
				content: {
					package: {
						url: 'https://gitea.test/acme/demo/raw/branch/main/package.json',
						content: {
							name: 'demo',
							version: '1.2.3',
							description: 'Demo',
							extra: { productName: 'Demo', type: 'cli', npmURL: 'https://npm.test/demo' },
						},
					},
					logo: { url: 'https://gitea.test/logo.png' },
				},
			},
			{},
		) as { content: { config?: { content: { web: Record<string, Record<string, unknown>> } } } }
		expect(data.content.config?.content.web.demo).toMatchObject({
			name: 'Demo',
			type: ['cli'],
			version: '1.2.3',
			logo: 'https://gitea.test/logo.png',
			services: { npm: 'https://npm.test/demo' },
		})
		const disabled = deriveConfigFromPackage(
			{ content: { package: { content: { name: 'demo', extra: { config: false } } } } },
			{},
		) as { content: { config?: unknown } }
		expect(disabled.content.config).toBeUndefined()
	})

	it('exposes a reusable preset definition with content and schema', async () => {
		vi.stubGlobal(
			'fetch',
			makeFetch(url => {
				if (url.pathname === '/api/v1/users/acme/repos')
					return json([rawRepo('demo', { owner: { login: 'acme' } })])
				if (url.pathname === '/api/v1/users/acme') return json({ login: 'acme' })
				if (url.pathname.endsWith('/contents/docs/logo.png'))
					return json({ encoding: 'base64', content: Buffer.from('png').toString('base64') })
				if (url.pathname.includes('/contents/')) return json({ message: 'missing' }, 404)
				return json({ message: 'not found' }, 404)
			}),
		)
		const preset = setGiteaPreset({
			url: 'https://gitea.test',
			user: 'acme',
			configPath: ['.acme.yml'],
			content: { readme: false },
		})
		expect(preset.options).toMatchObject({ url: 'https://gitea.test', user: 'acme' })
		expect(inputOf(preset.content?.({ config: {} })?.config)).toEqual(['.acme.yml'])
		expect(preset.content?.({ config: {} })?.readme).toBeUndefined()
		expect(preset.schema?.(z)).toBeDefined()
		const result = await preset.get({ config: { skipError: true, skipWarn: true, timeout: 1000 } })
		expect(result.url).toBe('https://gitea.test')
		expect(result.repos).toHaveLength(1)
		expect(result.repos[0]?.content?.logo?.content).toBe(
			'https://gitea.test/acme/demo/raw/branch/main/docs/logo.png',
		)
		await expect(setGiteaPreset({ url: 'ftp://gitea.test', user: 'acme' }).get({ config: {} })).rejects.toThrow(
			'protocol',
		)
	})
})
