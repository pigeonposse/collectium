import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { readJSON, writeJSON } from './utils'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-api-utils-'))
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
})

describe('JSON utilities', () => {
	it('writes and reads JSON creating parent directories', async () => {
		const file = join(dir, 'nested', 'data.json')
		await writeJSON(file, { hello: 'world' })
		await expect(readJSON<{ hello: string }>(file)).resolves.toEqual({ hello: 'world' })
	})
})
