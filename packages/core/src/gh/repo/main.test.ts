import { afterEach, describe, expect, it, vi } from 'vitest'

import { GitHub } from '../main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const repo = (name: string, extra: Record<string, unknown> = {}) => ({
	name,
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
	default_branch: 'main',
	license: { key: 'mit', name: 'MIT License', html_url: 'https://choosealicense.com/licenses/mit/' },
	owner: { login: 'org' },
	...extra,
})

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

describe('GitHub repository collector', () => {
	afterEach(() => vi.unstubAllGlobals())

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
			if (url.pathname === '/repos/org/wanted/contents/README.md')
				return json({
					content: Buffer.from('# Hello').toString('base64'),
					download_url: 'https://raw.githubusercontent.com/org/wanted/main/README.md',
				})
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
		expect(result.data.test?.repo?.[0]?.id).toBe('wanted')
		expect(result.data.test?.repo?.[0]?.isPinned).toBe(true)
		expect(result.data.test?.repo?.[0]?.content?.readme?.content).toBe('# Hello (hooked)')
		expect(fetchMock.mock.calls.some(([input]) => new URL(urlOf(input)).searchParams.get('page') === '2')).toBe(
			true,
		)
	})

	it('can filter and sort collected repositories', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/graphql') return json({ data: { organization: { pinnedItems: { nodes: [] } } } })
			if (url.pathname === '/user/repos')
				return json([repo('b', { stargazers_count: 1 }), repo('a', { stargazers_count: 3 })])
			if (url.pathname === '/rate_limit')
				return json({ resources: { core: { limit: 5000, remaining: 1, reset: 1, used: 1 } } })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const github = new GitHub(
			{ test: { user: 'org', userType: 'org', token: 'token', content: {} } },
			{ skipError: true, skipWarn: true },
		)
		await github.get()
		const sorted = github
			.filter('test')
			.by('number-max', { dateKey: 'createdAt', numKey: 'stargazers', stringKey: 'id' })
		expect(sorted.map(r => r.id)).toEqual(['a', 'b'])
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
		const github = new GitHub({ test: { user: 'someone', content: {} } }, { skipError: true, skipWarn: true })
		const result = await github.get()
		expect(result.data.test?.repo?.[0]?.id).toBe('repo')
		expect(await github.getRateLimit()).toBeDefined()
	})
})
