import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { z } from '@collectium/core'

import { Checker } from './main'

import type { CollectiumOpts } from '@collectium/core'
import type { ContentSchemaMap } from '@collectium/core'

let dir = ''

const { exitMock } = vi.hoisted(() => ({ exitMock: vi.fn() }))
vi.mock('node:process', async importOriginal => {
	const actual = await importOriginal<typeof import('node:process')>()
	return { ...actual, exit: exitMock }
})

const makePresetConfig = (
	content: ContentSchemaMap | undefined = {
		package: {
			input: 'package.json',
			schema: zod => zod.object({ name: zod.string(), version: zod.string() }),
		},
	},
): CollectiumOpts => ({
	preset: {
		demo: {
			get: async () => ({}),
			content: () => content,
		},
	},
})

beforeEach(async () => {
	const { mkdtemp } = await import('node:fs/promises')
	const { tmpdir } = await import('node:os')
	const { join } = await import('node:path')
	dir = await mkdtemp(join(tmpdir(), 'collectium-check-'))
	exitMock.mockReset()
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'warn').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(async () => {
	const { rm } = await import('node:fs/promises')
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
})

describe('Checker', () => {
	it('validates matching files against the provided schema', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'demo', version: '1.0.0' }))
		const checker = new Checker(makePresetConfig())
		await checker.run('demo', { cwd: dir })
		expect(exitMock).not.toHaveBeenCalled()
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Successfully checked'))
	})

	it('reports validation errors and exits with code 1', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 123 }))
		const checker = new Checker(makePresetConfig())
		await checker.run('demo', { cwd: dir })
		expect(exitMock).toHaveBeenCalledWith(1)
		expect(console.error).toHaveBeenCalled()
	})

	it('reports missing required files through schema validation', async () => {
		const checker = new Checker(makePresetConfig())
		await checker.run('demo', { cwd: dir })
		expect(exitMock).toHaveBeenCalledWith(1)
	})

	it('accepts files without a schema and missing preset ids', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'package.json'), '{}')
		const checker = new Checker(
			makePresetConfig({
				package: { input: 'package.json' },
				readme: 'README.md',
			}),
		)
		await checker.run('demo', { cwd: dir })
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Any schema provided'))
		await checker.run('unknown', { cwd: dir })
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('Nothing to check'))
	})

	it('handles preset content factories returning undefined', async () => {
		const checker = new Checker({
			preset: { demo: { get: async () => ({}), content: () => undefined } },
		})
		await checker.run('demo', { cwd: dir })
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('Nothing to check'))
	})

	it('loads options from a configuration file path', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'demo' }))
		const configPath = join(dir, 'config.ts')
		await writeFile(
			configPath,
			`export default {
				preset: {
					demo: {
						get: async () => ({}),
						content: () => ({
							package: {
								input: 'package.json',
								schema: (z: any) => z.object({ name: z.string() }),
							},
						}),
					},
				},
			}`,
		)
		const checker = new Checker(configPath)
		await checker.run('demo', { cwd: dir })
		expect(exitMock).not.toHaveBeenCalled()
	})

	it('validates without exiting and returns structured results', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'demo', version: '1.0.0' }))
		const checker = new Checker(
			makePresetConfig({
				package: {
					input: 'package.json',
					schema: zod => zod.object({ name: zod.string(), version: zod.string() }),
				},
				readme: 'README.md',
				missing: { input: 'missing.json', schema: zod => zod.object({ required: zod.string() }) },
			}),
		)
		const valid = await checker.validate('demo', { cwd: dir })
		expect(valid.valid).toBe(false)
		expect(valid.entries).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ key: 'package', valid: true }),
				expect.objectContaining({ key: 'readme', valid: true, skipped: true }),
				expect.objectContaining({ key: 'missing', valid: false }),
			]),
		)
		expect(valid.errors).toHaveLength(1)

		await writeFile(join(dir, 'valid.json'), JSON.stringify({ required: 'yes' }))
		const validChecker = new Checker(
			makePresetConfig({
				missing: { input: 'valid.json', schema: zod => zod.object({ required: zod.string() }) },
			}),
		)
		await expect(validChecker.validate('demo', { cwd: dir })).resolves.toMatchObject({
			valid: true,
			errors: [],
		})
		const unknown = await validChecker.validate('unknown', { cwd: dir })
		expect(unknown.valid).toBe(false)
		expect(unknown.errors[0]).toContain('Nothing to check')
	})

	it('surfaces non-JSON content as validation failures', async () => {
		const { writeFile } = await import('node:fs/promises')
		const { join } = await import('node:path')
		await writeFile(join(dir, 'broken.json'), '{ invalid json')
		const checker = new Checker(
			makePresetConfig({
				broken: { input: 'broken.json', schema: zod => zod.object({ name: zod.string() }) },
			}),
		)
		await checker.run('demo', { cwd: dir })
		expect(exitMock).toHaveBeenCalledWith(1)
		expect(console.error).toHaveBeenCalled()
		expect(z).toBeDefined()
	})
})
