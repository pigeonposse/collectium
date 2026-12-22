import { afterEach, describe, expect, it, vi } from 'vitest'

const runWithArgv = async (argv: string[]) => {
	process.argv = argv
	vi.resetModules()
	const logs: string[] = []
	const errors: string[] = []
	vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
		logs.push(args.join(' '))
	})
	vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
		errors.push(args.join(' '))
	})
	const { run } = await import('./index')
	await run()
	return { logs, errors }
}

describe('CLI run', () => {
	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('prints help and version', async () => {
		const help = await runWithArgv(['node', 'collectium', '--help'])
		expect(help.logs.join('\n')).toContain('Usage:')
		const version = await runWithArgv(['node', 'collectium', '--version'])
		expect(version.logs.join('\n')).toContain('Version')
	})

	it('reports missing --config flag', async () => {
		const result = await runWithArgv(['node', 'collectium'])
		expect(result.errors.join('\n')).toContain('You need to add --config flag')
	})

	it('reports command errors for check without id', async () => {
		const result = await runWithArgv(['node', 'collectium', '--config', './missing', 'check'])
		expect(result.errors.length).toBeGreaterThan(0)
	})
})
