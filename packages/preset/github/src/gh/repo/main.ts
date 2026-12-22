import { existsURL, objectMap, z } from '@collectium/core'

import { isImagePath } from '../../images'
import { matchPatterns } from '../../matcher'
import { parseContent } from '../../parse-content'
import { GitHubSuper } from '../_super/main'

import type { Any, Zod, ZodAnyType, ZodInfer } from '@collectium/core'
import type { GitHubOpts } from '../_super/types'

export type RepoRes = {
	id: string
	fullName: string
	owner: string
	url: string
	desc?: string
	homepage?: string

	isPrivate: boolean
	isArchived: boolean
	isDisabled: boolean
	isFork: boolean
	isTemplate: boolean
	isPinned: boolean

	stargazers: number
	watchers: number
	forks: number
	issues: number
	size?: number

	language?: string
	tags?: string[]
	createdAt?: string
	updatedAt?: string
	pushedAt?: string
	defaultBranch?: string

	license?: {
		key?: string
		name?: string
		url?: string
	}

	content?: Record<
		string,
		{
			url: string
			content?: Any
		}
	>

	releases?: {
		url: string
		tag: string
		name: string
		createdAt: string
		publishedAt: string
		assets?: {
			name: string
			id: number
			size: number
			downloadURL: string
			downloads: number
			createdAt: string
			updatedAt: string
		}[]
	}[]
}[]

export type RepoMeta = Omit<RepoRes[number], 'content' | 'releases'>

