import { z } from 'zod'

import { toJsonSchemaSafe } from './utils'

import type { CollectiumConfig, ContentEntry, ContentSchemaMap, PresetDefinition } from '@collectium/core'

export type PresetEntryLike = {
	definition: PresetDefinition<unknown>
	schema: unknown
}

export const getPresetContent = (
	definition: PresetDefinition<unknown>,
	config: CollectiumConfig,
): ContentSchemaMap | undefined => {
	try {
		return definition.content?.({ config })
	} catch {
		return undefined
	}
}

export const serializeContentSchemas = (
	content: ContentSchemaMap | undefined,
): Record<string, { input: string | string[]; schema?: unknown }> | undefined => {
	if (!content) return undefined
	const output: Record<string, { input: string | string[]; schema?: unknown }> = {}
	for (const [key, entry] of Object.entries(content)) {
		if (typeof entry === 'string' || Array.isArray(entry)) {
			output[key] = { input: entry }
			continue
		}
		const typed = entry as Exclude<ContentEntry, string | string[]>
		const schemaFn = typed.schema
		let schema: unknown
		if (schemaFn) {
			try {
				const zodSchema = schemaFn(z)
				if (zodSchema) schema = toJsonSchemaSafe(zodSchema as never, 'input')
			} catch (error) {
				schema = { error: error instanceof Error ? error.message : String(error) }
			}
		}
		output[key] = { input: typed.input, schema }
	}
	return output
}
