import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchWithRetry } from './fetch'

const jsonResponse = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
	new Response(JSON.stringify(data), {
		status,
		headers: { 'content-type': 'application/json', ...headers },
	})

describe('fetchWithRetry', () => {
	afterEach(() => {
		vi.useRealTimers()
		vi.unstubAllGlobals()
	})

	it('returns the first successful response', async () => {
		const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }))
		const res = await fetchWithRetry('https://example.test', {}, { fetchImpl, retryDelay: 0 })
		expect(res.status).toBe(200)
		expect(fetchImpl).toHaveBeenCalledTimes(1)
	})

	it('retries transient statuses and succeeds', async () => {
		const fetchImpl = vi
			.fn()
			.mockResolvedValueOnce(jsonResponse({ error: 'unavailable' }, 503))
			.mockResolvedValueOnce(jsonResponse({ error: 'rate limited' }, 429, { 'retry-after': '0' }))
			.mockResolvedValue(jsonResponse({ ok: true }))

		const res = await fetchWithRetry('https://example.test', {}, { fetchImpl, retries: 2, retryDelay: 0 })
		expect(res.status).toBe(200)
		expect(await res.json()).toEqual({ ok: true })
		expect(fetchImpl).toHaveBeenCalledTimes(3)
	})

	it('retries network errors and throws after exhausting retries', async () => {
		const fetchImpl = vi.fn(async () => {
			throw new Error('network down')
		})
		await expect(
			fetchWithRetry('https://example.test', {}, { fetchImpl, retries: 1, retryDelay: 0 }),
		).rejects.toThrow('network down')
		expect(fetchImpl).toHaveBeenCalledTimes(2)
	})

	it('times out each attempt and aborts', async () => {
		const fetchImpl = vi.fn(
			async (_input: RequestInfo | URL, init?: RequestInit) =>
				new Promise<Response>((_resolve, reject) => {
					init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
				}),
		)
		await expect(fetchWithRetry('https://example.test', {}, { fetchImpl, timeout: 5, retries: 0 })).rejects.toThrow(
			'Request timed out',
		)
	})

	it('does not retry when the caller signal is already aborted', async () => {
		const controller = new AbortController()
		controller.abort(new Error('cancelled'))
		const fetchImpl = vi.fn(async () => {
			throw new Error('should not run')
		})
		await expect(
			fetchWithRetry(
				'https://example.test',
				{ signal: controller.signal },
				{ fetchImpl, retries: 3, retryDelay: 0 },
			),
		).rejects.toThrow()
		expect(fetchImpl).toHaveBeenCalledTimes(1)
	})

	it('uses global fetch when no implementation is provided', async () => {
		const stubbed = vi.fn(async () => jsonResponse({ ok: true }))
		vi.stubGlobal('fetch', stubbed)
		const res = await fetchWithRetry('https://example.test')
		expect(res.status).toBe(200)
		expect(stubbed).toHaveBeenCalledTimes(1)
	})
})
