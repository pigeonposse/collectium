import { afterEach, describe, expect, it, vi } from 'vitest'

import { GitHubUser } from './main'

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

const profile = {
	login: 'someone',
	avatar_url: 'https://avatar.test/a.png',
	public_repos: 2,
	followers: 5,
	blog: 'https://blog.test',
	email: 'dev@test',
	name: 'Someone',
	bio: 'Bio',
	html_url: 'https://github.com/someone',
}

const fundingYaml = `
github: [acme]
ko_fi: [acme]
tidelift: [acme/pkg]
open_collective: [acme]
polar: [acme]
patreon: [acme]
custom: ['https://custom.test']
`

describe('GitHubUser', () => {
	it('collects profile, social accounts, funding providers and org teams', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/orgs/acme') return json({ ...profile, login: 'acme', description: 'Org desc' })
			if (url.pathname === '/users/acme/social_accounts')
				return json([
					{ provider: 'twitter', url: 'https://twitter.com/someone' },
					{ provider: 'twitter', url: 'https://opencollective.com/someone' },
					{ provider: 'unknown', url: 'https://medium.com/@someone' },
					{ provider: 'x', url: 'https://custom.test' },
				])
			if (url.pathname === '/graphql') return json({ data: { repository: { object: { text: fundingYaml } } } })
			if (url.pathname === '/orgs/acme/teams')
				return json([{ name: 'Core', slug: 'core', description: 'Core team' }])
			if (url.pathname === '/orgs/acme/teams/core/members') return json([{ login: 'alice' }])
			if (url.pathname === '/users/alice')
				return json({
					...profile,
					login: 'alice',
					blog: '',
					bio: 'Alice',
				})
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const user = new GitHubUser({ user: 'acme', userType: 'org' }, { skipError: true, skipWarn: true })
		const result = await user.get()
		expect(result).toMatchObject({
			id: 'acme',
			description: 'Org desc',
			avatar: 'https://avatar.test/a.png',
			publicRepos: 2,
			followers: 5,
		})
		expect(result?.social).toEqual([
			{ provider: 'twitter', url: 'https://twitter.com/someone' },
			{ provider: 'opencollective', url: 'https://opencollective.com/someone' },
			{ provider: 'medium', url: 'https://medium.com/@someone' },
			{ provider: 'custom', url: 'https://custom.test' },
		])
		expect(result?.funding).toEqual(
			expect.arrayContaining([
				{ provider: 'github', url: 'https://github.com/sponsors/acme' },
				{ provider: 'kofi', url: 'https://ko-fi.com/acme' },
				{ provider: 'tidelift', url: 'https://tidelift.com/subscription/pkg/acme-pkg' },
				{ provider: 'opencollective', url: 'https://opencollective.com/acme' },
				{ provider: 'polar', url: 'https://polar.sh/acme' },
				{ provider: 'patreon', url: 'https://www.patreon.com/acme' },
				{ provider: 'custom', url: 'https://custom.test' },
			]),
		)
		expect(result?.teams).toEqual([
			{
				name: 'Core',
				slug: 'core',
				desc: 'Core team',
				members: [
					{
						login: 'alice',
						avatar: 'https://avatar.test/a.png',
						github: 'https://github.com/someone',
						homepage: 'https://github.com/someone',
						name: 'Someone',
						desc: 'Alice',
						location: undefined,
					},
				],
			},
		])
	})

	it('handles errors and disabled optional sections', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/users/someone') return json(profile)
			if (url.pathname === '/users/someone/social_accounts') return json({ message: 'fail' }, 404)
			if (url.pathname === '/graphql') return json({ data: {} })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const user = new GitHubUser({ user: 'someone', userType: 'user' }, { skipError: true, skipWarn: true })
		const result = await user.get()
		expect(result?.social).toBeUndefined()
		expect(result?.funding).toBeUndefined()
		expect(result?.teams).toBeUndefined()

		const disabled = new GitHubUser(
			{ user: 'someone', includeSocial: false, includeFunding: false, includeTeams: false },
			{ skipError: true, skipWarn: true },
		)
		const disabledResult = await disabled.get()
		expect(disabledResult?.social).toBeUndefined()
		expect(disabledResult?.funding).toBeUndefined()
		expect(disabledResult?.teams).toBeUndefined()

		const badFunding = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/graphql')
				return json({ data: { repository: { object: { text: 'unknown: [x]\n' } } } })
			return json(profile)
		})
		vi.stubGlobal('fetch', badFunding)
		const fundingError = new GitHubUser(
			{ user: 'someone', includeSocial: false, includeTeams: false },
			{ skipError: true, skipWarn: false },
		)
		await expect(fundingError.get()).resolves.toBeDefined()
		expect(warn).toHaveBeenCalled()

		const failingUser = new GitHubUser({ user: 'missing' }, { skipError: true, skipWarn: true })
		failingUser.getSocial = async () => {
			throw new Error('explicit error')
		}
		await expect(failingUser.get()).resolves.toBeUndefined()
	})

	it('returns undefined when the profile request fails and respects skipError false', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => json({ message: 'not found' }, 404)),
		)
		const skipped = new GitHubUser(
			{ user: 'missing', includeSocial: false, includeFunding: false, includeTeams: false },
			{ skipError: true, skipWarn: true },
		)
		await expect(skipped.get()).resolves.toBeUndefined()

		const throwing = new GitHubUser(
			{ user: 'missing', includeSocial: false, includeFunding: false, includeTeams: false },
			{ skipError: false, skipWarn: true },
		)
		await expect(throwing.get()).rejects.toThrow('GET_USER_DATA')
	})
})
