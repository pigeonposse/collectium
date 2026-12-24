import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { getConfig } from './config'

let dir = ''
const originalCwd = process.cwd()

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-cli-config-'))
})

afterEach(async () => {
	process.chdir(originalCwd)
	await rm(dir, { recursive: true, force: true })
})

describe('CLI getConfig', () => {
	it('loads TypeScript configs with an explicit or omitted extension', async () => {
		const file = join(dir, 'collectium.config.ts')
		await writeFile(file, 'export default { github: { demo: { user: "demo" } } }')
		await expect(getConfig<{ github: { demo: { user: string } } }>(file)).resolves.toEqual({
			github: { demo: { user: 'demo' } },
		})
		await expect(
			getConfig<{ github: { demo: { user: string } } }>(join(dir, 'collectium.config')),
		).resolves.toEqual({ github: { demo: { user: 'demo' } } })
	})

	it('loads CommonJS configs and rejects missing files', async () => {
		const file = join(dir, 'collectium.config.cjs')
		await writeFile(file, 'module.exports = { value: 3 }')
		await expect(getConfig<{ value: number }>(file)).resolves.toEqual({ value: 3 })
		await expect(getConfig(join(dir, 'missing'))).rejects.toThrow('Config file not found')
	})

	it('resolves relative config paths from the current working directory', async () => {
		await writeFile(join(dir, 'collectium.config.mjs'), 'export default { value: 9 }')
		process.chdir(dir)
		await expect(getConfig<{ value: number }>('./collectium.config.mjs')).resolves.toEqual({ value: 9 })
		await expect(getConfig<{ value: number }>('./collectium.config')).resolves.toEqual({ value: 9 })
	})
})