const mapWithConcurrency = async <T, R>(
	items: T[],
	limit: number,
	fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> => {
	const results: R[] = []
	let nextIndex = 0
	const workers = Array.from({ length: Math.min(Math.max(1, Math.floor(limit)), items.length) }, async () => {
		while (true) {
			const current = nextIndex++
			if (current >= items.length) return
			results[current] = await fn(items[current], current)
		}
	})
	await Promise.all(workers)
	return results
}

const schema = (zod: Zod, opts: GitHubOpts) => {
	const getFile = <T extends ZodAnyType>(content?: T) =>
		zod.object({
			url: zod.string(),
			content:
				content ||
				zod
					.union([
						zod.string(),
						zod
							.object({})
							.passthrough()
							.transform(val => val as object),
					])
					.optional(),
		})
	const content = opts.content
		? objectMap(opts.content, d => {
				if (typeof d === 'string' || Array.isArray(d)) return getFile()
				else return getFile(d.schema?.(zod) || undefined)
			})
		: undefined

	const contentSchema = content ? zod.object(content) : zod.record(zod.string(), getFile())

	return {
		res: zod.array(
			zod.object({
				id: zod.string(),
				fullName: zod.string(),
				owner: zod.string(),
				url: zod.string(),
				desc: zod.string().optional(),
				homepage: zod.string().optional(),

				isPrivate: zod.boolean(),
				isArchived: zod.boolean(),
				isDisabled: zod.boolean(),
				isFork: zod.boolean(),
				isTemplate: zod.boolean(),
				isPinned: zod.boolean(),

				stargazers: zod.number(),
				watchers: zod.number(),
				forks: zod.number(),
				issues: zod.number(),
				size: zod.number().optional(),

				language: zod.string().optional(),
				tags: zod.array(zod.string()).optional(),
				createdAt: zod.string().optional(),
				updatedAt: zod.string().optional(),
				pushedAt: zod.string().optional(),
				defaultBranch: zod.string().optional(),
				license: zod
					.object({
						key: zod.string().optional(),
						name: zod.string().optional(),
						url: zod.string().optional(),
					})
					.optional(),

				content: contentSchema.optional(),
				releases: zod
					.array(
						zod.object({
							url: zod.string(),
							tag: zod.string(),
							name: zod.string(),
							createdAt: zod.string(),
							publishedAt: zod.string(),
							assets: zod
								.array(
									zod.object({
										name: zod.string(),
										id: zod.number(),
										size: zod.number(),
										downloadURL: zod.string(),
										downloads: zod.number(),
										createdAt: zod.string(),
										updatedAt: zod.string(),
									}),
								)
								.optional(),
						}),
					)
					.optional(),
			}),
		) satisfies z.ZodSchema<RepoRes>,
		content: content,
		fileContentRes: getFile().optional(),
	}
}

export type RepoContentRes = RepoRes[number]['content']
export type RepoReleases = RepoRes[number]['releases']
export type RepoFileContentRes = ZodInfer<GitHubRepo['schema']['fileContentRes']>

type RawGitHubRepo = {
	name: string
	full_name?: string
	owner?: { login?: string }
	html_url: string
	description?: string | null
	homepage?: string | null
	fork?: boolean
	archived?: boolean
	disabled?: boolean
	private?: boolean
	is_template?: boolean
	size?: number
	open_issues_count?: number
	forks_count?: number
	watchers?: number
	stargazers_count?: number
	topics?: string[]
	language?: string | null
	created_at?: string
	updated_at?: string
	pushed_at?: string | null
	default_branch?: string
	license?: {
		key?: string
		name?: string
		html_url?: string
		url?: string
	} | null
}

export class GitHubRepo extends GitHubSuper {
	schema

	constructor(opts: GitHubOpts, config?: GitHubRepo['config']) {
		super(opts, config)

		this.schema = schema(z, this.opts)
	}

	async getPinnedRepos() {
		if (!this.opts.includePinned) return []
		try {
			const type = this.opts.userType === 'org' ? 'organization' : 'user'
			const response = (await this.gh.graphql(
				`query ($login: String!) {
				${type}(login: $login) {
				  pinnedItems(first: 6, types: REPOSITORY) {
				    nodes {
					  ... on Repository {
					    name
					  }
				    }
				  }
				}
			  }`,
				{
					login: this.opts.user,
					headers: this.opts.requestHeaders,
				},
			)) as
				| {
						[key in typeof type]: { pinnedItems: { nodes: { name: string }[] } }
				  }
				| undefined

			const pinnedItems =
				response &&
				typeof response === 'object' &&
				type in response &&
				typeof response[type] === 'object' &&
				'pinnedItems' in response[type]
					? response[type].pinnedItems
					: undefined
			const nodes = pinnedItems?.nodes || undefined
			return nodes?.map(d => d.name)
		} catch (error) {
			if (!this.config.skipWarn) console.warn('Error fetching pinned repositories:', error)
			return undefined
		}
	}

	async getReleases(repo: string, owner: string = this.opts.user): Promise<RepoReleases> {
		if (!this.opts.releases) return

		const response = await this.gh.request<Any[]>('GET /repos/{owner}/{repo}/releases', {
			owner,
			repo,
			headers: this.opts.requestHeaders,
		})

		return response.data.map(d => ({
			url: d.html_url,
			tag: d.tag_name,
			name: d.name || String(d.id),
			createdAt: d.created_at,
			publishedAt: d.published_at || d.created_at,
			assets:
				this.opts.releases === 'no-assets'
					? undefined
					: d.assets?.map((a: Any) => ({
							name: a.name,
							id: a.id,
							size: a.size,
							downloadURL: a.browser_download_url,
							downloads: a.download_count,
							createdAt: a.created_at,
							updatedAt: a.updated_at,
						})),
		}))
	}

	async getContent(repo: string, branch: string, owner: string = this.opts.user): Promise<RepoContentRes> {
		const res: RepoContentRes = {}

		try {
			const readeadFiles = this.opts.content
			if (!readeadFiles) return undefined

			for (const key of Object.keys(readeadFiles)) {
				const file = readeadFiles[key]
				const isObj = typeof file !== 'string' && !Array.isArray(file)
				const input = !isObj ? file : file.input
				const paths = typeof input === 'string' ? [input] : input
				const schemaFn = isObj ? file.schema : undefined

				for (const path of paths) {
					if (res[key]) continue

					const data = await this.geFileContent(repo, path, branch, owner)
					if (!data) continue

					const resOn = await this.opts?.hook?.onContent?.({
						opts: this.opts,
						path,
						id: key,
						url: data.url,
						content: data.content,
					})

					let content = resOn ? resOn : data.content

					if (schemaFn) {
						const schemaInstance = await schemaFn(z)
						if (schemaInstance) content = await this.validateSchema(schemaInstance, content)
					}

					res[key] = {
						url: data.url,
						content,
					}
				}
			}

			return Object.keys(res).length ? res : undefined
		} catch (e) {
			this.setError({
				id: this.ERROR_ID.GET_REPO_CONTENT,
				data: {
					e,
					props: { repo },
				},
			})
			return res
		}
	}

	async #getRepoList(): Promise<RawGitHubRepo[]> {
		const source =
			this.opts.repoSource === 'auto' ? (this.opts.token ? 'authenticated' : 'user') : this.opts.repoSource
		const perPage = 100
		const maxPages = Math.max(1, Math.floor(this.opts.maxPages || 10))
		const repoData: RawGitHubRepo[] = []
		const baseParams = {
			headers: this.opts.requestHeaders,
			type: this.opts.visibility === 'public' ? 'public' : 'all',
			sort: 'created',
			per_page: perPage,
			page: 1,
		}

		for (let page = 1; page <= maxPages; page++) {
			const params = { ...baseParams, page }
			const response =
				source === 'authenticated'
					? await this.gh.request<RawGitHubRepo[]>('GET /user/repos', params)
					: source === 'org'
						? await this.gh.request<RawGitHubRepo[]>('GET /orgs/{org}/repos', {
								...params,
								org: this.opts.user,
							})
						: await this.gh.request<RawGitHubRepo[]>('GET /users/{username}/repos', {
								...params,
								username: this.opts.user,
							})
			repoData.push(...(response.data || []))
			if (!response.data || response.data.length < perPage) break
		}

		return repoData
	}

	async #isContributor(owner: string, repo: string) {
		if (!this.opts.contributor) return true
		const target = this.opts.contributor.toLowerCase()
		const perPage = 100
		const maxPages = Math.max(1, Math.floor(this.opts.maxPages || 10))
		try {
			for (let page = 1; page <= maxPages; page++) {
				const response = await this.gh.request<{ login?: string }[]>('GET /repos/{owner}/{repo}/contributors', {
					owner,
					repo,
					per_page: perPage,
					page,
					headers: this.opts.requestHeaders,
				})
				const contributors = response.data || []
				if (contributors.some(item => item.login?.toLowerCase() === target)) return true
				if (contributors.length < perPage) break
			}
		} catch (error) {
			if (!this.config.skipWarn) console.warn('Error fetching contributors:', error)
		}
		return false
	}

	async #existGHLicense(key?: string) {
		try {
			if (!key) return
			const licenseUrl = `https://choosealicense.com/licenses/${key}/`
			if (await existsURL(licenseUrl)) return licenseUrl
			return
		} catch {
			return
		}
	}

	async get(): Promise<RepoRes | undefined> {
		try {
			const pinnedRepos = (await this.getPinnedRepos()) || []
			const repoData = await this.#getRepoList()
			const repoIDs = repoData.map(d => d.name)
			const reposMatch = matchPatterns(repoIDs, this.opts.repos)
			const excluded = new Set((this.opts.excludeRepos || []).map(name => name.toLowerCase()))

			const repos = await mapWithConcurrency(repoData, this.opts.concurrency, async repo => {
				if (!reposMatch.includes(repo.name)) return undefined
				const owner = repo.owner?.login || this.opts.user
				if (owner.toLowerCase() !== this.opts.user.toLowerCase() && this.opts.userType === 'org')
					return undefined
				if (this.opts.visibility === 'public' && repo.private) return undefined
				if (!this.opts.includeForks && repo.fork) return undefined
				if (!this.opts.includeArchived && repo.archived) return undefined
				if (!this.opts.includeDisabled && repo.disabled) return undefined

				const fullName = repo.full_name || `${owner}/${repo.name}`
				if (excluded.has(fullName.toLowerCase())) return undefined
				if (!(await this.#isContributor(owner, repo.name))) return undefined

				const license = repo.license
					? {
							key: repo.license.key,
							name: repo.license.name,
							url:
								repo.license.html_url ||
								(await this.#existGHLicense(repo.license.key)) ||
								repo.license.url ||
								undefined,
						}
					: undefined

				const meta: RepoMeta = {
					id: repo.name,
					fullName,
					owner,
					url: repo.html_url,
					desc: repo.description || undefined,
					homepage: repo.homepage || undefined,
					isFork: repo.fork || false,
					isTemplate: repo.is_template || false,
					isArchived: repo.archived || false,
					isDisabled: repo.disabled || false,
					isPrivate: repo.private || false,
					isPinned: pinnedRepos.includes(repo.name),
					size: repo.size,
					issues: repo.open_issues_count || 0,
					forks: repo.forks_count || 0,
					watchers: repo.watchers || 0,
					stargazers: repo.stargazers_count || 0,
					tags: repo.topics,
					language: repo.language || undefined,
					createdAt: repo.created_at || undefined,
					updatedAt: repo.updated_at || undefined,
					pushedAt: repo.pushed_at || undefined,
					defaultBranch: repo.default_branch,
					license,
				}

				const keep = await this.opts?.hook?.filterRepo?.({
					repo: meta,
					opts: this.opts,
				})
				if (keep === false) return undefined

				const branch =
					this.opts.branchMode === 'repository'
						? repo.default_branch || this.opts.branch || 'main'
						: this.opts.branch || 'main'

				const res: RepoRes[number] = {
					...meta,
					content: await this.getContent(repo.name, branch, owner),
					releases: await this.getReleases(repo.name, owner),
				}

				const resHooked = await this.opts?.hook?.afterRepo?.({
					data: res,
					opts: this.opts,
				})
				if (resHooked === false) return undefined
				return resHooked || res
			})

			return repos.filter(d => d !== undefined)
		} catch (e) {
			this.setError({
				id: this.ERROR_ID.GET_REPO_DATA,
				data: { e },
			})
			return undefined
		}
	}

	async geFileContent(
		repo: string,
		path: string,
		branch: string,
		owner: string = this.opts.user,
	): Promise<RepoFileContentRes> {
		try {
			const res = await this.gh.request<{ content?: string; download_url?: string }>(
				'GET /repos/{owner}/{repo}/contents/{path}',
				{
					owner,
					repo,
					path,
					ref: branch,
					headers: this.opts.requestHeaders,
				},
			)

			if (!res?.data || !res.data.content) return undefined

			const encodedPath = path
				.split('/')
				.map(segment => encodeURIComponent(segment))
				.join('/')
			const url = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${encodedPath}`
			if (isImagePath(path)) return { url, content: url }

			const text = Buffer.from(res.data.content, 'base64').toString('utf-8')
			const content = await parseContent(text)

			if (content) return { url, content }
			return undefined
		} catch (e) {
			this.setError({
				id: this.ERROR_ID.GET_REPO_FILE_CONTENT,
				data: {
					e,
					props: {
						repo,
						path,
					},
				},
			})

			return undefined
		}
	}
}
