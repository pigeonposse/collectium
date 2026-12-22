import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { exitMock } = vi.hoisted(() => ({ exitMock: vi.fn() }))
vi.mock('node:process', async importOriginal => {
	const actual = await importOriginal<typeof import('node:process')>()
	return { ...actual, exit: exitMock }
})

import { Checker } from './main'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-check-'))
	exitMock.mockReset()
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'warn').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
})

describe('Checker', () => {
	it('validates matching files against the provided schema', async () => {
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'demo', version: '1.0.0' }))
		const checker = new Checker({
			github: {
				demo: {
					user: 'demo',
					content: {
						package: {
							input: 'package.json',
							schema: z => z.object({ name: z.string(), version: z.string() }),
						},
					},
				},
			},
		})
		await checker.run('demo', { cwd: dir })
		expect(exitMock).not.toHaveBeenCalled()
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Successfully checked'))
	})

	it('reports validation errors and exits with code 1', async () => {
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 123 }))
		const checker = new Checker({
			github: {
				demo: {
					user: 'demo',
					content: {
						package: {
							input: 'package.json',
							schema: z => z.object({ name: z.string() }),
						},
					},
				},
			},
		})
		await checker.run('demo', { cwd: dir })
		expect(exitMock).toHaveBeenCalledWith(1)
		expect(console.error).toHaveBeenCalled()
	})

	it('reports missing required files through schema validation', async () => {
		const checker = new Checker({
			github: {
				demo: {
					user: 'demo',
					content: {
						package: {
							input: 'missing.json',
							schema: z => z.object({ name: z.string() }),
						},
					},
				},
			},
		})
		await checker.run('demo', { cwd: dir })
		expect(exitMock).toHaveBeenCalledWith(1)
	})

	it('accepts files without a schema and missing collector ids', async () => {
		await writeFile(join(dir, 'package.json'), '{}')
		const checker = new Checker({
			github: { demo: { user: 'demo', content: { package: { input: 'package.json' } } } },
		})
		await checker.run('demo', { cwd: dir })
		expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Any schema provided'))
		await checker.run('unknown', { cwd: dir })
		expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('Nothing to check'))
	})

	it('loads options from a configuration file path', async () => {
		await writeFile(join(dir, 'package.json'), JSON.stringify({ name: 'demo' }))
		const configPath = join(dir, 'config.ts')
		await writeFile(
			configPath,
			`export default { github: { demo: { user: 'demo', content: { package: { input: 'package.json', schema: (z: any) => z.object({ name: z.string() }) } } } } }`,
		)
		const checker = new Checker(configPath)
		await checker.run('demo', { cwd: dir })
		expect(exitMock).not.toHaveBeenCalled()
	})
})
