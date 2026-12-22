import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { findDefaultConfig, loadMcpConfig } from './config'
import { parseCliArgs, runCli } from './cli'
import { readCachedData, resolveCacheSource } from './cache'
import { isPathInside, parseConfigOverrides, sanitizeValue, toJsonSchemaSafe } from './utils'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-mcp-cli-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

describe('MCP CLI arguments', () => {
	it('parses flags, repeatable lists and equals syntax', () => {
		const args = parseCliArgs([
			'--config=collectium.config.ts',
			'--transport',
			'http',
			'--host=127.0.0.1',
			'--port',
			'0',
			'--docs-dir',
			'docs',
			'--docs-dir=extra-docs',
			'--schemas-dir',
			'build',
			'--check-root',
			'.',
			'--data-local',
			'data.json',
			'--data-sqlite',
			'data.db',
			'--gitea-url',
			'https://gitea.test',
			'--auth-token',
			'secret',
			'--help',
		])
		expect(args).toEqual({
			config: 'collectium.config.ts',
			transport: 'http',
			host: '127.0.0.1',
			port: 0,
			docsDir: ['docs', 'extra-docs'],
			schemasDir: ['build'],
			checkRoots: ['.'],
			dataLocal: 'data.json',
			dataSqlite: 'data.db',
			giteaUrl: 'https://gitea.test',
			authToken: 'secret',
			help: true,
		})
	})

	it('rejects unexpected, unknown and invalid arguments', () => {
		expect(() => parseCliArgs(['unexpected'])).toThrow('Unexpected argument')
		expect(() => parseCliArgs(['--unknown', 'x'])).toThrow('Unknown flag')
		expect(() => parseCliArgs(['--port'])).toThrow('Missing value')
		expect(() => parseCliArgs(['--port', '99999'])).toThrow('Invalid port')
		expect(() => parseCliArgs(['--transport', 'websocket'])).toThrow('Invalid transport')
	})

	it('prints help and version and loads configs from disk', async () => {
		const logs: string[] = []
		vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
			logs.push(args.join(' '))
		})
		await runCli(['--help'])
		expect(logs.join('\n')).toContain('collectium-mcp')
		await runCli(['--version'])
		expect(logs.length).toBeGreaterThan(1)

		const configPath = join(dir, 'mcply.config.ts')
		await writeFile(
			configPath,
			`export default { preset: {}, config: { skipError: true }, mcp: { name: 'custom', checkRoots: ['.'] } }`,
		)
		const loaded = await loadMcpConfig(configPath)
		expect(loaded.mcp?.name).toBe('custom')
		expect(loaded.config?.skipError).toBe(true)
		await writeFile(join(dir, 'collectium.config.js'), 'export default { preset: {} }')
		expect(await findDefaultConfig(dir)).toBe(join(dir, 'collectium.config.js'))
		expect(await findDefaultConfig(join(dir, 'missing'))).toBeUndefined()
		await expect(loadMcpConfig(join(dir, 'missing'))).rejects.toThrow('Config file not found')
	})

	it('starts an HTTP server from CLI options and returns run result', async () => {
		const configPath = join(dir, 'collectium.config.ts')
		await writeFile(
			configPath,
			`export default { preset: { demo: { get: () => ({ ok: true }), schema: (z: any) => z.object({ ok: z.boolean() }) } }, mcp: { name: 'cli-test' } }`,
		)
		const result = await runCli(['--config', configPath, '--transport', 'http', '--port', '0'])
		expect(result.http).toBeDefined()
		expect(result.options.transport).toBe('http')
		const health = await fetch(`${result.http?.url}/health`)
		expect(health.status).toBe(200)
		await result.http?.close()
	})
})

describe('cache and utility helpers', () => {
	it('reads local cache and validates cache configuration', async () => {
		const file = join(dir, 'data.json')
		await writeFile(file, JSON.stringify({ preset: { demo: { ok: true } } }))
		expect(resolveCacheSource({ local: file })).toEqual({ source: 'local', path: file })
		const cached = await readCachedData({ local: file })
		expect(cached.source).toBe('local')
		expect(cached.data).toEqual({ preset: { demo: { ok: true } } })
		expect(() => resolveCacheSource(undefined)).toThrow('No cached data configured')
		expect(() => resolveCacheSource({ local: file }, 'sqlite')).toThrow('not configured')
		await expect(readCachedData({ local: join(dir, 'missing.json') })).rejects.toThrow()
	})

	it.skipIf(Number(process.versions.node.split('.')[0]) < 22)('reads snapshots from SQLite caches', async () => {
		const { DatabaseSync } = await import('node:sqlite')
		const file = join(dir, 'data.db')
		const db = new DatabaseSync(file)
		db.exec('CREATE TABLE app_data (key TEXT PRIMARY KEY, value TEXT)')
		db.prepare('INSERT INTO app_data (key, value) VALUES (?, ?)').run(
			'all_data',
			JSON.stringify({ preset: { demo: { ok: true } } }),
		)
		db.close()
		const cached = await readCachedData({ sqlite: file }, 'sqlite')
		expect(cached.source).toBe('sqlite')
		expect(cached.data).toEqual({ preset: { demo: { ok: true } } })
	})

	it('sanitizes sensitive values and converts schemas safely', () => {
		const circular: Record<string, unknown> = { token: 'secret', author: 'Angelo', fn: () => true }
		circular.self = circular
		expect(sanitizeValue(circular)).toEqual({
			token: '***',
			author: 'Angelo',
			fn: '[Function]',
			self: '[Circular]',
		})
		expect(sanitizeValue(new Date('2026-01-01T00:00:00Z'))).toBe('2026-01-01T00:00:00.000Z')
		expect(sanitizeValue([1, 'a', null])).toEqual([1, 'a', null])
		expect(sanitizeValue(10n)).toBe('10')
		expect(isPathInside('/tmp/root', '/tmp/root/a')).toBe(true)
		expect(isPathInside('/tmp/root', '/tmp/other')).toBe(false)
		expect(parseConfigOverrides(undefined)).toEqual({})
		expect(parseConfigOverrides({ timeout: 100, retries: 1 })).toEqual({ timeout: 100, retries: 1 })
		expect(toJsonSchemaSafe({ safeParse: () => ({}) } as never)).toHaveProperty('error')
	})
})
