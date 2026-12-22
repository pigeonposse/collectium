import { describe, expect, it } from 'vitest'

import setGithubPreset from './main'

type AfterRepo = NonNullable<
	NonNullable<NonNullable<ReturnType<typeof setGithubPreset>['github']>[string]['hook']>['afterRepo']
>
type RepoData = Parameters<AfterRepo>[0]['data']
type ContentEntry = { input?: string | string[] }

describe('setGithubPreset', () => {
	it('creates GitHub content entries, defaults and config paths', () => {
		const opts = setGithubPreset({
			id: 'acme',
			user: 'acme',
			userType: 'org',
			repos: ['demo'],
			configPath: ['.acme.yml'],
			customType: ['custom-type'],
		})
		const github = opts.github?.acme
		expect(github?.user).toBe('acme')
		expect(github?.content?.config as ContentEntry | undefined).toMatchObject({
			input: ['.acme.yml', '.acme.yaml'],
		})
		expect((github?.content?.package as ContentEntry | undefined)?.input).toBe('package.json')
		expect((github?.content?.readme as ContentEntry | undefined)?.input).toBe('README.md')
		expect((github?.content?.logo as ContentEntry | undefined)?.input).toEqual([
			'docs/public/logo.png',
			'docs/logo.png',
		])
		expect(opts.config).toEqual({ skipError: true, skipWarn: true })
	})

	it('uses data.id or data.user as fallback id', () => {
		const withUser = setGithubPreset({ user: 'someone', userType: 'user' })
		expect((withUser.github?.someone?.content?.config as ContentEntry | undefined)?.input).toEqual([
			'.someone.yml',
			'.someone.yaml',
		])
		const withId = setGithubPreset({ id: 'custom', user: 'someone' })
		expect((withId.github?.custom?.content?.config as ContentEntry | undefined)?.input).toEqual([
			'.custom.yml',
			'.custom.yaml',
		])
	})

	it('derives project web config from package.json metadata', async () => {
		const opts = setGithubPreset({
			user: 'acme',
			userType: 'org',
			repos: ['demo'],
		})
		const github = opts.github?.acme
		const afterRepo = github?.hook?.afterRepo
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
		} as unknown as RepoData

		const result = (await afterRepo!({ data, opts: github! })) as unknown as {
			content: {
				config?: {
					url?: string
					content?: {
						web: Record<
							string,
							{
								name?: string
								type?: string[]
								version?: string
								desc?: string
								logo?: string
								logoMode?: string
								banner?: string
								services?: { npm?: string }
							}
						>
					}
				}
			}
			license?: { key?: string }
			homepage?: string
			desc?: string
			tags?: string[]
		}
		expect(result.content.config?.url).toBe('https://github.com/acme/demo/blob/main/package.json')
		expect(result.content.config?.content?.web['demo-pkg']).toMatchObject({
			name: 'Demo',
			type: ['cli'],
			version: '1.2.3',
			desc: 'Demo description',
			logo: 'https://raw.githubusercontent.com/acme/demo/main/logo.png',
			logoMode: 'multiple',
			banner: 'https://raw.githubusercontent.com/acme/demo/main/banner.png',
			services: { npm: 'https://npm.demo.test' },
		})
		expect(result.license?.key).toBe('MIT')
		expect(result.homepage).toBe('https://demo.test')
		expect(result.desc).toBe('Demo description')
		expect(result.tags).toEqual(['demo', 'tool'])
	})

	it('honours extra.config=false and transforms binary content to URLs', async () => {
		const opts = setGithubPreset({ user: 'acme', userType: 'org' })
		const github = opts.github?.acme
		const data = {
			id: 'demo',
			url: 'https://github.com/acme/demo',
			content: {
				package: { content: { name: 'demo', extra: { config: false } } },
			},
		} as unknown as RepoData
		const result = (await github?.hook?.afterRepo?.({ data, opts: github })) as unknown as {
			content: { config?: unknown }
		}
		expect(result.content.config).toBeUndefined()

		const contentResult = await github?.hook?.onContent?.({
			path: 'docs/logo.png',
			content: { some: 'data' },
			url: 'https://raw.githubusercontent.com/acme/demo/main/logo.png',
			id: 'logo',
			opts: github,
		} as never)
		expect(contentResult).toBe('https://raw.githubusercontent.com/acme/demo/main/logo.png')
	})

	it('applies custom global options', () => {
		const opts = setGithubPreset({ user: 'acme' }, { config: { debug: true, skipError: false, skipWarn: false } })
		expect(opts.config).toEqual({ debug: true, skipError: false, skipWarn: false })
	})
})
