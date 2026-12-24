import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { afterEach, describe, expect, it, vi } from 'vitest'

const runWithArgv = async (argv: string[]) => {
	process.argv = argv
	vi.resetModules()
	const logs: string[] = []
	const errors: string[] = []
	const dirs: unknown[][] = []
	vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
		logs.push(args.join(' '))
	})
	vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
		errors.push(args.join(' '))
	})
	vi.spyOn(console, 'dir').mockImplementation((...args: unknown[]) => {
		dirs.push(args)
	})
	const { run } = await import('./index')
	await run()
	return { logs, errors, dirs }
}

let dir = ''
const originalCwd = process.cwd()

afterEach(async () => {
	process.chdir(originalCwd)
	if (dir) await rm(dir, { recursive: true, force: true })
	dir = ''
	vi.restoreAllMocks()
})

describe('CLI run with Clippium', () => {
	it('prints help and version through Clippium and preset-default flags', async () => {
		const help = await runWithArgv(['node', 'collectium', '--help'])
		expect(help.logs.join('\n')).toContain('Usage:')
		expect(help.logs.join('\n')).toContain('Global flags:')
		const version = await runWithArgv(['node', 'collectium', '--version'])
		expect(version.logs.join('\n')).toContain('Version')
	})

	it('prints command help for check', async () => {
		const result = await runWithArgv(['node', 'collectium', 'check', '--help'])
		const output = result.logs.join('\n')
		expect(output).toContain('collectium check')
		expect(output).toContain('--cwd')
	})

	it('reports missing --config flag', async () => {
		const result = await runWithArgv(['node', 'collectium', 'run'])
		expect(result.errors.join('\n')).toContain('You need to add --config flag')
	})

	it('reports invalid commands and missing required check positional', async () => {
		const invalid = await runWithArgv(['node', 'collectium', '--config', './missing', 'nope'])
		expect(invalid.errors.join('\n')).toContain('does not exist')
		const missingId = await runWithArgv(['node', 'collectium', '--config', './missing', 'check'])
		expect(missingId.errors.join('\n')).toContain('<id>')
	})

	it('loads a config, runs the config command and collects data with output', async () => {
		dir = await mkdtemp(join(tmpdir(), 'collectium-cli-'))
		const configPath = join(dir, 'collectium.config.ts')
		await writeFile(
			configPath,
			`export default {
	preset: {
		demo: {
			get: async () => ({ ok: true }),
		},
	},
	config: { skipError: true, skipWarn: true },
}`,
		)

		const config = await runWithArgv(['node', 'collectium', '--config', configPath, 'config'])
		expect(config.errors).toEqual([])
		expect(config.logs.join('\n')).toContain('Configuration')
		expect(config.dirs[0]?.[0]).toMatchObject({ preset: { demo: expect.any(Object) } })

		process.chdir(dir)
		const result = await runWithArgv(['node', 'collectium', '--config', configPath, 'run', '--output', 'data'])
		expect(result.errors).toEqual([])
		expect(result.logs.join('\n')).toContain('Data')
		const output = JSON.parse(await readFile(join(dir, 'data.json'), 'utf8')) as {
			preset?: { demo?: { ok?: boolean } }
		}
		expect(output.preset?.demo).toEqual({ ok: true })
	})
})
