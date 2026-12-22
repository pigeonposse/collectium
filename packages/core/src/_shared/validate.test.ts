import { afterEach, describe, expect, it, vi } from 'vitest'

import { existsImageURL, existsURL, validateImageURL, validateURL } from './validate'

afterEach(() => {
	vi.unstubAllGlobals()
})

describe('URL validation helpers', () => {
	it('checks url and image responses', async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce(new Response(null, { status: 200, headers: { 'content-type': 'image/png' } }))
			.mockResolvedValueOnce(new Response(null, { status: 404 }))
			.mockResolvedValueOnce(new Response(null, { status: 200, headers: { 'content-type': 'text/html' } }))
		vi.stubGlobal('fetch', fetchMock)
		await expect(existsImageURL('https://example.test/logo.png')).resolves.toBe(true)
		await expect(existsImageURL('https://example.test/missing.png')).resolves.toBe(false)
		await expect(existsImageURL('https://example.test/page')).resolves.toBe(false)
	})

	it('returns undefined when URLs do not exist and handles network errors', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(null, { status: 404 })),
		)
		await expect(existsURL('https://example.test/missing')).resolves.toBe(false)
		await expect(validateURL('https://example.test/missing')).resolves.toBeUndefined()
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => {
				throw new Error('network')
			}),
		)
		await expect(existsURL('https://example.test/error')).resolves.toBe(false)
		await expect(existsImageURL('https://example.test/error')).resolves.toBe(false)
	})

	it('prefixes protocol-less URLs and returns image URLs', async () => {
		const fetchMock = vi.fn(
			async () => new Response(null, { status: 200, headers: { 'content-type': 'image/webp' } }),
		)
		vi.stubGlobal('fetch', fetchMock)
		await expect(validateURL('example.test')).resolves.toBe('https://example.test')
		await expect(validateURL('https://example.test')).resolves.toBe('https://example.test')
		await expect(validateImageURL('https://example.test/a.webp')).resolves.toBe('https://example.test/a.webp')
	})
})
