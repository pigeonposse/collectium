import { fetchWithRetry, z } from '@collectium/core'

import { configSchema } from './config'
import { matchPatterns } from './matcher'
import { parseContent } from './parse-content'

import type { CollectiumConfig, SchemaFn } from '@collectium/core'
import type {
	GiteaCollectorOptions,
	GiteaPresetData,
	GiteaPresetResult,
	GiteaRepo,
	GiteaRepoMeta,
	GiteaUser,
} from './types'

type RawGiteaRepo = {
	id?: number
	name?: string
	full_name?: string
	owner?: { login?: string; username?: string }
	html_url?: string
	description?: string | null
	website?: string | null
	private?: boolean
	archived?: boolean
	fork?: boolean
	empty?: boolean
	mirror?: boolean
	size?: number
	language?: string | null
	topics?: string[]
	stars_count?: number
	forks_count?: number
	watchers_count?: number
	open_issues_count?: number
	open_pr_counter?: number
	release_counter?: number
	created_at?: string
	updated_at?: string
	pushed_at?: string | null
	default_branch?: string
}

const asString = (value: unknown) => (typeof value === 'string' && value ? value : undefined)
const asNumber = (value: unknown) => (typeof value === 'number' ? value : 0)

const normalizeUrl = (url: string) => {
	const parsed = new URL(url)
	if (!['http:', 'https:'].includes(parsed.protocol))
		throw new Error(`Invalid Gitea URL protocol: ${parsed.protocol}`)
	parsed.hash = ''
	parsed.search = ''
	return parsed.href.replace(/\/+$/, '')
}

const encodePath = (value: string) =>
	value
		.split('/')
		.map(segment => encodeURIComponent(segment))
		.join('/')

class GiteaClient {
	#baseUrl: string
	#token?: string
	#headers: Record<string, string>
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch

	constructor(opts: {
		url: string
		token?: string
		headers?: Record<string, string>
		config: CollectiumConfig
		fetchImpl?: typeof fetch
	}) {
		this.#baseUrl = `${normalizeUrl(opts.url)}/api/v1`
		this.#token = opts.token
		this.#headers = opts.headers ?? {}
		this.#config = opts.config
		this.#fetchImpl = opts.fetchImpl
	}

	async request<T = unknown>(method: string, path: string, params?: Record<string, unknown>): Promise<T> {
		const url = new URL(`${this.#baseUrl}${path.startsWith('/') ? path : `/${path}`}`)
		const headers: Record<string, string> = {
			accept: 'application/json',
			...this.#headers,
		}
		if (this.#token) headers.authorization = `token ${this.#token}`
		if (params) {
			for (const [key, value] of Object.entries(params)) {
				if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
			}
		}
		const response = await fetchWithRetry(
			url,
			{ method, headers },
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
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
			throw new Error(`Gitea request failed (${response.status}): ${message}`)
		}
		return data as T
	}
}

export const resolveGiteaContent = (
	data: GiteaPresetData,
): Record<string, { input: string | string[]; schema?: SchemaFn }> => {
	const configPaths = data.configPath?.length
		? data.configPath.flatMap(path => (/\.(ya?ml)$/i.test(path) ? [path] : [`${path}.yml`, `${path}.yaml`]))
		: [`.${data.user}.yml`, `.${data.user}.yaml`]
	const defaults: Record<string, { input: string | string[]; schema?: SchemaFn }> = {
		config: {
			input: Array.from(new Set(configPaths)),
			schema: data.configSchema
				? data.configSchema
				: zod => configSchema(zod, data.customType, data.configMode || 'strict'),
		},
		package: {
			input: 'package.json',
			schema: zod => zod.object({}).passthrough().optional(),
		},
		readme: {
			input: 'README.md',
			schema: zod => zod.string(),
		},
		composer: {
			input: 'composer.json',
			schema: zod => zod.object({}).passthrough().optional(),
		},
		security: {
			input: 'SECURITY.md',
			schema: zod => zod.string().optional(),
		},
		contributing: {
			input: 'CONTRIBUTING.md',
			schema: zod => zod.string().optional(),
		},
		support: {
			input: 'SUPPORT.md',
			schema: zod => zod.string().optional(),
		},
		codeOfConduct: {
			input: 'CODE_OF_CONDUCT.md',
			schema: zod => zod.string().optional(),
		},
		logo: {
			input: ['docs/public/logo.png', 'docs/logo.png'],
			schema: zod => zod.string().optional(),
		},
		banner: {
			input: ['docs/public/banner.png', 'docs/banner.png'],
			schema: zod => zod.string().optional(),
		},
	}
	const entries: Record<string, { input: string | string[]; schema?: SchemaFn }> = {}
	for (const [key, value] of Object.entries(defaults)) {
		if (data.content?.[key as keyof NonNullable<GiteaPresetData['content']>] === false) continue
		const customInput = data.contentInputs?.[key as keyof NonNullable<GiteaPresetData['contentInputs']>]
		entries[key] = { ...value, input: customInput ?? value.input }
	}
	return entries
}

/**
 * Collector for a Gitea user or organization and its repositories.
 */
export class GiteaCollector {
	#data: GiteaPresetData
	#config: CollectiumConfig
	#client: GiteaClient
	#resolvedContent: ReturnType<typeof resolveGiteaContent>

