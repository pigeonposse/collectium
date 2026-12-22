import { describe, expect, it } from 'vitest'

import { decode, encode, getContent } from './string'

describe('getContent', () => {
	it('parses JSON objects', async () => {
		await expect(getContent('{"a":1}')).resolves.toEqual({ a: 1 })
	})

	it('returns non-JSON text unchanged', async () => {
		await expect(getContent('name: collectium\nversion: 1\n')).resolves.toBe('name: collectium\nversion: 1\n')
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
