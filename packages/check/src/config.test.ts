import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { getConfig } from './config'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-check-config-'))
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
})

describe('getConfig', () => {
	it('loads explicit and extensionless TypeScript and JavaScript configs', async () => {
		const tsPath = join(dir, 'config.ts')
		await writeFile(tsPath, 'export default { value: 42 }')
		await expect(getConfig<{ value: number }>(tsPath)).resolves.toEqual({ value: 42 })
		await expect(getConfig<{ value: number }>(tsPath.replace('.ts', ''))).resolves.toEqual({
			value: 42,
		})

		const jsPath = join(dir, 'config.mjs')
		await writeFile(jsPath, 'export default { value: 7 }')
		await expect(getConfig<{ value: number }>(jsPath)).resolves.toEqual({ value: 7 })
	})

	it('throws when the config file does not exist', async () => {
		await expect(getConfig(join(dir, 'nope'))).rejects.toThrow('File not found')
	})
})
