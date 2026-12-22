import { join } from 'node:path'
import { toJSONSchema, z } from 'zod'

import { boldOut, ensureDir, fnConstructor, successOut, writeJSON } from './utils'

import type { Collectium } from '@collectium/core'

export type BuildSchemaParams = {
	input: Collectium
	/**
	 * Output dir
	 *
	 * @default 'build/schema'
	 */
	output?: string
}

/**
 * Convert the content Zod schemas exposed by configured presets to JSON Schema files.
 *
 * When only one preset exposes content, files are written as `<key>.json`.
 * With multiple content presets, files are grouped under `<preset>/<key>.json`.
 *
 * @param   {BuildSchemaParams} params        - Collectium instance and output path.
 * @param   {string}            params.output - Output directory (default: `build/schema`).
 * @returns {Promise<void>}                   Resolves when every schema file is written.
 */
export const buildSchema = async ({ input, output = 'build/schema' }: BuildSchemaParams): Promise<void> => {
	const run = async () => {
		await ensureDir(output)

		const entries = Object.entries(input.presets)
		const contentPresets = entries
			.map(([id, entry]) => ({
				id,
				content: entry.definition.content?.({ config: input.config }),
			}))
			.filter(item => item.content && Object.keys(item.content).length > 0)

		let written = 0
		for (const preset of contentPresets) {
			const files = Object.entries(preset.content || {})
			for (const [key, entry] of files) {
				const schemaFn = typeof entry === 'object' && !Array.isArray(entry) ? entry.schema : undefined
				if (!schemaFn) continue
				const zodSchema = schemaFn(z)
				if (!zodSchema) continue
				const jsonSchema = toJSONSchema(zodSchema, { io: 'input', unrepresentable: 'any' })
				const file =
					contentPresets.length > 1 ? join(output, preset.id, key + '.json') : join(output, key + '.json')
				await writeJSON(file, jsonSchema)
				written++
				console.log(successOut(`Build schema file for ${boldOut(`${preset.id}.${key}`)}:`, file))
			}
		}

		if (written === 0) throw Error('No preset content schemas found')
	}

	await fnConstructor('Build Schema', run)
}

export default buildSchema
