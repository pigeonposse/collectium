import { afterEach, describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import setGithubPreset, { deriveConfigFromPackage } from './main'

const inputOf = (entry: unknown) => {
	if (entry && typeof entry === 'object' && !Array.isArray(entry) && 'input' in entry)
		return (entry as { input?: string | string[] }).input
	return entry as string | string[] | undefined
}

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const urlOf = (input: RequestInfo | URL) =>
	typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

afterEach(() => {
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('setGithubPreset', () => {
	it('builds content entries, respects content toggles and custom inputs', () => {
		const preset = setGithubPreset({
			user: 'acme',
			userType: 'org',
			repos: ['demo'],
			configPath: ['.acme.yml'],
			customType: ['custom-type'],
			content: { readme: false, logo: false },
			contentInputs: { banner: 'docs/banner.webp' },
		})
		const content = preset.content?.({ config: {} })
		expect(inputOf(content?.config)).toEqual(['.acme.yml'])
		expect(inputOf(content?.package)).toBe('package.json')
		expect(content?.readme).toBeUndefined()
		expect(content?.logo).toBeUndefined()
		expect(inputOf(content?.banner)).toBe('docs/banner.webp')
		expect(inputOf(content?.contributing)).toBe('CONTRIBUTING.md')
		expect(inputOf(content?.codeOfConduct)).toBe('CODE_OF_CONDUCT.md')
		expect(preset.options).toMatchObject({ user: 'acme' })
		expect(preset.schema?.(z)).toBeDefined()
		const resultSchema = preset.schema?.(z)
		expect(resultSchema?.safeParse({ repos: [], rate: false }).success).toBe(true)
	})

	it('derives default config paths from the user when no configPath is provided', () => {
		const preset = setGithubPreset({ user: 'someone' })
		expect(inputOf(preset.content?.({ config: {} })?.config)).toEqual(['.someone.yml', '.someone.yaml'])
		const customPaths = setGithubPreset({ user: 'acme', configPath: ['.dovenv/pigeonposse.yml', 'pigeonposse'] })
		expect(inputOf(customPaths.content?.({ config: {} })?.config)).toEqual([
			'.dovenv/pigeonposse.yml',
			'pigeonposse.yml',
			'pigeonposse.yaml',
		])
	})

	it('derives web config from package.json metadata', () => {
		const data = {
			id: 'demo',
			url: 'https://github.com/acme/demo',
			content: {
				package: {
					url: 'https://github.com/acme/demo/blob/main/package.json',
					content: {
						name: 'demo-pkg',
						version: '1.2.3',
						description: 'Demo description',
						homepage: 'https://demo.test',
						license: 'MIT',
						keywords: ['demo', 'tool'],
						extra: {
							productName: 'Demo',
							type: 'cli',
							docsURL: 'https://docs.demo.test',
							npmURL: 'https://npm.demo.test',
						},
					},
				},
				logo: { url: 'https://raw.githubusercontent.com/acme/demo/main/logo.png' },
				banner: { url: 'https://raw.githubusercontent.com/acme/demo/main/banner.png' },
			},
		}
		const result: any = deriveConfigFromPackage(data, {})
		expect(result.content.config).toEqual({
			url: 'https://github.com/acme/demo/blob/main/package.json',
			content: {
				web: {
					'demo-pkg': expect.objectContaining({
						name: 'Demo',
						type: ['cli'],
						version: '1.2.3',
						desc: 'Demo description',
						logo: 'https://raw.githubusercontent.com/acme/demo/main/logo.png',
						logoMode: 'multiple',
						banner: 'https://raw.githubusercontent.com/acme/demo/main/banner.png',
						services: { npm: 'https://npm.demo.test' },
					}),
				},
			},
		})
		expect(result.license?.key).toBe('MIT')
		expect(result.homepage).toBe('https://demo.test')
		expect(result.desc).toBe('Demo description')
		expect(result.tags).toEqual(['demo', 'tool'])
	})

	it('honours extra.config=false', () => {
		const data = {
			id: 'demo',
			content: {
				package: { content: { name: 'demo', extra: { config: false } } },
			},
		}
		const result = deriveConfigFromPackage(data, {}) as typeof data & {
			content: { config?: unknown }
		}
		expect(result.content.config).toBeUndefined()
	})

	it('collects data through the github API and applies preset hooks', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/user/repos')
				return json([
					{
						name: 'demo',
						full_name: 'acme/demo',
						owner: { login: 'acme' },
						html_url: 'https://github.com/acme/demo',
						description: 'Demo',
						fork: false,
						archived: false,
						disabled: false,
						private: false,
						open_issues_count: 0,
						forks_count: 0,
						watchers: 0,
						stargazers_count: 1,
						default_branch: 'main',
					},
				])
			if (url.pathname === '/repos/acme/demo/contents/package.json')
				return json({
					content: Buffer.from(
						JSON.stringify({
							name: 'demo',
							version: '1.0.0',
							description: 'Demo',
							extra: { productName: 'Demo', type: 'cli' },
						}),
					).toString('base64'),
				})
			if (url.pathname === '/repos/acme/demo/contents/docs/logo.png')
				return json({ content: Buffer.from('png').toString('base64') })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)

		const preset = setGithubPreset({
			user: 'acme',
			userType: 'org',
			token: 'token',
			repos: ['demo'],
			includeUser: false,
			includePinned: false,
			includeRateLimit: false,
			hook: {
				onContent: ({ content }) => (typeof content === 'string' ? `${content} (hooked)` : content),
			},
		})
		const result = await preset.get({ config: { skipError: true, skipWarn: true, retries: 0 } })
		expect(result.repos).toHaveLength(1)
		expect(result.user).toBeUndefined()
		expect(result.rate).toBe(false)
		expect(result.repos[0]?.fullName).toBe('acme/demo')
		expect(result.repos[0]?.owner).toBe('acme')
		expect(result.repos[0]?.content?.config?.content).toMatchObject({
			web: {
				demo: expect.objectContaining({ name: 'Demo', type: ['cli'] }),
			},
		})
		expect(result.repos[0]?.content?.logo?.content).toBe(
			'https://raw.githubusercontent.com/acme/demo/main/docs/logo.png (hooked)',
		)
		expect(fetchMock.mock.calls.some(([input]) => urlOf(input).includes('/graphql'))).toBe(false)
		expect(fetchMock.mock.calls.some(([input]) => urlOf(input).includes('/rate_limit'))).toBe(false)
	})

	it('returns raw URLs for webp images and exposes them to custom onContent hooks', async () => {
		const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
			const url = new URL(urlOf(input))
			if (url.pathname === '/user/repos')
				return json([
					{
						name: 'demo',
						full_name: 'acme/demo',
						owner: { login: 'acme' },
						html_url: 'https://github.com/acme/demo',
						fork: false,
						archived: false,
						disabled: false,
						private: false,
						open_issues_count: 0,
						forks_count: 0,
						watchers: 0,
						stargazers_count: 1,
						default_branch: 'main',
					},
				])
			if (url.pathname === '/repos/acme/demo/contents/docs/banner.webp')
				return json({ content: Buffer.from('binary-image-bytes').toString('base64') })
			return json({ message: 'not found' }, 404)
		})
		vi.stubGlobal('fetch', fetchMock)
		const onContent = vi.fn(({ content }: { content: unknown }) => `${String(content)}#custom`)
		const presetWithHook = setGithubPreset({
			user: 'acme',
			userType: 'org',
			token: 'token',
			repos: ['demo'],
			includeUser: false,
			includePinned: false,
			includeRateLimit: false,
			contentInputs: { banner: 'docs/banner.webp' },
			content: {
				config: false,
				package: false,
				readme: false,
				composer: false,
				security: false,
				contributing: false,
				support: false,
				codeOfConduct: false,
				logo: false,
				banner: true,
			},
			hook: { onContent },
		})
		const result = await presetWithHook.get({ config: { skipError: true, skipWarn: true, retries: 0 } })
		const rawUrl = 'https://raw.githubusercontent.com/acme/demo/main/docs/banner.webp'
		expect(result.repos[0]?.content?.banner).toEqual({ url: rawUrl, content: `${rawUrl}#custom` })
		expect(onContent).toHaveBeenCalledWith(
			expect.objectContaining({ path: 'docs/banner.webp', url: rawUrl, content: rawUrl }),
		)

		const preset = setGithubPreset({
			user: 'acme',
			userType: 'org',
			token: 'token',
			repos: ['demo'],
			includeUser: false,
			includePinned: false,
			includeRateLimit: false,
			contentInputs: { banner: 'docs/banner.webp' },
			content: {
				config: false,
				package: false,
				readme: false,
				composer: false,
				security: false,
				contributing: false,
				support: false,
				codeOfConduct: false,
				logo: false,
				banner: true,
			},
		})
		const resultWithoutHook = await preset.get({ config: { skipError: true, skipWarn: true, retries: 0 } })
		expect(resultWithoutHook.repos[0]?.content?.banner).toEqual({ url: rawUrl, content: rawUrl })
	})
})
