import { afterEach, describe, expect, it, vi } from 'vitest'

import { Collectium, defineConfig } from './main'
import { z } from '../_shared/validate'

import type { PresetDefinition, PresetMap } from '../_super/main'

const makePreset = <Data>(data: Data, options?: unknown): PresetDefinition<Data> => ({
	options,
	get: async () => data,
	schema: zod => zod.unknown(),
})

afterEach(() => {
	vi.restoreAllMocks()
})

describe('Collectium', () => {
	it('runs configured presets and custom collectors with inferred results', async () => {
		const preset = {
			alpha: {
				options: { name: 'alpha' },
				get: async () => ({ value: 1 }),
				schema: (zod: typeof z) => zod.object({ value: zod.number() }),
			},
			beta: makePreset({ items: ['a'] }),
		} satisfies PresetMap

		const collectium = new Collectium({
			preset,
			custom: {
				status: { get: () => ({ ok: true }) },
			},
			config: { skipError: true, skipWarn: true },
		})

		const data = await collectium.get()
		expect(data.preset?.alpha.value).toBe(1)
		expect(data.preset?.beta.items).toEqual(['a'])
		expect(data.custom).toEqual({ status: { ok: true } })
		expect(typeof data.timeout).toBe('number')
		expect(await collectium.collectPreset('alpha')).toEqual({ value: 1 })
		await expect(collectium.collectPreset('missing')).rejects.toThrow('is not configured')

		const parsed = collectium.schema.res.parse({
			preset: { alpha: { value: 1 }, beta: { items: ['a'] } },
			custom: { status: { ok: true } },
			timeout: 1,
		}) as { preset?: { alpha?: { value?: number } } }
		expect(parsed.preset?.alpha?.value).toBe(1)
	})

	it('keeps the result shape backward-compatible for keys and custom data', async () => {
		const collectium = new Collectium({
			preset: {
				github: {
					get: () => ({ repos: [] }),
					schema: zod => zod.object({ repos: zod.array(zod.unknown()) }),
				},
			},
			config: { skipError: true, skipWarn: true },
		})
		const data = await collectium.get()
		expect(data).toMatchObject({ preset: { github: { repos: [] } }, timeout: expect.any(Number) })
	})

	it('handles preset errors according to skipError', async () => {
		const failing: PresetDefinition<{ ok: boolean }> = {
			get: () => {
				throw new Error('boom')
			},
		}
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
		const skipped = new Collectium({ preset: { broken: failing } }, { skipError: true, skipWarn: false })
		const result = await skipped.get()
		expect(result.preset?.broken).toBeUndefined()
		expect(warn).toHaveBeenCalled()

		const throwing = new Collectium({ preset: { broken: failing } }, { skipError: false, skipWarn: true })
		await expect(throwing.get()).rejects.toThrow('boom')
	})

	it('accepts defineConfig identity and omits preset results when not configured', async () => {
		const opts = defineConfig({ custom: { ping: { get: () => ({ pong: true }) } } })
		const collectium = new Collectium(opts, { skipError: true, skipWarn: true })
		const data = await collectium.get()
		expect(data.preset).toBeUndefined()
		expect(data.custom).toEqual({ ping: { pong: true } })
		const parsed = collectium.schema.res.parse({ custom: data.custom, timeout: data.timeout })
		expect(parsed.timeout).toBe(data.timeout)
	})
})
