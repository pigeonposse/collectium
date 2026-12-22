import { describe, expect, it } from 'vitest'

import { z } from '@collectium/core'

import { parseContent } from './parse-content'

describe('parseContent', () => {
	it('parses JSON, YAML and TOML objects', async () => {
		await expect(parseContent('{"a":1}')).resolves.toEqual({ a: 1 })
		await expect(parseContent('name: collectium\nversion: 1\n')).resolves.toEqual({
			name: 'collectium',
			version: 1,
		})
		await expect(parseContent('name = "collectium"\nversion = 1\n')).resolves.toEqual({
			name: 'collectium',
			version: 1,
		})
	})

	it('returns plain text unchanged and exposes a usable zod instance', async () => {
		await expect(parseContent('# Just a README')).resolves.toBe('# Just a README')
		expect(typeof z.object).toBe('function')
	})
})