	constructor(data: GiteaPresetData, opts: GiteaCollectorOptions = {}) {
		const config = { skipError: true, skipWarn: true, ...opts.config }
		this.#data = data
		this.#config = config
		this.#resolvedContent = resolveGiteaContent(data)
		this.#client = new GiteaClient({
			url: data.url,
			token: data.token,
			headers: data.requestHeaders,
			config,
			fetchImpl: opts.fetchImpl ?? data.fetchImpl,
		})
	}

	#schemaError(scope: string, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError) {
			if (!this.#config.skipWarn) console.warn(`[collectium/gitea] ${scope}: ${message}`)
		} else throw error instanceof Error ? error : new Error(message)
	}

	setConfig(config?: CollectiumConfig) {
		const merged = { skipError: true, skipWarn: true, ...config }
		this.#config = merged
		this.#client = new GiteaClient({
			url: this.#data.url,
			token: this.#data.token,
			headers: this.#data.requestHeaders,
			config: merged,
			fetchImpl: this.#data.fetchImpl,
		})
	}

	async #getUser(): Promise<GiteaUser | undefined> {
		if (this.#data.includeUser === false) return undefined
		try {
			const raw = await this.#client.request<Record<string, unknown>>(
				'GET',
				this.#data.userType === 'org'
					? `/orgs/${encodeURIComponent(this.#data.user)}`
					: `/users/${encodeURIComponent(this.#data.user)}`,
			)
			return {
				id: asString(raw.login) ?? asString(raw.username) ?? asString(raw.name) ?? this.#data.user,
				avatar: asString(raw.avatar_url),
				email: asString(raw.email),
				name: asString(raw.full_name) ?? asString(raw.name),
				description: asString(raw.description),
				website: asString(raw.website),
				location: asString(raw.location),
				followers: typeof raw.followers_count === 'number' ? raw.followers_count : undefined,
				following: typeof raw.following_count === 'number' ? raw.following_count : undefined,
				isAdmin: typeof raw.is_admin === 'boolean' ? raw.is_admin : undefined,
				createdAt: asString(raw.created) ?? asString(raw.created_at),
			}
		} catch (error) {
			this.#schemaError('user', error)
			return undefined
		}
	}

	async #listRepos(): Promise<RawGiteaRepo[]> {
		const source =
			this.#data.repoSource === 'auto'
				? this.#data.token
					? 'authenticated'
					: 'user'
				: this.#data.repoSource || 'user'
		const limit = 50
		const maxPages = Math.max(1, Math.floor(this.#data.maxPages ?? 10))
		const repos: RawGiteaRepo[] = []
		for (let page = 1; page <= maxPages; page++) {
			const path =
				source === 'authenticated'
					? '/user/repos'
					: source === 'org'
						? `/orgs/${encodeURIComponent(this.#data.user)}/repos`
						: `/users/${encodeURIComponent(this.#data.user)}/repos`
			const response = await this.#client.request<RawGiteaRepo[]>('GET', path, {
				page,
				limit,
			})
			const data = Array.isArray(response) ? response : []
			repos.push(...data)
			if (data.length < limit) break
		}
		return repos
	}

	async #getFile(repo: string, owner: string, path: string, branch: string) {
		try {
			const raw = await this.#client.request<{
				content?: string
				encoding?: string
				download_url?: string
				html_url?: string
			}>('GET', `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodePath(path)}`, {
				ref: branch,
			})
			if (!raw?.content) return undefined
			const text = raw.encoding === 'base64' ? Buffer.from(raw.content, 'base64').toString('utf-8') : raw.content
			const content = await parseContent(text)
			const url = `${normalizeUrl(this.#data.url)}/${owner}/${repo}/raw/branch/${branch}/${path}`
			return { url, content }
		} catch (error) {
			if (!this.#config.skipWarn) console.warn(`[collectium/gitea] content ${owner}/${repo}:${path}:`, error)
			if (!this.#config.skipError) throw error
			return undefined
		}
	}

	async #getContent(repo: string, owner: string, branch: string): Promise<GiteaRepo['content']> {
		const result: NonNullable<GiteaRepo['content']> = {}
		for (const [key, entry] of Object.entries(this.#resolvedContent)) {
			const paths = Array.isArray(entry.input) ? entry.input : [entry.input]
			for (const path of paths) {
				const data = await this.#getFile(repo, owner, path, branch)
				if (!data) continue
				let content: unknown = data.content
				const hookResult = await this.#data.hook?.onContent?.({
					opts: this.#data,
					id: key,
					path,
					url: data.url,
					content,
				})
				if (hookResult !== undefined) content = hookResult
				if (entry.schema) {
					try {
						const schema = entry.schema(z)
						if (schema) content = schema.parse(content)
					} catch (error) {
						this.#schemaError(`schema ${key}`, error)
					}
				}
				result[key] = { url: data.url, content }
				break
			}
		}
		return Object.keys(result).length ? result : undefined
	}

	async #getReleases(repo: string, owner: string): Promise<GiteaRepo['releases']> {
		if (!this.#data.releases) return undefined
		try {
			const releases = await this.#client.request<
				{
					html_url?: string
					tag_name?: string
					name?: string
					body?: string
					draft?: boolean
					prerelease?: boolean
					created_at?: string
					published_at?: string
					assets?: Array<{
						name?: string
						id?: number
						size?: number
						browser_download_url?: string
						download_url?: string
						download_count?: number
						created_at?: string
					}>
				}[]
			>('GET', `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/releases`, {
				limit: 50,
				page: 1,
			})
			if (!Array.isArray(releases)) return undefined
			return releases.map(release => ({
				url: asString(release.html_url) ?? '',
				tag: asString(release.tag_name) ?? '',
				name: asString(release.name) ?? asString(release.tag_name) ?? '',
				body: asString(release.body),
				isDraft: release.draft === true,
				isPrerelease: release.prerelease === true,
				createdAt: asString(release.created_at),
				publishedAt: asString(release.published_at) ?? asString(release.created_at),
				assets:
					this.#data.releases === 'no-assets'
						? undefined
						: release.assets?.map(asset => ({
								name: asString(asset.name) ?? '',
								id: typeof asset.id === 'number' ? asset.id : 0,
								size: typeof asset.size === 'number' ? asset.size : 0,
								downloadURL: asString(asset.browser_download_url) ?? asString(asset.download_url),
								downloads: typeof asset.download_count === 'number' ? asset.download_count : 0,
								createdAt: asString(asset.created_at),
							})),
			}))
		} catch (error) {
			if (!this.#config.skipWarn) console.warn(`[collectium/gitea] releases ${owner}/${repo}:`, error)
			if (!this.#config.skipError) throw error
			return undefined
		}
	}

	async get(): Promise<GiteaPresetResult> {
		const baseResult: GiteaPresetResult = {
			url: normalizeUrl(this.#data.url),
			repos: [],
		}
		try {
			const rawRepos = await this.#listRepos()
			const names = rawRepos.map(repo => repo.name ?? '').filter(Boolean)
			const matched = new Set(matchPatterns(names, this.#data.repos || ['*']))
			const excluded = new Set((this.#data.excludeRepos || []).map(name => name.toLowerCase()))
			const repos: GiteaRepo[] = []
			for (const raw of rawRepos) {
				const name = raw.name ?? ''
				if (!name || !matched.has(name)) continue
				const owner = raw.owner?.login ?? raw.owner?.username ?? this.#data.user
				if (this.#data.userType === 'org' && owner.toLowerCase() !== this.#data.user.toLowerCase()) continue
				if (this.#data.visibility === 'public' && raw.private) continue
				if (this.#data.includeForks === false && raw.fork) continue
				if (this.#data.includeArchived === false && raw.archived) continue
				const fullName = raw.full_name || `${owner}/${name}`
				if (excluded.has(fullName.toLowerCase())) continue
				const meta: GiteaRepoMeta = {
					id: name,
					fullName,
					owner,
					url: asString(raw.html_url) ?? `${normalizeUrl(this.#data.url)}/${fullName}`,
					desc: asString(raw.description),
					homepage: asString(raw.website),
					isPrivate: raw.private === true,
					isArchived: raw.archived === true,
					isFork: raw.fork === true,
					isEmpty: raw.empty === true,
					isMirror: raw.mirror === true,
					stars: asNumber(raw.stars_count),
					watchers: asNumber(raw.watchers_count),
					forks: asNumber(raw.forks_count),
					issues: asNumber(raw.open_issues_count),
					openPullRequests: asNumber(raw.open_pr_counter),
					releasesCount: asNumber(raw.release_counter),
					size: typeof raw.size === 'number' ? raw.size : undefined,
					language: asString(raw.language),
					tags: Array.isArray(raw.topics)
						? raw.topics.filter((tag): tag is string => typeof tag === 'string')
						: undefined,
					createdAt: asString(raw.created_at),
					updatedAt: asString(raw.updated_at),
					pushedAt: asString(raw.pushed_at),
					defaultBranch: asString(raw.default_branch),
				}
				const keep = await this.#data.hook?.filterRepo?.({ repo: meta, opts: this.#data })
				if (keep === false) continue
				const branch =
					(this.#data.branchMode ?? 'fixed') === 'repository'
						? meta.defaultBranch || this.#data.branch || 'main'
						: this.#data.branch || 'main'
				const repo: GiteaRepo = {
					...meta,
					content: await this.#getContent(name, owner, branch),
					releases: await this.#getReleases(name, owner),
				}
				const hooked = await this.#data.hook?.afterRepo?.({ data: repo, opts: this.#data })
				if (hooked === false) continue
				repos.push(hooked ?? repo)
			}
			baseResult.repos = repos
			baseResult.user = await this.#getUser()
			return baseResult
		} catch (error) {
			this.#schemaError('collect', error)
			baseResult.user =
				this.#data.includeUser === false ? undefined : await this.#getUser().catch(() => undefined)
			return baseResult
		}
	}
}
