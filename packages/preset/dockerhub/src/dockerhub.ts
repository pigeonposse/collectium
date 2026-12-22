import { fetchWithRetry } from '@collectium/core'

import type { CollectiumConfig } from '@collectium/core'
import type {
	DockerHubCollectorOptions,
	DockerHubData,
	DockerHubError,
	DockerHubErrorSource,
	DockerHubNamespaceAggregate,
	DockerHubPresetData,
	DockerHubRepository,
	DockerHubTag,
} from './types'

export const DOCKERHUB_API_URL = 'https://hub.docker.com/v2'

type RawRepository = {
	name?: string
	namespace?: string
	description?: string | null
	is_private?: boolean
	status?: string
	star_count?: number
	pull_count?: number
	last_updated?: string
	date_registered?: string
	categories?: Array<string | { name?: string; slug?: string }>
}

type RawTag = {
	name?: string
	last_updated?: string
	digest?: string
	full_size?: number
	compressed_size?: number
	status?: string
}

type Paginated<T> = {
	results?: T[]
	next?: string | null
	count?: number
}

const asString = (value: unknown) => (typeof value === 'string' && value ? value : undefined)
const asNumber = (value: unknown) => (typeof value === 'number' ? value : Number(value) || 0)

const unique = (values: string[] | undefined, transform = (value: string) => value) =>
	Array.from(
		new Set(
			(values ?? [])
				.map(transform)
				.map(value => value.trim())
				.filter(Boolean),
		),
	)

export const parseRepositoryName = (value: string) => {
	const trimmed = value.trim().replace(/^\/+|\/+$/g, '')
	const [namespace, ...rest] = trimmed.split('/')
	if (!rest.length) return { namespace: 'library', name: trimmed }
	return { namespace: namespace || 'library', name: rest.join('/') }
}

const mapWithConcurrency = async <T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) => {
	const results: R[] = []
	let index = 0
	const workers = Array.from({ length: Math.min(Math.max(1, Math.floor(limit)), items.length) }, async () => {
		while (true) {
			const current = index++
			if (current >= items.length) return
			results[current] = await fn(items[current])
		}
	})
	await Promise.all(workers)
	return results
}

/**
 * Collector for Docker Hub repositories, tags, pull counts and stars.
 */
export class DockerHubCollector {
	#data: DockerHubPresetData
	#initialConfig: CollectiumConfig
	#config: CollectiumConfig
	#fetchImpl?: typeof fetch
	#cache = new Map<string, { expires: number; value: unknown }>()
	#errors: DockerHubError[] = []

