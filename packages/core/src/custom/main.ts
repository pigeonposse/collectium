import { catchError } from '../_shared/error'
import { fetchWithRetry } from '../_shared/fetch'
import { getContent } from '../_shared/string'
import { z, type ZodAnyType } from '../_shared/validate'
import { CollectiumSuper } from '../_super/main'

import type { Response } from '../_shared/types'
import type { CollectiumConfig, SchemaFn } from '../_super/main'

export type CustomContent = string | object

export type CustomGet = (params: { config: CollectiumConfig }) => Response<CustomContent>

export type CustomOpts = {
	[key in string]: {
		/**
		 * URL to fetch. Optional when `get` is provided.
		 */
		url?: string
		fetchOpts?: RequestInit
		schema?: SchemaFn
		on?: (content: CustomContent) => Response<CustomContent>
		/**
		 * Custom async fetcher. Useful for collectors that aggregate several URLs.
		 */
		get?: CustomGet
	}
}

const ERROR_ID = { GET_CUSTOM: 'GET_CUSTOM' } as const
type ErrorID = (typeof ERROR_ID)[keyof typeof ERROR_ID]
type SchemaCustom = {
	[key in keyof CustomOpts]: ZodAnyType
}
export class Custom extends CollectiumSuper<CustomOpts, ErrorID> {
	schema
	#cache = new Map<string, { expires: number; text: string }>()

	constructor(opts: CustomOpts, config?: Custom['config']) {
		super({
			opts,
			config,
			ERROR_ID: ERROR_ID,
		})

		const schema: SchemaCustom = {}

		for (const key in this.opts) schema[key] = this.opts[key].schema?.(z) || z.any()

		this.schema = { res: z.object(schema) }
	}

	async #fn() {
		const res: { [key in string]: CustomContent } = {}

		for (const key in this.opts) {
			const opt = this.opts[key]
			let data: CustomContent

			if (opt.get) {
				data = await opt.get({ config: this.config })
			} else {
				if (!opt.url) throw new Error(`Custom option "${key}" requires a url or a get callback`)
				const cacheTtl = this.config.cacheTtl || 0
				const cached = cacheTtl > 0 ? this.#cache.get(opt.url) : undefined
				let text = cached && cached.expires > Date.now() ? cached.text : undefined

				if (text === undefined) {
					const response = await fetchWithRetry(opt.url, opt.fetchOpts, {
						timeout: this.config.timeout,
						retries: this.config.retries,
						retryDelay: this.config.retryDelay,
					})
					if (!response.ok)
						throw new Error(`Custom request failed with status ${response.status}: ${opt.url}`)
					text = await response.text()
					if (cacheTtl > 0) this.#cache.set(opt.url, { expires: Date.now() + cacheTtl, text })
				}

				data = await getContent(text)
			}

			const onRes = await opt.on?.(data)
			if (onRes) data = onRes

			const schema = opt.schema?.(z)
			if (schema) res[key] = await this.validateSchema(schema, data)
			else res[key] = data
		}
		return res
	}

	async get() {
		const [e, res] = await catchError(this.#fn())
		if (e)
			this.setError({
				id: this.ERROR_ID.GET_CUSTOM,
				data: { e },
			})
		return res
	}
}
