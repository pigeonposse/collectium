import { CollectiumSuper, fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig, RequiredTypes } from '@collectium/core'
import type { GitHubOpts } from './types'

type GitHubOptsWithDefaults = RequiredTypes<
	GitHubOpts,
	| 'userType'
	| 'branch'
	| 'branchMode'
	| 'repoSource'
	| 'visibility'
	| 'includeForks'
	| 'includeArchived'
	| 'includeDisabled'
	| 'includeUser'
	| 'includeSocial'
	| 'includeFunding'
	| 'includeTeams'
	| 'includePinned'
	| 'includeRateLimit'
	| 'content'
	| 'requestHeaders'
	| 'repos'
	| 'maxPages'
	| 'concurrency'
>

const ERROR_ID = {
	GET_REPO_FILE_CONTENT: 'GET_REPO_FILE_CONTENT',
	GET_REPO_CONTENT: 'GET_REPO_CONTENT',
	GET_REPO_DATA: 'GET_REPO_DATA',
	GET_USER_DATA: 'GET_USER_DATA',
	GET_USER_TEAMS_DATA: 'GET_USER_TEAMS_DATA',
} as const

type RequestParams = Record<string, unknown> & {
	headers?: Record<string, string>
}

type RequestResponse<T = unknown> = {
	data: T
	status: number
	headers: Headers
}

const normalizeConcurrency = (value?: number): number => {
	if (value === undefined) return 4
	if (!Number.isFinite(value)) return 4
	return Math.max(1, Math.floor(value))
}

const encodePathParam = (value: unknown) =>
	String(value)
		.split('/')
		.map(segment => encodeURIComponent(segment))
		.join('/')

class GitHubClient {
	#token?: string
	#headers: Record<string, string>
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch

	constructor(opts: {
		token?: string
		headers?: Record<string, string>
		config: CollectiumConfig
		fetchImpl?: typeof fetch
	}) {
		this.#token = opts.token
		this.#headers = opts.headers ?? {}
		this.#config = opts.config
		this.#fetchImpl = opts.fetchImpl
	}

	#getHeaders(extra?: Record<string, string>) {
		const headers: Record<string, string> = {
			accept: 'application/vnd.github+json',
			...this.#headers,
			...extra,
		}
		if (this.#token) headers.authorization = `Bearer ${this.#token}`
		return headers
	}

	async #fetch<T>(url: string, init: RequestInit): Promise<RequestResponse<T>> {
		const response = await fetchWithRetry(url, init, {
			timeout: this.#config.timeout,
			retries: this.#config.retries,
			retryDelay: this.#config.retryDelay,
			fetchImpl: this.#fetchImpl,
		})

		const text = await response.text()
		let data: unknown
		try {
			data = text ? JSON.parse(text) : undefined
		} catch {
			data = text
		}

		if (!response.ok) {
			const message =
				typeof data === 'object' && data && 'message' in data
					? String((data as { message?: unknown }).message)
					: typeof data === 'string' && data
						? data
						: response.statusText
			throw new Error(`GitHub request failed (${response.status}): ${message}`)
		}

		return {
			data: data as T,
			status: response.status,
			headers: response.headers,
		}
	}

	async request<T = unknown>(route: string, params: RequestParams = {}): Promise<RequestResponse<T>> {
		const match = route.match(/^([A-Z]+)\s+(.+)$/)
		if (!match) throw new Error(`Invalid GitHub route: ${route}`)
		const [, method, rawPath] = match

		let path = rawPath
		const pathKeys = [...rawPath.matchAll(/\{([^}]+)\}/g)].map(item => item[1])
		const query: Record<string, unknown> = {}

		for (const [key, value] of Object.entries(params)) {
			if (key === 'headers' || key === 'signal') continue
			if (pathKeys.includes(key)) {
				path = path.replace(`{${key}}`, encodePathParam(value))
			} else {
				query[key] = value
			}
		}

		const url = new URL(`https://api.github.com${path}`)
		for (const [key, value] of Object.entries(query)) {
			if (value === undefined || value === null) continue
			url.searchParams.set(key, String(value))
		}

		return await this.#fetch<T>(url.href, {
			method: method ?? 'GET',
			headers: this.#getHeaders(params.headers),
		})
	}

	async graphql<T = unknown>(query: string, params: Record<string, unknown> = {}): Promise<T> {
		const { headers: extraHeaders, variables, ...rest } = params
		const variablesValue = variables && typeof variables === 'object' ? variables : rest
		const headers = this.#getHeaders({
			accept: 'application/json',
			'content-type': 'application/json',
			...(extraHeaders as Record<string, string> | undefined),
		})

		const { data } = await this.#fetch<{
			data?: T
			errors?: { message?: string }[]
		}>('https://api.github.com/graphql', {
			method: 'POST',
			headers,
			body: JSON.stringify({ query, variables: variablesValue }),
		})

		if (data?.errors?.length) {
			const message = data.errors
				.map(error => error.message)
				.filter(Boolean)
				.join('; ')
			throw new Error(`GitHub GraphQL error: ${message || 'Unknown error'}`)
		}

		return data?.data as T
	}
}

export class GitHubSuper extends CollectiumSuper<GitHubOptsWithDefaults, (typeof ERROR_ID)[keyof typeof ERROR_ID]> {
	protected gh: GitHubClient

	constructor(opts: GitHubOpts, config?: GitHubSuper['config']) {
		const options: GitHubOptsWithDefaults = {
			...opts,
			branch: opts.branch || 'main',
			branchMode: opts.branchMode || 'fixed',
			userType: opts.userType || 'user',
			repos: opts.repos || ['*'],
			content: opts.content || { package: 'package.json' },
			maxPages: opts.maxPages || 10,
			concurrency: normalizeConcurrency(opts.concurrency),
			repoSource: opts.repoSource || 'auto',
			visibility: opts.visibility || 'all',
			includeForks: opts.includeForks ?? true,
			includeArchived: opts.includeArchived ?? true,
			includeDisabled: opts.includeDisabled ?? true,
			includeUser: opts.includeUser ?? true,
			includeSocial: opts.includeSocial ?? true,
			includeFunding: opts.includeFunding ?? true,
			includeTeams: opts.includeTeams ?? true,
			includePinned: opts.includePinned ?? true,
			includeRateLimit: opts.includeRateLimit ?? true,
			requestHeaders: {
				'X-GitHub-Api-Version': '2022-11-28',
				...opts.requestHeaders,
			},
		}

		super({
			opts: options,
			config,
			ERROR_ID: ERROR_ID,
		})

		this.gh = new GitHubClient({
			token: opts.token,
			headers: options.requestHeaders,
			config: this.config,
			fetchImpl: opts.fetchImpl,
		})
	}

	async getRateLimit() {
		const res = await this.gh.request<{
			resources?: { core?: { limit: number; remaining: number; reset: number; used: number } }
		}>('GET /rate_limit', { headers: this.opts.requestHeaders })

		if (!res?.data?.resources?.core) return false

		return res.data.resources
	}

	async hasRateLimit(top: number = 10) {
		const res = await this.getRateLimit()

		if (!res) return true
		const core = res.core
		if (!core) return true

		if (this.config.debug)
			console.debug({
				id: 'github-rate-limit',
				data: {
					core,
					top,
				},
			})

		if (Number(core.used) + top >= Number(core.limit)) return true
		return false
	}
}
