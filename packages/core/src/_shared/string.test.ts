import { describe, expect, it } from 'vitest'

import { decode, encode, getContent } from './string'

describe('getContent', () => {
	it('parses JSON', async () => {
		await expect(getContent('{"a":1}')).resolves.toEqual({ a: 1 })
	})

	it('parses YAML using the YAML parser', async () => {
		await expect(getContent('name: collectium\nversion: 1\n')).resolves.toEqual({
			name: 'collectium',
			version: 1,
		})
	})

	it('parses TOML', async () => {
		await expect(getContent('name = "collectium"\nversion = 1\n')).resolves.toEqual({
			name: 'collectium',
			version: 1,
		})
	})

	it('returns plain text unchanged', async () => {
		await expect(getContent('# Just a README')).resolves.toBe('# Just a README')
	})
})

describe('encode/decode', () => {
	it('round-trips base64 strings', () => {
		const text = 'collectium'
		const encoded = encode(text)
		expect(encoded).toBeInstanceOf(Uint8Array)
		expect(decode(btoa(text))).toBe(text)
	})
})
