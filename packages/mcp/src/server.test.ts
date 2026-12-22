import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { z } from 'zod'

import { createCollectiumMcpServer } from './server'

import type { PresetDefinition } from '@collectium/core'
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

let dir = ''

const demoPreset: PresetDefinition<{ hello: string; token?: string }> = {
	options: { token: 'hidden-token', nested: { apiKey: 'abc', user: 'demo' } },
	schema: zod => zod.object({ hello: zod.string(), token: zod.string().optional() }),
	content: () => ({
		config: {
			input: 'package.json',
			schema: zod => zod.object({ name: zod.string() }),
		},
	}),
	get: async () => ({ hello: 'world', token: 'returned-secret' }),
}

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

const connectClient = async (options: Parameters<typeof createCollectiumMcpServer>[0]) => {
	const server = createCollectiumMcpServer(options)
	const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
	const client = new Client({ name: 'test-client', version: '1.0.0' })
	await Promise.all([server.connect(serverTransport), client.connect(clientTransport)])
	return { server, client }
}

const textOf = (result: CallToolResult) => {
	const block = result.content.find(item => item.type === 'text') as { type: 'text'; text: string } | undefined
	return block?.text ?? ''
}

const parseTool = (result: CallToolResult) => JSON.parse(textOf(result)) as Record<string, any>

const resourceText = (contents: unknown[]) => (contents[0] as { text?: string } | undefined)?.text ?? ''

const createFixture = async () => {
	const docs = join(dir, 'docs')
	const guide = join(docs, 'guide')
	const schemas = join(dir, 'schemas')
	const project = join(dir, 'project')
	const outside = join(dir, 'outside')
	await mkdir(guide, { recursive: true })
	await mkdir(schemas, { recursive: true })
	await mkdir(project, { recursive: true })
	await mkdir(outside, { recursive: true })
	await writeFile(join(guide, 'core.md'), '# Core docs')
	await writeFile(join(schemas, 'openapi.json'), JSON.stringify({ openapi: '3.1.0' }))
	await writeFile(join(project, 'package.json'), JSON.stringify({ name: 'demo' }))
	await writeFile(join(outside, 'package.json'), JSON.stringify({ name: 'demo' }))
	const cache = join(dir, 'data.json')
	await writeFile(
		cache,
		JSON.stringify({
			preset: { demo: { hello: 'cached', token: 'cache-secret' } },
			custom: { ok: true },
			timeout: 1,
		}),
	)
	return { docs, schemas, project, outside, cache }
}

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-mcp-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'warn').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

const serverOptions = async () => {
	const fixture = await createFixture()
	return {
		...fixture,
		preset: { demo: demoPreset },
		docsDir: fixture.docs,
		schemasDir: fixture.schemas,
		cache: { local: fixture.cache },
		checkRoots: [fixture.project],
	}
}

