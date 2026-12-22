import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { buildSchema } from './schema'

import { Collectium } from '@collectium/core'

type Any = any

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-builder-schema-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
})

describe('buildSchema', () => {
	it('writes JSON Schema files from preset content definitions', async () => {
		const collectium = new Collectium(
			{
				preset: {
					demo: {
						get: async () => ({ ok: true }),
						content: () => ({
							package: {
								input: 'package.json',
								schema: (z: Any) =>
									z.object({
										name: z.string(),
										nested: z
											.object({})
											.passthrough()
											.transform((value: Any) => value)
											.optional(),
									}),
							},
						}),
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)
		await buildSchema({ input: collectium, output: dir })
		const schema = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'))
		expect(schema.type).toBe('object')
		expect(schema.properties.name.type).toBe('string')
		expect(schema.required).toContain('name')
	})

	it('groups schemas by preset when multiple presets expose content', async () => {
		const collectium = new Collectium(
			{
				preset: {
					first: {
						get: async () => ({}),
						content: () => ({
							config: { input: 'a.json', schema: (z: Any) => z.object({ a: z.string() }) },
						}),
					},
					second: {
						get: async () => ({}),
						content: () => ({
							config: { input: 'b.json', schema: (z: Any) => z.object({ b: z.string() }) },
						}),
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)
		await buildSchema({ input: collectium, output: dir })
		expect(JSON.parse(await readFile(join(dir, 'first', 'config.json'), 'utf8')).type).toBe('object')
		expect(JSON.parse(await readFile(join(dir, 'second', 'config.json'), 'utf8')).type).toBe('object')
	})

	it('skips content entries without schemas and reports when nothing is generated', async () => {
		const collectium = new Collectium(
			{
				preset: {
					empty: {
						get: async () => ({}),
						content: () => ({ readme: 'README.md' }),
					},
				},
			},
			{ skipError: true, skipWarn: true },
		)
		const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
		await buildSchema({ input: collectium, output: dir })
		expect(error).toHaveBeenCalled()
	})
})