	constructor(data: DockerHubPresetData, opts: DockerHubCollectorOptions = {}) {
		this.#data = data
		this.#initialConfig = opts.config ?? {}
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig }
		this.#fetchImpl = opts.fetchImpl
	}

	setConfig(config?: CollectiumConfig) {
		this.#config = { skipError: true, skipWarn: true, ...this.#initialConfig, ...config }
	}

	clearCache() {
		this.#cache.clear()
	}

	#reportError(source: DockerHubErrorSource, target: string | undefined, error: unknown) {
		const message = error instanceof Error ? error.message : String(error)
		if (this.#config.skipError === false) throw error instanceof Error ? error : new Error(message)
		if (!this.#config.skipWarn)
			console.warn(`[collectium/dockerhub] ${source}${target ? ` (${target})` : ''}: ${message}`)
		this.#errors.push({ source, target, message })
	}

	async #fetchJson<T>(url: string): Promise<T> {
		const cacheTtl = this.#config.cacheTtl ?? 0
		if (cacheTtl > 0) {
			const cached = this.#cache.get(url)
			if (cached && cached.expires > Date.now()) return cached.value as T
		}
		const headers: Record<string, string> = { accept: 'application/json' }
		if (this.#data.token) headers.authorization = `Bearer ${this.#data.token}`
		const response = await fetchWithRetry(
			url,
			{ headers },
			{
				timeout: this.#config.timeout,
				retries: this.#config.retries,
				retryDelay: this.#config.retryDelay,
				fetchImpl: this.#fetchImpl,
			},
		)
		if (!response.ok) throw new Error(`Docker Hub request failed with status ${response.status}: ${url}`)
		const value = (await response.json()) as T
		if (cacheTtl > 0) this.#cache.set(url, { expires: Date.now() + cacheTtl, value })
		return value
	}

	async #listNamespace(namespace: string) {
		const names: string[] = []
		const maxPages = Math.max(1, Math.floor(this.#data.maxPages ?? 10))
		for (let page = 1; page <= maxPages; page++) {
			const json = await this.#fetchJson<Paginated<RawRepository>>(
				`${DOCKERHUB_API_URL}/repositories/${encodeURIComponent(namespace)}/?page_size=100&page=${page}`,
			)
			const results = Array.isArray(json.results) ? json.results : []
			for (const item of results) {
				const name = asString(item.name)
				if (name) names.push(`${namespace}/${name}`)
			}
			if (results.length < 100 || !json.next) break
		}
		return unique(names)
	}

	async #tags(fullName: string) {
		const { namespace, name } = parseRepositoryName(fullName)
		const maxTags = Math.max(0, Math.floor(this.#data.maxTags ?? 25))
		const maxPages = Math.max(1, Math.floor(this.#data.maxPages ?? 10))
		const tags: DockerHubTag[] = []
		for (let page = 1; page <= maxPages && tags.length < maxTags; page++) {
			const json = await this.#fetchJson<Paginated<RawTag>>(
				`${DOCKERHUB_API_URL}/repositories/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}/tags?page_size=100&page=${page}`,
			)
			const results = Array.isArray(json.results) ? json.results : []
			for (const raw of results) {
				const tagName = asString(raw.name)
				if (!tagName) continue
				tags.push({
					name: tagName,
					lastUpdated: asString(raw.last_updated),
					digest: asString(raw.digest),
					fullSize: typeof raw.full_size === 'number' ? raw.full_size : undefined,
					compressedSize: typeof raw.compressed_size === 'number' ? raw.compressed_size : undefined,
					status: asString(raw.status),
				})
				if (tags.length >= maxTags) break
			}
			if (results.length < 100 || !json.next) break
		}
		return tags
	}

	async #repository(fullName: string): Promise<DockerHubRepository | undefined> {
		const { namespace, name } = parseRepositoryName(fullName)
		const id = `${namespace}/${name}`
		const baseUrl = `${DOCKERHUB_API_URL}/repositories/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}`
		let raw: RawRepository | undefined
		try {
			raw = await this.#fetchJson<RawRepository>(`${baseUrl}/`)
		} catch (error) {
			this.#reportError('repository', id, error)
			return undefined
		}
		const categories = Array.isArray(raw.categories)
			? raw.categories
					.map(category =>
						typeof category === 'string' ? category : asString(category?.name) || asString(category?.slug),
					)
					.filter((value): value is string => Boolean(value))
			: undefined
		const repository: DockerHubRepository = {
			namespace,
			name,
			fullName: id,
			url: `https://hub.docker.com/r/${id}`,
			description: asString(raw.description),
			isPrivate: typeof raw.is_private === 'boolean' ? raw.is_private : undefined,
			status: asString(raw.status),
			starCount: asNumber(raw.star_count),
			pullCount: asNumber(raw.pull_count),
			lastUpdated: asString(raw.last_updated),
			dateRegistered: asString(raw.date_registered),
			categories: categories?.length ? categories : undefined,
		}
		if (this.#data.includeTags) {
			try {
				repository.tags = await this.#tags(id)
			} catch (error) {
				this.#reportError('tags', id, error)
			}
		}
		return repository
	}

	/**
	 * Collect configured Docker Hub repositories and aggregates.
	 *
	 * @returns {Promise<DockerHubData>} Normalized Docker Hub data.
	 */
	async get(): Promise<DockerHubData> {
		this.#errors = []
		const namespaces = unique(this.#data.namespaces)
		const namespacePackages: Record<string, string[]> = {}
		const discovered: string[] = []

		for (const namespace of namespaces) {
			namespacePackages[namespace] = []
			try {
				const names = await this.#listNamespace(namespace)
				namespacePackages[namespace] = names
				discovered.push(...names)
			} catch (error) {
				this.#reportError('namespace', namespace, error)
				namespacePackages[namespace] = []
			}
		}

		const explicit = unique(this.#data.repositories, value => {
			const { namespace, name } = parseRepositoryName(value)
			return `${namespace}/${name}`
		})
		for (const fullName of explicit) {
			const { namespace } = parseRepositoryName(fullName)
			if (!namespacePackages[namespace]) namespacePackages[namespace] = []
			if (!namespacePackages[namespace].includes(fullName)) namespacePackages[namespace].push(fullName)
		}

		const names = unique([...explicit, ...discovered])
		const concurrency = Math.max(1, Math.floor(this.#data.concurrency ?? 4))
		const entries = await mapWithConcurrency(names, concurrency, async fullName => {
			const repository = await this.#repository(fullName)
			return repository ? [fullName, repository] : undefined
		})
		const repositories = Object.fromEntries(
			entries.filter((entry): entry is [string, DockerHubRepository] => Boolean(entry)),
		)

		const aggregatesNamespaces: Record<string, DockerHubNamespaceAggregate> = {}
		for (const namespace of Object.keys(namespacePackages)) {
			const repoIds = namespacePackages[namespace]
			const namespaceRepos = repoIds
				.map(id => repositories[id])
				.filter((repo): repo is DockerHubRepository => Boolean(repo) && repo.namespace === namespace)
			aggregatesNamespaces[namespace] = {
				repositories: namespaceRepos.map(repo => repo.fullName),
				pulls: namespaceRepos.reduce((total, repo) => total + repo.pullCount, 0),
				stars: namespaceRepos.reduce((total, repo) => total + repo.starCount, 0),
			}
		}

		const list = Object.values(repositories)
		return {
			repositories,
			aggregates: {
				totalRepositories: list.length,
				totalPulls: list.reduce((total, repo) => total + repo.pullCount, 0),
				totalStars: list.reduce((total, repo) => total + repo.starCount, 0),
				namespaces: aggregatesNamespaces,
			},
			errors: [...this.#errors],
		}
	}
}
