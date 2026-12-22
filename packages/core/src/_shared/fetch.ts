export type FetchWithRetryOptions = {
	/**
	 * Timeout for each attempt in milliseconds. `0` disables the timeout.
	 *
	 * @default 15000
	 */
	timeout?: number
	/**
	 * Number of retries after the first failed attempt.
	 *
	 * @default 2
	 */
	retries?: number
	/**
	 * Base delay between retries in milliseconds (exponential backoff).
	 *
	 * @default 300
	 */
	retryDelay?: number
	/**
	 * Fetch implementation (useful for tests).
	 */
	fetchImpl?: typeof fetch
}

const DEFAULT_TIMEOUT = 15000
const DEFAULT_RETRIES = 2
const DEFAULT_RETRY_DELAY = 300
const MAX_RETRY_DELAY = 30000
const RETRY_STATUS = new Set([408, 425, 429, 500, 502, 503, 504])

const isRetryableResponse = (response: Response) =>
	RETRY_STATUS.has(response.status) || (response.status === 403 && response.headers.has('retry-after'))

const sleep = (ms: number, signal?: AbortSignal | null) =>
	new Promise<void>((resolve, reject) => {
		if (signal?.aborted) {
			reject(signal.reason)
			return
		}
		const timer = setTimeout(() => {
			signal?.removeEventListener('abort', onAbort)
			resolve()
		}, ms)
		const onAbort = () => {
			clearTimeout(timer)
			reject(signal?.reason)
		}
		signal?.addEventListener('abort', onAbort, { once: true })
	})

const getRetryDelay = (response: Response, attempt: number, baseDelay: number) => {
	const retryAfter = response.headers.get('retry-after')
	if (retryAfter) {
		const seconds = Number(retryAfter)
		if (Number.isFinite(seconds)) return Math.min(Math.max(0, seconds * 1000), MAX_RETRY_DELAY)
		const date = Date.parse(retryAfter)
		if (!Number.isNaN(date)) return Math.min(Math.max(0, date - Date.now()), MAX_RETRY_DELAY)
	}
	return Math.min(baseDelay * 2 ** attempt, MAX_RETRY_DELAY)
}

/**
 * `fetch` wrapper with per-attempt timeout, exponential backoff and retries for
 * network errors and transient HTTP statuses (`403` with `retry-after`, `408`, `425`, `429`, `5xx`).
 *
 * @param   {RequestInfo | URL}               input - Fetch input.
 * @param   {RequestInit}                     init  - Fetch options.
 * @param   {FetchWithRetryOptions}           opts  - Retry and timeout options.
 * @returns {Promise<Response>}                     Fetch response.
 */
export const fetchWithRetry = async (
	input: RequestInfo | URL,
	init: RequestInit = {},
	opts: FetchWithRetryOptions = {},
): Promise<Response> => {
	const {
		timeout = DEFAULT_TIMEOUT,
		retries = DEFAULT_RETRIES,
		retryDelay = DEFAULT_RETRY_DELAY,
		fetchImpl = fetch,
	} = opts
	const maxAttempts = Math.max(1, Math.floor(retries) + 1)
	let lastError: unknown

	for (let attempt = 0; attempt < maxAttempts; attempt++) {
		const timeoutController = new AbortController()
		const signals = [init.signal, timeoutController.signal].filter(Boolean) as AbortSignal[]
		const signal = signals.length === 1 ? signals[0] : AbortSignal.any(signals)
		const timer =
			timeout > 0
				? setTimeout(() => timeoutController.abort(new Error(`Request timed out after ${timeout}ms`)), timeout)
				: undefined

		try {
			const response = await fetchImpl(input, { ...init, signal })
			if (isRetryableResponse(response) && attempt < maxAttempts - 1) {
				await response.body?.cancel().catch(() => undefined)
				await sleep(getRetryDelay(response, attempt, retryDelay), init.signal)
				continue
			}
			return response
		} catch (error) {
			if (init.signal?.aborted) throw error
			lastError = error
			if (attempt >= maxAttempts - 1) throw error
			await sleep(Math.min(retryDelay * 2 ** attempt, MAX_RETRY_DELAY), init.signal)
		} finally {
			if (timer) clearTimeout(timer)
		}
	}

	throw lastError instanceof Error ? lastError : new Error('Fetch failed')
}
