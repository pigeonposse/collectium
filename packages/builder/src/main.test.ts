import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import build from './main'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-builder-main-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
})

describe('build', () => {
	it('resolves when no build targets are requested', async () => {
		await expect(build({ output: dir })).resolves.toBeUndefined()
	})
})
