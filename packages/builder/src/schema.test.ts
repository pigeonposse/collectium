import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Collectium } from '@collectium/core'

import { buildSchema } from './schema'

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
	it('writes JSON Schema files using Zod 4 toJSONSchema', async () => {
		const collectium = new Collectium(
			{
				github: {
					demo: {
						user: 'demo',
						content: {
							package: {
								input: 'package.json',
								schema: z =>
									z.object({
										name: z.string(),
										nested: z
											.object({})
											.passthrough()
											.transform(value => value)
											.optional(),
									}),
							},
						},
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
})
