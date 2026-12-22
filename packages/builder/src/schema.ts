import { join } from 'node:path'
import { toJSONSchema } from 'zod'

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
 * Convert the GitHub content Zod schemas of a Collectium instance to JSON Schema files.
 *
 * @param   {BuildSchemaParams} params        - Collectium instance and output path.
 * @param   {string}            params.output - Output directory (default: `build/schema`).
 * @returns {Promise<void>}                   Resolves when every schema file is written.
 */
export const buildSchema = async ({ input, output = 'build/schema' }: BuildSchemaParams): Promise<void> => {
	const run = async () => {
		await ensureDir(output)

		const zodSchemas = input.github.schema.content

		if (!zodSchemas) throw Error('Zod schemas does not exists')

		for (const [k, v] of Object.entries(zodSchemas)) {
			const jsonSchema = toJSONSchema(v.shape.content, { io: 'input', unrepresentable: 'any' })
			const file = join(output, k + '.json')

			await writeJSON(file, jsonSchema)
			console.log(successOut(`Build schema file for ${boldOut(k)}:`, file))
		}
	}

	await fnConstructor('Build Schema', run)
}

export default buildSchema
