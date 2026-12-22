import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Collectium } from '@collectium/core'

import { createApp } from './local'

let dir = ''
let intervalSpy: ReturnType<typeof vi.spyOn>

beforeEach(async () => {
	dir = await mkdtemp(join(tmpdir(), 'collectium-api-local-'))
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
	intervalSpy = vi.spyOn(globalThis, 'setInterval').mockImplementation((() => 0) as never)
})

afterEach(async () => {
	intervalSpy.mockRestore()
	await rm(dir, { recursive: true, force: true })
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

const waitFor = async (check: () => Promise<boolean>) => {
	for (let i = 0; i < 40; i++) {
		if (await check()) return
		await new Promise(resolve => setTimeout(resolve, 10))
	}
	throw new Error('waitFor timed out')
}

describe('local JSON API adapter', () => {
	it('persists collected data and serves presets and custom data', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(
				async () =>
					new Response(JSON.stringify({ ok: true }), {
						status: 200,
						headers: { 'content-type': 'application/json' },
					}),
			),
		)
		const collectium = new Collectium(
			{
				preset: {
					demo: {
						get: async () => ({ preset: true }),
					},
				},
				custom: { status: { url: 'https://example.test/status' } },
			},
			{ skipError: true, skipWarn: true },
		)
		const path = join(dir, 'data.json')
		const app = createApp({ collectium, opts: { path, loop: 60_000 } })
		await waitFor(async () => {
			try {
				const content = JSON.parse(await readFile(path, 'utf8'))
				return Boolean(content.preset)
			} catch {
				return false
			}
		})
		const res = await app.fetch(new Request('http://localhost/all'))
		expect(res.status).toBe(200)
		const body = await res.json()
		expect(body.preset.demo).toEqual({ preset: true })
		expect(body.custom).toEqual({ status: { ok: true } })
		const preset = await app.fetch(new Request('http://localhost/preset/demo'))
		expect(await preset.json()).toEqual({ preset: true })
		const custom = await app.fetch(new Request('http://localhost/custom'))
		expect(await custom.json()).toEqual({ status: { ok: true } })
	})

	it('requires a storage path', () => {
		const collectium = new Collectium({
			config: { skipError: true, skipWarn: true },
		})
		expect(() => createApp({ collectium, opts: { path: '' } })).toThrow('Path does not exist')
	})
})
