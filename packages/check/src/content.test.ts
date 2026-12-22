import { describe, expect, it } from 'vitest'

import { getContent, getContentFrom, getStringType } from './content'

describe('check content helpers', () => {
	it('parses JSON, YAML and TOML and keeps text', async () => {
		await expect(getContent('{"a":1}')).resolves.toEqual({ a: 1 })
		await expect(getContent('a: 1')).resolves.toEqual({ a: 1 })
		await expect(getContent('a = 1')).resolves.toEqual({ a: 1 })
		await expect(getContent('plain text')).resolves.toBe('plain text')
	})

	it('detects URLs, paths and strings', () => {
		expect(getStringType('https://example.com/file.json')).toBe('url')
		expect(getStringType('./package.json')).toBe('path')
		expect(getStringType('hello')).toBe('text')
	})

	it('loads content from a local path', async () => {
		await expect(getContentFrom('./package.json')).resolves.toEqual(
			expect.objectContaining({ name: '@collectium/check' }),
		)
	})
})
