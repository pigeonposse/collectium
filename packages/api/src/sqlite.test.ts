import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Collectium } from '@collectium/core'

let intervalSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
	vi.spyOn(console, 'log').mockImplementation(() => undefined)
	vi.spyOn(console, 'error').mockImplementation(() => undefined)
	intervalSpy = vi.spyOn(globalThis, 'setInterval').mockImplementation((() => 0) as never)
})

afterEach(() => {
	intervalSpy.mockRestore()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

const nodeMajor = Number(process.versions.node.split('.')[0])

describe.skipIf(nodeMajor < 22)('sqlite API adapter', () => {
	it('persists collected data in memory and serves presets and custom data', async () => {
		const { createApp } = await import('./sqlite')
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
		const app = createApp({ collectium, opts: { path: ':memory:', loop: 60_000 } })
		let result: Response | undefined
		for (let i = 0; i < 40; i++) {
			const res = await app.fetch(new Request('http://localhost/all'))
			if (res.status === 200) {
				result = res
				break
			}
			await new Promise(resolve => setTimeout(resolve, 10))
		}
		expect(result?.status).toBe(200)
		const body = await result?.json()
		expect(body.preset.demo).toEqual({ preset: true })
		expect(body.custom).toEqual({ status: { ok: true } })
		const preset = await app.fetch(new Request('http://localhost/preset/demo'))
		expect(await preset.json()).toEqual({ preset: true })
		const custom = await app.fetch(new Request('http://localhost/custom'))
		expect(await custom.json()).toEqual({ status: { ok: true } })
	})
})
