import { afterEach, describe, expect, it, vi } from 'vitest'

import { GitHub } from '../main'
import { GitHubRepo } from './main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const repo = (name: string, extra: Record<string, unknown> = {}) => ({
	name,
	full_name: `org/${name}`,
	html_url: `https://github.com/org/${name}`,
	description: 'desc',
	homepage: 'https://example.test',
	fork: false,
	is_template: false,
	archived: false,
	disabled: false,
	private: false,
	size: 10,
	open_issues_count: 0,
	forks_count: 0,
	watchers: 1,
	stargazers_count: 2,
	topics: ['test'],
	language: 'TypeScript',
	created_at: '2024-01-01T00:00:00Z',
	updated_at: '2024-01-02T00:00:00Z',
	pushed_at: '2024-01-03T00:00:00Z',
	default_branch: 'main',
	license: { key: 'mit', name: 'MIT License', html_url: 'https://choosealicense.com/licenses/mit/' },
	owner: { login: 'org' },
	...extra,
})

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

const contentFile = (text: string) =>
	json({
		content: Buffer.from(text).toString('base64'),
		download_url: 'https://raw.githubusercontent.com/org/wanted/main/README.md',
	})

describe('GitHub repository collector', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
		vi.restoreAllMocks()
	})

	it('paginates repositories, validates content and applies hooks', async () => {
		const page1 = Array.from({ length: 100 }, (_, i) => repo(`other-${i}`))
		const page2 = [repo('wanted')]
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/graphql')
				return json({ data: { organization: { pinnedItems: { nodes: [{ name: 'wanted' }] } } } })
			if (url.pathname === '/user/repos') {
				const page = Number(url.searchParams.get('page') || 1)
				return json(page === 1 ? page1 : page2)
			}
			if (url.pathname === '/repos/org/wanted/contents/README.md') return contentFile('# Hello')
			if (url.pathname === '/repos/org/wanted/releases') return json([])
			if (url.pathname === '/rate_limit')
				return json({
					resources: { core: { limit: 5000, remaining: 4999, reset: 1, used: 1 } },
				})
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)

		const github = new GitHub(
			{
				test: {
					user: 'org',
					userType: 'org',
					token: 'token',
					repos: ['wanted'],
					maxPages: 2,
					includeUser: false,
					content: {
						readme: {
							input: 'README.md',
							schema: zod => zod.string(),
						},
					},
					hook: {
						onContent: ({ content }) => `${String(content)} (hooked)`,
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)

		const result = await github.get()
		expect(result.rate).toEqual({ limit: 5000, remaining: 4999, reset: 1, used: 1 })
		expect(result.data.test?.repo).toHaveLength(1)
		expect(result.data.test?.user).toBeUndefined()
		const wanted = result.data.test?.repo?.[0]
		expect(wanted?.id).toBe('wanted')
		expect(wanted?.fullName).toBe('org/wanted')
		expect(wanted?.owner).toBe('org')
		expect(wanted?.pushedAt).toBe('2024-01-03T00:00:00Z')
		expect(wanted?.isPinned).toBe(true)
		expect(wanted?.content?.readme?.content).toBe('# Hello (hooked)')
		expect(fetchMock.mock.calls.some(([input]) => new URL(urlOf(input)).searchParams.get('page') === '2')).toBe(
			true,
		)
	})

	it('can filter and sort collected repositories', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/user/repos')
				return json([repo('b', { stargazers_count: 1 }), repo('a', { stargazers_count: 3 })])
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'org',
					userType: 'org',
					token: 'token',
					content: {},
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.rate).toBe(false)
		const sorted = github.filter('test').by('number-max', {
			dateKey: 'createdAt',
			numKey: 'stargazers',
			stringKey: 'id',
		})
		expect(sorted.map(r => r.id)).toEqual(['a', 'b'])
	})

	it('supports org/user listing sources, visibility and repository filters before content requests', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/orgs/org/repos') {
				expect(url.searchParams.get('type')).toBe('public')
				return json([
					repo('public'),
					repo('private', { private: true }),
					repo('forked', { fork: true }),
					repo('archived', { archived: true }),
					repo('disabled', { disabled: true }),
					repo('excluded'),
					repo('not-matched'),
				])
			}
			if (url.pathname === '/repos/org/public/contents/package.json') return json({ message: 'not found' }, 404)
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'org',
					userType: 'org',
					repoSource: 'org',
					visibility: 'public',
					includeForks: false,
					includeArchived: false,
					includeDisabled: false,
					excludeRepos: ['org/excluded'],
					repos: ['public', 'private', 'forked', 'archived', 'disabled', 'excluded'],
					content: { package: 'package.json' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.data.test?.repo?.map(item => item.id)).toEqual(['public'])
		const contentPaths = fetchMock.mock.calls
			.map(([input]) => new URL(urlOf(input)).pathname)
			.filter(path => path.includes('/contents/'))
		expect(contentPaths).toEqual(['/repos/org/public/contents/package.json'])
	})

	it('supports user and authenticated repo sources and contributor filtering', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos') return json([repo('a', { owner: { login: 'someone' } })])
			if (url.pathname === '/repos/someone/a/contributors') return json([{ login: 'alice' }, { login: 'bob' }])
			if (url.pathname === '/user/repos') return json([repo('auth-repo', { owner: { login: 'someone' } })])
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const userGithub = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					content: {},
					contributor: 'alice',
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const userResult = await userGithub.get()
		expect(userResult.data.test?.repo).toHaveLength(1)
		expect(userResult.data.test?.repo?.[0]?.fullName).toBe('org/a')

		const authGithub = new GitHub(
			{
				test: {
					user: 'someone',
					userType: 'user',
					token: 'token',
					repoSource: 'authenticated',
					content: {},
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const authResult = await authGithub.get()
		expect(authResult.data.test?.repo?.[0]?.id).toBe('auth-repo')
		expect(
			fetchMock.mock.calls.some(([input]) => new URL(urlOf(input)).pathname === '/repos/someone/a/contributors'),
		).toBe(true)
	})

	it('uses repository default branch when branchMode is repository and fixed branch otherwise', async () => {
		const refs: (string | null)[] = []
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos')
				return json([repo('master-repo', { owner: { login: 'someone' }, default_branch: 'master' })])
			if (url.pathname === '/repos/someone/master-repo/contents/README.md') {
				refs.push(url.searchParams.get('ref'))
				return contentFile('# Master')
			}
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const repositoryBranch = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					branchMode: 'repository',
					content: { readme: 'README.md' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await repositoryBranch.get()
		expect(refs).toEqual(['master'])
		expect(result.data.test?.repo?.[0]?.content?.readme?.url).toBe(
			'https://raw.githubusercontent.com/someone/master-repo/master/README.md',
		)

		const fixedBranch = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					branch: 'develop',
					branchMode: 'fixed',
					content: { readme: 'README.md' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		await fixedBranch.get()
		expect(refs).toEqual(['master', 'develop'])
	})

	it('skips filtered repositories before requesting content and releases', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos')
				return json([
					repo('keep', { owner: { login: 'someone' } }),
					repo('filtered', { owner: { login: 'someone' } }),
					repo('discarded', { owner: { login: 'someone' } }),
				])
			if (url.pathname.includes('/contents/package.json')) return contentFile('{}')
			if (url.pathname.includes('/releases')) return json([])
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					releases: true,
					content: { package: 'package.json' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
					hook: {
						filterRepo: ({ repo }) => repo.id === 'keep',
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.data.test?.repo?.map(item => item.id)).toEqual(['keep'])
		const paths = fetchMock.mock.calls.map(([input]) => new URL(urlOf(input)).pathname)
		expect(paths.filter(path => path.includes('/contents/'))).toEqual(['/repos/someone/keep/contents/package.json'])
		expect(paths.filter(path => path.includes('/releases'))).toEqual(['/repos/someone/keep/releases'])
	})

	it('omits optional user, social, funding, teams, pinned and rate limit requests', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone')
				return json({
					login: 'someone',
					avatar_url: 'a',
					public_repos: 1,
					followers: 0,
					html_url: 'https://github.com/someone',
				})
			if (url.pathname === '/users/someone/repos') return json([repo('demo', { owner: { login: 'someone' } })])
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					content: {},
					includeSocial: false,
					includeFunding: false,
					includeTeams: false,
					includePinned: false,
					includeRateLimit: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.rate).toBe(false)
		expect(result.data.test?.user).toMatchObject({ id: 'someone' })
		expect(result.data.test?.user?.social).toBeUndefined()
		expect(result.data.test?.user?.funding).toBeUndefined()
		expect(result.data.test?.user?.teams).toBeUndefined()
		const paths = fetchMock.mock.calls.map(([input]) => new URL(urlOf(input)).pathname)
		expect(paths.some(path => path.includes('graphql'))).toBe(false)
		expect(paths.some(path => path.includes('social_accounts'))).toBe(false)
		expect(paths.some(path => path.includes('funding'))).toBe(false)
		expect(paths.some(path => path.includes('rate_limit'))).toBe(false)
		expect(paths.some(path => path.includes('/orgs/'))).toBe(false)
	})

	it('handles unauthenticated users and rate limit failures', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/graphql') return json({ data: { user: { pinnedItems: { nodes: [] } } } })
			if (url.pathname === '/users/someone/repos') return json([repo('repo', { owner: { login: 'someone' } })])
			if (url.pathname === '/rate_limit')
				return json({ resources: { core: { limit: 10, remaining: 9, reset: 1, used: 1 } } })
			if (url.pathname === '/users/someone')
				return json({
					login: 'someone',
					avatar_url: 'a',
					public_repos: 1,
					followers: 0,
					html_url: 'https://github.com/someone',
				})
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{ test: { user: 'someone', content: {}, includeSocial: false, includeFunding: false } },
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.data.test?.repo?.[0]?.id).toBe('repo')
		const failingFetch = vi.fn(async () => json({ message: 'fail' }, 404))
		vi.stubGlobal('fetch', failingFetch)
		await expect(github.getRateLimit()).rejects.toThrow('404')
	})

	it('normalizes concurrency defaults and invalid values', () => {
		const make = (concurrency?: number) =>
			new GitHubRepo({
				user: 'acme',
				content: {},
				...(concurrency === undefined ? {} : { concurrency }),
			})
		expect(make().opts.concurrency).toBe(4)
		expect(make(0).opts.concurrency).toBe(1)
		expect(make(-3).opts.concurrency).toBe(1)
		expect(make(Number.NaN).opts.concurrency).toBe(4)
		expect(make(Number.POSITIVE_INFINITY).opts.concurrency).toBe(4)
		expect(make(2.9).opts.concurrency).toBe(2)
	})

	it('processes repositories with bounded concurrency and preserves input order', async () => {
		const names = ['a', 'b', 'c', 'd', 'e']
		const delays: Record<string, number> = { a: 35, b: 1, c: 25, d: 1, e: 10 }
		let active = 0
		let maxActive = 0
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos')
				return json(names.map(name => repo(name, { owner: { login: 'someone' } })))
			if (url.pathname.includes('/contents/package.json')) {
				const name = url.pathname.split('/')[3] ?? ''
				active++
				maxActive = Math.max(maxActive, active)
				await new Promise(resolve => setTimeout(resolve, delays[name] ?? 1))
				active--
				return contentFile('{}')
			}
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					concurrency: 2,
					content: { package: 'package.json' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(maxActive).toBeLessThanOrEqual(2)
		expect(maxActive).toBe(2)
		expect(result.data.test?.repo?.map(item => item.id)).toEqual(names)
	})

	it('serializes repository processing when concurrency is 1', async () => {
		const names = ['a', 'b', 'c']
		let active = 0
		let maxActive = 0
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos')
				return json(names.map(name => repo(name, { owner: { login: 'someone' } })))
			if (url.pathname.includes('/contents/package.json')) {
				active++
				maxActive = Math.max(maxActive, active)
				await new Promise(resolve => setTimeout(resolve, 5))
				active--
				return contentFile('{}')
			}
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					concurrency: 1,
					content: { package: 'package.json' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(maxActive).toBe(1)
		expect(result.data.test?.repo?.map(item => item.id)).toEqual(names)
	})

	it('uses the repository owner for contents, releases and raw URLs', async () => {
		const paths: string[] = []
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			paths.push(url.pathname)
			if (url.pathname === '/user/repos')
				return json([repo('demo', { full_name: 'other/demo', owner: { login: 'other' } })])
			if (url.pathname === '/repos/other/demo/contents/package.json') return contentFile('{}')
			if (url.pathname === '/repos/other/demo/releases')
				return json([
					{
						html_url: 'https://github.com/other/demo/releases/tag/v1',
						tag_name: 'v1',
						name: 'v1',
						created_at: '2024-01-01T00:00:00Z',
						assets: [],
					},
				])
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'me',
					userType: 'user',
					token: 'token',
					repoSource: 'authenticated',
					releases: true,
					content: { package: 'package.json' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		expect(result.data.test?.repo?.[0]?.owner).toBe('other')
		expect(result.data.test?.repo?.[0]?.content?.package?.url).toBe(
			'https://raw.githubusercontent.com/other/demo/main/package.json',
		)
		expect(paths).toContain('/repos/other/demo/contents/package.json')
		expect(paths).toContain('/repos/other/demo/releases')
	})

	it('returns image URLs without parsing image content', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone/repos') return json([repo('demo', { owner: { login: 'someone' } })])
			if (url.pathname === '/repos/someone/demo/contents/docs/banner.webp')
				return json({ content: Buffer.from('binary-image-bytes').toString('base64') })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{
				test: {
					user: 'someone',
					repoSource: 'user',
					content: { banner: 'docs/banner.webp' },
					includePinned: false,
					includeRateLimit: false,
					includeUser: false,
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const result = await github.get()
		const rawUrl = 'https://raw.githubusercontent.com/someone/demo/main/docs/banner.webp'
		expect(result.data.test?.repo?.[0]?.content?.banner).toEqual({ url: rawUrl, content: rawUrl })
	})
})
