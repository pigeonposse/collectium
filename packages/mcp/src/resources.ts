import { readFile } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js'

import { extractCachedPreset, readCachedData } from './cache'
import { getPresetContent, serializeContentSchemas } from './schemas'
import { toJsonSchemaSafe } from './utils'

import type { CollectiumMcpOptions, McpCacheOptions } from './types'
import type { CacheSource } from './cache'
import type { Collectium, CollectiumConfig, PresetMap } from '@collectium/core'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

type ResourceContext = {
	server: McpServer
	collectium: Collectium
	presets: PresetMap
	config: CollectiumConfig
	docsRoots: string[]
	schemaRoots: string[]
	cache?: McpCacheOptions
}

const scanFiles = (root: string, extensions: string[], base = ''): string[] => {
	let entries
	try {
		entries = readdirSync(join(root, base), { withFileTypes: true })
	} catch {
		return []
	}
	const files: string[] = []
	for (const entry of entries) {
		if (entry.name === 'node_modules' || entry.name === '.git') continue
		const relative = base ? `${base}/${entry.name}` : entry.name
		if (entry.isDirectory()) {
			files.push(...scanFiles(root, extensions, relative))
		} else if (extensions.some(extension => entry.name.endsWith(extension))) {
			files.push(relative)
		}
		if (files.length > 1000) break
	}
	return files
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/')
const decodeVar = (value: string | string[] | undefined): string =>
	decodeURIComponent(Array.isArray(value) ? (value[0] ?? '') : (value ?? ''))

/**
 * Register documentation, generated schema and cached-data resources.
 *
 * @param {ResourceContext} ctx - Server context.
 */
export const registerResources = (ctx: ResourceContext) => {
	const registered = new Set<string>()

	for (const root of ctx.docsRoots) {
		for (const relative of scanFiles(root, ['.md', '.mdx'])) {
			const uri = `collectium://docs/${encodePath(relative)}`
			if (registered.has(uri)) continue
			registered.add(uri)
			const filePath = join(root, relative)
			ctx.server.registerResource(
				`docs:${relative}`,
				uri,
				{
					mimeType: 'text/markdown',
					description: `Collectium documentation: ${relative}`,
				},
				async requestUri => ({
					contents: [
						{
							uri: requestUri.href,
							mimeType: 'text/markdown',
							text: await readFile(filePath, 'utf-8'),
						},
					],
				}),
			)
		}
	}

	for (const root of ctx.schemaRoots) {
		for (const relative of scanFiles(root, ['.json'])) {
			const uri = `collectium://schemas/${encodePath(relative)}`
			if (registered.has(uri) || registered.has(`file:${root}:${relative}`)) continue
			registered.add(`file:${root}:${relative}`)
			if (registered.has(uri)) continue
			registered.add(uri)
			const filePath = join(root, relative)
			ctx.server.registerResource(
				`schema:${relative}`,
				uri,
				{
					mimeType: 'application/json',
					description: `Generated schema/OpenAPI file: ${relative}`,
				},
				async requestUri => ({
					contents: [
						{
							uri: requestUri.href,
							mimeType: 'application/json',
							text: await readFile(filePath, 'utf-8'),
						},
					],
				}),
			)
		}
	}

	for (const [id, entry] of Object.entries(ctx.collectium.presets)) {
		const resultSchema = toJsonSchemaSafe(entry.schema, 'output')
		const resultUri = `collectium://schema/preset/${encodeURIComponent(id)}`
		ctx.server.registerResource(
			`schema:preset:${id}`,
			resultUri,
			{
				mimeType: 'application/json',
				description: `JSON Schema of the ${id} preset result`,
			},
			async requestUri => ({
				contents: [
					{
						uri: requestUri.href,
						mimeType: 'application/json',
						text: JSON.stringify(resultSchema, null, 2),
					},
				],
			}),
		)

		const contentMap = getPresetContent(entry.definition, ctx.config)
		if (contentMap && Object.keys(contentMap).length > 0) {
			const contentSchema = serializeContentSchemas(contentMap)
			const contentUri = `collectium://schema/content/${encodeURIComponent(id)}`
			ctx.server.registerResource(
				`schema:content:${id}`,
				contentUri,
				{
					mimeType: 'application/json',
					description: `JSON Schemas of the ${id} preset content files`,
				},
				async requestUri => ({
					contents: [
						{
							uri: requestUri.href,
							mimeType: 'application/json',
							text: JSON.stringify(contentSchema, null, 2),
						},
					],
				}),
			)
		}
	}

	if (ctx.cache?.local || ctx.cache?.sqlite) {
		const sources: CacheSource[] = []
		if (ctx.cache.local) sources.push('local')
		if (ctx.cache.sqlite) sources.push('sqlite')
		const presetIds = ['all', ...Object.keys(ctx.presets)]
		const template = new ResourceTemplate('collectium://cache/{source}/{preset}', {
			list: async () => ({
				resources: sources.flatMap(source =>
					presetIds.map(preset => ({
						uri: `collectium://cache/${source}/${encodeURIComponent(preset)}`,
						name: `cache:${source}:${preset}`,
						mimeType: 'application/json',
						description: `Latest cached ${preset} data (${source})`,
					})),
				),
			}),
			complete: {
				source: () => sources,
				preset: () => presetIds,
			},
		})
		ctx.server.registerResource(
			'cached-data',
			template,
			{
				mimeType: 'application/json',
				description: 'Latest cached data from @collectium/api/local or @collectium/api/sqlite',
			},
			async (uri, variables) => {
				const source = decodeVar(variables.source) as CacheSource
				if (!sources.includes(source)) throw new Error(`Unsupported cache source: ${source}`)
				const preset = decodeVar(variables.preset)
				const cached = await readCachedData(ctx.cache, source)
				const data = extractCachedPreset(cached.data, preset)
				return {
					contents: [
						{
							uri: uri.href,
							mimeType: 'application/json',
							text: JSON.stringify(data, null, 2),
						},
					],
				}
			},
		)
	}
}

export const resolveResourceRoots = (options: Pick<CollectiumMcpOptions, 'docsDir' | 'schemasDir'>) => {
	const docsCandidates = options.docsDir
		? Array.isArray(options.docsDir)
			? options.docsDir
			: [options.docsDir]
		: process.env.COLLECTIUM_MCP_DOCS_DIR
			? [process.env.COLLECTIUM_MCP_DOCS_DIR]
			: [resolve(process.cwd(), 'docs')]
	const schemaCandidates = options.schemasDir
		? Array.isArray(options.schemasDir)
			? options.schemasDir
			: [options.schemasDir]
		: process.env.COLLECTIUM_MCP_SCHEMAS_DIR
			? [process.env.COLLECTIUM_MCP_SCHEMAS_DIR]
			: [resolve(process.cwd(), 'build')]
	return {
		docsRoots: docsCandidates.map(value => resolve(value)),
		schemaRoots: schemaCandidates.map(value => resolve(value)),
	}
}