describe('Collectium MCP server', () => {
	it('registers tools, resources, templates and prompts', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const tools = await client.listTools()
		const toolNames = tools.tools.map(tool => tool.name)
		expect(toolNames).toEqual(
			expect.arrayContaining([
				'list_presets',
				'collect_preset',
				'get_preset_schema',
				'check_project',
				'query_cached_data',
				'get_package_metadata',
				'get_repository_info',
			]),
		)
		const resources = await client.listResources()
		const uris = resources.resources.map(resource => resource.uri)
		expect(uris).toEqual(
			expect.arrayContaining([
				'collectium://docs/guide/core.md',
				'collectium://schemas/openapi.json',
				'collectium://schema/preset/demo',
				'collectium://schema/content/demo',
				'collectium://cache/local/all',
				'collectium://cache/local/demo',
			]),
		)
		const templates = await client.listResourceTemplates()
		expect(templates.resourceTemplates.some(item => item.uriTemplate.includes('collectium://cache/'))).toBe(true)
		const prompts = await client.listPrompts()
		expect(prompts.prompts.map(prompt => prompt.name)).toEqual(
			expect.arrayContaining(['analyze_downloads', 'compare_repositories', 'generate_config']),
		)
		const prompt = await client.getPrompt({
			name: 'analyze_downloads',
			arguments: { packages: 'left-pad', preset: 'demo' },
		})
		expect(JSON.stringify(prompt.messages)).toContain('left-pad')
		const compare = await client.getPrompt({
			name: 'compare_repositories',
			arguments: { platform: 'gitea', user: 'acme', repos: 'a,b' },
		})
		expect(JSON.stringify(compare.messages)).toContain('acme')
		const generated = await client.getPrompt({
			name: 'generate_config',
			arguments: { project: 'demo', goal: 'packages', provider: 'npm' },
		})
		expect(JSON.stringify(generated.messages)).toContain('defineConfig')
		await client.close()
		await server.close()
	})

	it('reads docs, generated schemas and cached data resources', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const doc = await client.readResource({ uri: 'collectium://docs/guide/core.md' })
		expect(resourceText(doc.contents)).toBe('# Core docs')
		const openapi = await client.readResource({ uri: 'collectium://schemas/openapi.json' })
		expect(resourceText(openapi.contents)).toContain('openapi')
		const presetSchema = await client.readResource({ uri: 'collectium://schema/preset/demo' })
		expect(resourceText(presetSchema.contents)).toContain('hello')
		const contentSchema = await client.readResource({ uri: 'collectium://schema/content/demo' })
		expect(resourceText(contentSchema.contents)).toContain('package.json')
		const cached = await client.readResource({ uri: 'collectium://cache/local/demo' })
		expect(JSON.parse(resourceText(cached.contents) || '{}')).toMatchObject({ hello: 'cached' })
		const all = await client.readResource({ uri: 'collectium://cache/local/all' })
		expect(JSON.parse(resourceText(all.contents) || '{}')).toHaveProperty('preset.demo')
		await client.close()
		await server.close()
	})

	it('lists presets with masked options and returns generated schemas', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const list = parseTool((await client.callTool({ name: 'list_presets', arguments: {} })) as CallToolResult)
		expect(list.configured).toEqual([
			expect.objectContaining({
				id: 'demo',
				hasSchema: true,
				contentKeys: ['config'],
				options: {
					token: '***',
					nested: { apiKey: '***', user: 'demo' },
				},
			}),
		])
		expect(list.ecosystems).toEqual(
			expect.arrayContaining(['npm', 'pypi', 'packagist', 'crates', 'dockerhub', 'wordpress']),
		)
		const schema = parseTool(
			(await client.callTool({ name: 'get_preset_schema', arguments: { preset: 'demo' } })) as CallToolResult,
		)
		expect(schema.schema.properties).toHaveProperty('hello')
		expect(schema.content.config.schema.type).toBe('object')
		const missing = (await client.callTool({
			name: 'get_preset_schema',
			arguments: { preset: 'missing' },
		})) as CallToolResult
		expect(missing.isError).toBe(true)
		await client.close()
		await server.close()
	})

	it('collects configured presets, masks output secrets and reports errors', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const result = (await client.callTool({
			name: 'collect_preset',
			arguments: { preset: 'demo', config: { timeout: 1000, retries: 0 } },
		})) as CallToolResult
		expect(result.isError).toBeFalsy()
		const payload = parseTool(result)
		expect(payload).toMatchObject({
			preset: 'demo',
			data: { hello: 'world', token: '***' },
		})
		expect(typeof payload.durationMs).toBe('number')
		const missing = (await client.callTool({
			name: 'collect_preset',
			arguments: { preset: 'unknown' },
		})) as CallToolResult
		expect(missing.isError).toBe(true)
		expect(parseTool(missing).available).toEqual(['demo'])

		const failingServer = createCollectiumMcpServer({
			preset: {
				broken: {
					get: () => {
						throw new Error('collection failed')
					},
				},
			},
		})
		const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
		const failingClient = new Client({ name: 'test-client', version: '1.0.0' })
		await Promise.all([failingServer.connect(serverTransport), failingClient.connect(clientTransport)])
		const failed = (await failingClient.callTool({
			name: 'collect_preset',
			arguments: { preset: 'broken' },
		})) as CallToolResult
		expect(failed.isError).toBe(true)
		expect(parseTool(failed).error).toBe('collection failed')
		await failingClient.close()
		await failingServer.close()
		await client.close()
		await server.close()
	})

	it('checks project files inside allowed roots and reports structured validation', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const valid = parseTool(
			(await client.callTool({
				name: 'check_project',
				arguments: { preset: 'demo' },
			})) as CallToolResult,
		)
		expect(valid).toMatchObject({ valid: true, preset: 'demo' })
		expect(valid.entries[0]).toMatchObject({ key: 'config', valid: true })

		await writeFile(join(options.project, 'package.json'), JSON.stringify({ name: 123 }))
		const invalid = parseTool(
			(await client.callTool({
				name: 'check_project',
				arguments: { preset: 'demo' },
			})) as CallToolResult,
		)
		expect(invalid.valid).toBe(false)
		expect(invalid.errors.length).toBeGreaterThan(0)

		const outside = (await client.callTool({
			name: 'check_project',
			arguments: { preset: 'demo', cwd: options.outside },
		})) as CallToolResult
		expect(outside.isError).toBe(true)
		expect(parseTool(outside).error).toContain('outside')

		const missingPreset = parseTool(
			(await client.callTool({
				name: 'check_project',
				arguments: { preset: 'missing' },
			})) as CallToolResult,
		)
		expect(missingPreset.valid).toBe(false)
		await client.close()
		await server.close()
	})

	it('queries cached local data and handles cache errors', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const all = parseTool((await client.callTool({ name: 'query_cached_data', arguments: {} })) as CallToolResult)
		expect(all.source).toBe('local')
		expect(all.data.preset.demo.hello).toBe('cached')
		const preset = parseTool(
			(await client.callTool({
				name: 'query_cached_data',
				arguments: { source: 'local', preset: 'demo' },
			})) as CallToolResult,
		)
		expect(preset.data).toMatchObject({ hello: 'cached', token: '***' })
		const missing = (await client.callTool({
			name: 'query_cached_data',
			arguments: { source: 'sqlite' },
		})) as CallToolResult
		expect(missing.isError).toBe(true)
		const missingPreset = (await client.callTool({
			name: 'query_cached_data',
			arguments: { preset: 'unknown' },
		})) as CallToolResult
		expect(missingPreset.isError).toBe(true)

		const noCache = await connectClient({ preset: { demo: demoPreset } })
		const noCacheResult = (await noCache.client.callTool({
			name: 'query_cached_data',
			arguments: {},
		})) as CallToolResult
		expect(noCacheResult.isError).toBe(true)
		expect(parseTool(noCacheResult).error).toContain('No cached data configured')
		await noCache.client.close()
		await noCache.server.close()
		await client.close()
		await server.close()
	})

	it('collects package metadata across wrapper ecosystems', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async (input: RequestInfo | URL) => {
				const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
				if (url.includes('registry.npmjs.org/pkg'))
					return json({
						name: 'pkg',
						'dist-tags': { latest: '1.0.0' },
						time: { '1.0.0': '2026-01-01T00:00:00Z' },
						versions: { '1.0.0': {} },
					})
				if (url.includes('api.npmjs.org/downloads/point/last-month/pkg')) return json({ downloads: 10 })
				if (url.includes('pypi.org/pypi/demo/json'))
					return json({
						info: { name: 'demo', version: '1.0.0' },
						urls: [{ upload_time_iso_8601: '2026-01-01T00:00:00Z' }],
						releases: { '1.0.0': [{}] },
					})
				if (url.includes('pypistats.org/api/packages/demo/recent'))
					return json({ data: { last_day: 1, last_week: 2, last_month: 3 } })
				if (url.includes('repo.packagist.org/p2/acme/demo.json'))
					return json({ packages: { 'acme/demo': [{ name: 'acme/demo', version: '1.0.0' }] } })
				if (url.includes('packagist.org/packages/acme/demo.json'))
					return json({ package: { downloads: { total: 5, monthly: 2, daily: 1 } } })
				if (url.includes('crates.io/api/v1/crates/demo'))
					return json({ crate: { name: 'demo', downloads: 20 }, versions: [{}] })
				if (url.includes('hub.docker.com/v2/repositories/library/nginx/'))
					return json({ name: 'nginx', namespace: 'library', pull_count: 100, star_count: 5 })
				if (url.includes('api.wordpress.org/plugins/info/'))
					return json({
						slug: 'demo-plugin',
						name: 'Demo Plugin',
						version: '1.0.0',
						active_installs: 10,
					})
				if (url.includes('api.wordpress.org/themes/info/'))
					return json({ slug: 'demo-theme', name: 'Demo Theme', version: '1.0.0', downloaded: 2 })
				return json({ message: 'not found' }, 404)
			}),
		)
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const npm = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'npm', packages: ['pkg'] },
			})) as CallToolResult,
		)
		expect(npm.ecosystem).toBe('npm')
		expect(npm.data.packages.pkg).toBeDefined()
		const pypi = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'pypi', packages: ['demo'] },
			})) as CallToolResult,
		)
		expect(pypi.data.packages.demo.metadata.version).toBe('1.0.0')
		const packagist = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'packagist', packages: ['acme/demo'] },
			})) as CallToolResult,
		)
		expect(packagist.data.packages['acme/demo']).toBeDefined()
		const crates = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'crates', packages: ['demo'] },
			})) as CallToolResult,
		)
		expect(crates.data.packages.demo.metadata.downloads).toBe(20)
		const dockerhub = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'dockerhub', packages: ['nginx'] },
			})) as CallToolResult,
		)
		expect(dockerhub.data.repositories['library/nginx'].pullCount).toBe(100)
		const wordpress = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'wordpress', packages: ['demo-plugin'] },
			})) as CallToolResult,
		)
		expect(wordpress.data.plugins['demo-plugin'].activeInstalls).toBe(10)
		const theme = parseTool(
			(await client.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'wordpress', packages: ['demo-theme'], wordpressType: 'themes' },
			})) as CallToolResult,
		)
		expect(theme).toMatchObject({ wordpressType: 'themes' })
		expect(theme.data.themes['demo-theme'].downloads).toBe(2)
		await client.close()
		await server.close()
	})

	it('collects repository metadata for GitHub and Gitea wrappers', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async (input: RequestInfo | URL) => {
				const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
				if (url.includes('api.github.com/users/octo/repos'))
					return json([
						{
							name: 'demo',
							full_name: 'octo/demo',
							owner: { login: 'octo' },
							html_url: 'https://github.com/octo/demo',
							description: 'Demo',
							fork: false,
							archived: false,
							disabled: false,
							private: false,
							stargazers_count: 5,
							forks_count: 1,
							watchers_count: 2,
							open_issues_count: 0,
							size: 10,
							topics: ['demo'],
							language: 'TypeScript',
							default_branch: 'main',
						},
					])
				if (url.includes('api.github.com/users/octo'))
					return json({ login: 'octo', avatar_url: 'a', public_repos: 1, followers: 2 })
				if (url.includes('gitea.test/api/v1/users/octo/repos'))
					return json([
						{
							name: 'demo',
							full_name: 'octo/demo',
							owner: { login: 'octo' },
							html_url: 'https://gitea.test/octo/demo',
							private: false,
							archived: false,
							fork: false,
							stars_count: 3,
							forks_count: 1,
							watchers_count: 1,
							open_issues_count: 0,
							open_pr_counter: 0,
							release_counter: 0,
							default_branch: 'main',
							topics: [],
						},
					])
				if (url.includes('gitea.test/api/v1/users/octo')) return json({ login: 'octo', followers_count: 1 })
				return json({ message: 'not found' }, 404)
			}),
		)
		const options = await serverOptions()
		const { server, client } = await connectClient({
			...options,
			giteaUrl: 'https://gitea.test',
			githubToken: '',
			giteaToken: '',
		})
		const github = parseTool(
			(await client.callTool({
				name: 'get_repository_info',
				arguments: { provider: 'github', user: 'octo', repos: ['demo'] },
			})) as CallToolResult,
		)
		expect(github.provider).toBe('github')
		expect(github.data.repos).toHaveLength(1)
		expect(github.data.repos[0]).toMatchObject({ fullName: 'octo/demo', stargazers: 5 })
		expect(github.data.repos[0].content).toBeUndefined()
		const gitea = parseTool(
			(await client.callTool({
				name: 'get_repository_info',
				arguments: { provider: 'gitea', user: 'octo', repos: ['demo'] },
			})) as CallToolResult,
		)
		expect(gitea.provider).toBe('gitea')
		expect(gitea.data.repos[0]).toMatchObject({ fullName: 'octo/demo', stars: 3 })
		const noUrl = await connectClient(options)
		const missing = (await noUrl.client.callTool({
			name: 'get_repository_info',
			arguments: { provider: 'gitea', user: 'octo' },
		})) as CallToolResult
		expect(missing.isError).toBe(true)
		expect(parseTool(missing).error).toContain('Gitea URL')
		await noUrl.client.close()
		await noUrl.server.close()
		await client.close()
		await server.close()
	})

	it('validates wrapper inputs with Zod and supports path/utility helpers', async () => {
		const options = await serverOptions()
		const { server, client } = await connectClient(options)
		const invalid = (await client
			.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'npm', packages: [] },
			})
			.catch(error => error)) as Error
		expect(JSON.stringify(invalid)).toContain('Input validation')
		const invalidService = (await client
			.callTool({
				name: 'get_package_metadata',
				arguments: { ecosystem: 'invalid', packages: ['x'] },
			})
			.catch(error => error)) as Error
		expect(JSON.stringify(invalidService)).toContain('Input validation')
		expect(z.string().parse('ok')).toBe('ok')
		await client.close()
		await server.close()
	})
})
