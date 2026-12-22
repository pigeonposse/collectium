import { z } from '../_shared/validate'
import {
	CollectiumSuperMininal,
	type CollectiumConfig,
	type PresetDefinition,
	type PresetMap,
	type PresetResults,
} from '../_super/main'
import { Custom, type CustomOpts } from '../custom/main'

import type { ZodAnyType } from '../_shared/validate'

export type CollectiumOpts<P extends PresetMap = PresetMap> = {
	/**
	 * Provider presets registered under their output key.
	 *
	 * @example
	 * {
	 *   github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
	 *   npm: setNpmPreset({ packages: ['collectium'] }),
	 * }
	 */
	preset?: P
	/**
	 * Custom URL/callback collectors.
	 */
	custom?: CustomOpts
	/**
	 * Global configuration for all collectors.
	 */
	config?: CollectiumConfig
}

export type CollectiumRes<P extends PresetMap = PresetMap> = {
	/**
	 * Results keyed by preset ID.
	 */
	preset?: PresetResults<P>
	/**
	 * Results of the custom collector.
	 */
	custom?: Awaited<ReturnType<Custom['get']>>
	/** Execution time in milliseconds */
	timeout: number
}

export type { CollectiumOpts as CollectiumOptions, PresetDefinition, PresetMap, PresetResults }

/**
 * Identity helper that preserves the inferred type of Collectium options.
 *
 * @param   {CollectiumOpts} v - Collectium options.
 * @returns {CollectiumOpts}     The same options with full type inference.
 */
export const defineConfig = <P extends PresetMap = PresetMap>(v: CollectiumOpts<P>): CollectiumOpts<P> => v

type PresetEntry = {
	definition: PresetDefinition<unknown>
	schema: ZodAnyType
}

const maskSensitive = (value: unknown): unknown => {
	if (Array.isArray(value)) return value.map(maskSensitive)
	if (value && typeof value === 'object') {
		return Object.fromEntries(
			Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
				key,
				/token|secret|password|api[_-]?key|authorization/i.test(key) ? '***' : maskSensitive(entry),
			]),
		)
	}
	return value
}

/**
 * Provider-agnostic Collectium orchestrator.
 *
 * `Collectium` runs the configured presets and the optional custom collector,
 * validates schemas and returns normalized results under `result.preset`.
 *
 * @see https://collectium.pigeonposse.com/guide/core
 * @example
 * import { Collectium } from '@collectium/core'
 * import setGithubPreset from '@collectium/preset-github'
 * import setNpmPreset from '@collectium/preset-npm'
 *
 * const collectium = new Collectium({
 *   preset: {
 *     github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
 *     npm: setNpmPreset({ packages: ['collectium'] }),
 *   },
 *   config: { skipError: true, skipWarn: true },
 * })
 *
 * const data = await collectium.get()
 */
export class Collectium<P extends PresetMap = PresetMap> extends CollectiumSuperMininal {
	presets: Record<string, PresetEntry>
	custom
	schema

	constructor(
		public opts: CollectiumOpts<P>,
		config?: CollectiumConfig,
	) {
		const mergedConfig = config ? { ...opts.config, ...config } : opts.config
		super({ config: mergedConfig })

		this.presets = Object.fromEntries(
			Object.entries(this.opts.preset || {}).map(([id, definition]) => {
				const schema = definition.schema?.(z) || z.any()
				return [id, { definition, schema }]
			}),
		)

		this.custom = new Custom(this.opts.custom || {}, mergedConfig)

		const presetSchemas = Object.fromEntries(Object.entries(this.presets).map(([id, entry]) => [id, entry.schema]))

		this.schema = {
			res: z.object({
				preset: this.opts.preset
					? z.object(presetSchemas).optional()
					: z.record(z.string(), z.any()).optional(),
				custom: this.custom.schema.res.optional(),
				timeout: z.number().describe('time in milliseconds'),
			}),
		}

		if (this.config?.debug)
			console.dir(
				{
					presets: Object.fromEntries(
						Object.entries(this.presets).map(([id, entry]) => [
							id,
							{ options: maskSensitive(entry.definition.options) },
						]),
					),
					custom: maskSensitive(this.custom.opts),
					config: this.config,
				},
				{ depth: Infinity },
			)
	}

	/**
	 * Run one configured preset.
	 *
	 * @param   {string}            id - Preset ID.
	 * @returns {Promise<unknown>}     Preset result.
	 */
	async collectPreset(id: string) {
		const entry = this.presets[id]
		if (!entry) throw new Error(`Preset "${id}" is not configured`)
		return await entry.definition.get({ config: this.config })
	}

	async get(): Promise<CollectiumRes<P>> {
		if (!this.opts) throw new Error('Options do not exist')

		const startTime = performance.now()
		const res: CollectiumRes<P> = {
			custom: undefined,
			timeout: 0,
		}

		if (this.opts.preset) {
			const entries = await Promise.all(
				Object.entries(this.presets).map(async ([id, entry]) => {
					try {
						const data = await entry.definition.get({ config: this.config })
						return [id, data] as const
					} catch (error) {
						if (this.config.skipError) {
							if (!this.config.skipWarn) console.warn(`[collectium] preset "${id}" failed:`, error)
							return [id, undefined] as const
						}
						throw error
					}
				}),
			)
			res.preset = Object.fromEntries(entries) as PresetResults<P>
		}

		res.custom = await this.custom.get()
		res.timeout = performance.now() - startTime

		return res
	}
}
