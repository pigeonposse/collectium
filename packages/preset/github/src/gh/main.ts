import { CollectiumSuper, Sort, z } from '@collectium/core'

import { GitHubRepo } from './repo/main'
import { GitHubUser } from './user/main'

import type { GitHubOpts as GitHubOptsValue } from './_super/types'

export type GitHubOpts = {
	[key in string]: GitHubOptsValue
}

/**
 * Collect metadata for one or more GitHub targets.
 *
 * Each key in `GitHubOpts` is collected independently and exposed by the same key
 * in the result returned by {@link GitHub.get}.
 */
export class GitHub extends CollectiumSuper<GitHubOpts, string> {
	#part: Record<
		string,
		{
			repo: GitHubRepo
			user: GitHubUser
		}
	>

	schema
	data: z.infer<GitHub['schema']['res']> | undefined

	constructor(opts: GitHubOpts, config?: GitHub['config']) {
		super({
			opts,
			config,
			ERROR_ID: { '': '' },
		})

		const mappedObject = Object.fromEntries(
			Object.entries(this.opts).map(([key, opt]) => {
				const repo = new GitHubRepo(opt, config)
				const user = new GitHubUser(opt, config)

				return [
					key,
					{
						repo,
						user,
					},
				]
			}),
		)

		this.#part = mappedObject

		const first = this.#part[Object.keys(this.#part)[0]]
		this.schema = {
			content: first?.repo.schema.content,
			res: z.object({
				data: z.record(
					z.string(),
					z.object({
						repo: first?.repo.schema.res.optional() ?? z.unknown().optional(),
						user: first?.user.schema.res.optional() ?? z.unknown().optional(),
					}),
				),
				rate: z.union([
					z.object({
						limit: z.number(),
						remaining: z.number(),
						reset: z.number(),
						used: z.number(),
					}),
					z.literal(false),
				]),
			}),
		}
	}

	filter(index: string) {
		if (!this.data || !this.data.data?.[index]?.repo) throw new Error(`Data does not exist for index ${index}`)

		const s = new Sort(this.data.data?.[index]?.repo)
		return s
	}

	async getRateLimit() {
		const first = this.#part[Object.keys(this.#part)[0]]
		if (!first) return undefined
		if (!first.repo.opts.includeRateLimit) return false
		return (await first.repo.getRateLimit()) || undefined
	}

	async get() {
		const resultsEntries = await Promise.all(
			Object.entries(this.#part).map(async ([key, part]) => {
				return [
					key,
					{
						user: part.user.opts.includeUser ? await part.user.get() : undefined,
						repo: await part.repo.get(),
					},
				]
			}),
		)
		const rate = await this.getRateLimit()
		this.data = {
			data: Object.fromEntries(resultsEntries),
			rate: rate && typeof rate === 'object' ? rate.core || false : false,
		}
		return this.data
	}
}
