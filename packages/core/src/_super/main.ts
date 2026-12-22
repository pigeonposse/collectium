import { catchError, TypedError } from '../_shared/error'

import type { CreateUppercaseKeyValueObject, Response, ResponseVoid } from '../_shared/types'
import type { ZodAnyType, Zod } from '../_shared/validate'

export type CollectiumConfig = {
	/**
	 * Set if console.debug is active
	 *
	 * @default false
	 */
	debug?: boolean
	/**
	 * Skip method errors.
	 * If true, the error when getting data from a method is ignored and undefined is returned.
	 *
	 * @default false
	 */
	skipError?: boolean
	/**
	 * Skip warnings from methods.
	 *
	 * @default false
	 */
	skipWarn?: boolean
	/**
	 * Timeout in milliseconds for each HTTP request. `0` disables it.
	 *
	 * @default 15000
	 */
	timeout?: number
	/**
	 * Number of retries for transient network/HTTP errors.
	 *
	 * @default 2
	 */
	retries?: number
	/**
	 * Base retry delay in milliseconds (exponential backoff).
	 *
	 * @default 300
	 */
	retryDelay?: number
	/**
	 * Optional in-memory TTL cache (ms) for custom URL responses. `0` disables it.
	 *
	 * @default 0
	 */
	cacheTtl?: number
}

export type SchemaFn = (zod: Zod) => ZodAnyType | ResponseVoid

/**
 * Local content file definition used by checkers, builders and presets.
 */
export type ContentEntry =
	| string
	| string[]
	| {
			/**
			 * Input path or list of candidate paths.
			 */
			input: string | string[]
			/**
			 * Optional Zod schema for the parsed content.
			 */
			schema?: SchemaFn
	  }

export type ContentSchemaMap = Record<string, ContentEntry>

/**
 * A provider-agnostic collector registered in `Collectium` under `preset.<id>`.
 *
 * Presets own their API client, collector, normalization and optional local
 * content schemas. Core only orchestrates configuration, timing and results.
 */
export type PresetDefinition<Data = unknown> = {
	/**
	 * Run the collector and return normalized data.
	 */
	get: (params: { config: CollectiumConfig }) => Response<Data>
	/**
	 * Optional Zod schema describing the result.
	 */
	schema?: SchemaFn
	/**
	 * Optional local file schemas exposed to `@collectium/check` and `@collectium/builder`.
	 */
	content?: (params: { config: CollectiumConfig }) => ContentSchemaMap | undefined
	/**
	 * Optional preset options (useful for introspection/debugging).
	 */
	options?: unknown
}

export type PresetMap = Record<string, PresetDefinition<any>>

export type PresetResults<P extends PresetMap> = {
	[K in keyof P]: P[K] extends PresetDefinition<infer Data> ? Awaited<Data> : unknown
}

const ERROR_ID = { SCHEMA_VALIDATION: 'SCHEMA_VALIDATION' } as const

export class CollectiumSuperMininal {
	/**
	 * Configuration
	 */
	config

	constructor(value: { config?: CollectiumConfig }) {
		this.config = value.config || {}
	}
}

export class CollectiumSuper<Opts, ErrorID extends string> extends CollectiumSuperMininal {
	/**
	 * Controller for Fetch petitions.
	 * Use for abort or get the signal
	 */
	controller: AbortController

	/**
	 * Object with ERROR IDS
	 */
	ERROR_ID: CreateUppercaseKeyValueObject<ErrorID> & typeof ERROR_ID

	/**
	 * Error class
	 */
	Error

	/**
	 * Options
	 */
	opts

	constructor(value: { opts: Opts; config?: CollectiumConfig; ERROR_ID: CreateUppercaseKeyValueObject<ErrorID> }) {
		super({ config: value.config })

		this.opts = value.opts
		this.ERROR_ID = {
			...value.ERROR_ID,
			...ERROR_ID,
		}

		this.controller = new AbortController()

		this.Error = class CollectiumError extends TypedError<
			ErrorID,
			{
				e: unknown
				props?: Record<string, unknown>
			}
		> {}
	}

	protected async validateSchema<D = unknown>(schema: ZodAnyType, data: D): Promise<D> {
		const [error, res] = await catchError((async () => schema.parse(data))())

		if (error) {
			if (this.config.skipError) {
				if (!this.config.skipWarn) console.warn(this.ERROR_ID.SCHEMA_VALIDATION, error.message)
			} else throw new this.Error(this.ERROR_ID.SCHEMA_VALIDATION as ErrorID, { e: error })
		}
		return res
	}

	protected setError(value: {
		id: ErrorID
		data: {
			e: unknown
			props?: Record<string, unknown>
		}
	}) {
		// this.controller.abort() // no abort
		if (this.config?.skipError) {
			if (!this.config?.skipWarn) console.warn(value)
		} else throw new this.Error(value.id, value.data)
	}
}
