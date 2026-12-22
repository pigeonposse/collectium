import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'

import { buildApi } from './api'

let dir = ''

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-builder-api-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(async () => {
	await rm(dir, { recursive: true, force: true })
	vi.restoreAllMocks()
})

describe('buildApi', () => {
	it('writes openapi.json for a standard Collectium app', async () => {
		const collectium = new Collectium(
			{ custom: { status: { url: 'https://example.test/status' } } },
			{ skipError: true, skipWarn: true },
		)
		const app = createApp({ collectium })
		await buildApi({ input: app, output: dir, opts: { schema: true, dts: false, md: false } })
		const openapi = JSON.parse(await readFile(join(dir, 'openapi.json'), 'utf8'))
		expect(openapi.openapi).toMatch(/^3\./)
		expect(openapi.paths).toHaveProperty('/all')
	})
})
