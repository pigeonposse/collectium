import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import type { McpCacheOptions } from './types'

export type CacheSource = 'local' | 'sqlite'

export type CachedData = {
	source: CacheSource
	data: unknown
}

export const resolveCacheSource = (
	cache: McpCacheOptions | undefined,
	source?: CacheSource,
): { source: CacheSource; path: string } => {
	if (!cache?.local && !cache?.sqlite)
		throw new Error('No cached data configured. Use --data-local <file> or --data-sqlite <file>.')
	const resolvedSource = source ?? (cache.local ? 'local' : 'sqlite')
	const path = resolvedSource === 'local' ? cache.local : cache.sqlite
	if (!path) throw new Error(`Cache source "${resolvedSource}" is not configured`)
	return { source: resolvedSource, path: resolve(path) }
}

/**
 * Read the latest data persisted by `@collectium/api/local` or `@collectium/api/sqlite`.
 *
 * @param   {McpCacheOptions}          cache  - Configured cache paths.
 * @param   {CacheSource}              [source] - Preferred source.
 * @returns {Promise<CachedData>}               Parsed cached data.
 */
export const readCachedData = async (cache: McpCacheOptions | undefined, source?: CacheSource): Promise<CachedData> => {
	const resolved = resolveCacheSource(cache, source)
	if (resolved.source === 'local') {
		const text = await readFile(resolved.path, 'utf-8')
		return { source: 'local', data: JSON.parse(text) }
	}
	let DatabaseSync: new (
		path: string,
		options?: { readOnly?: boolean },
	) => {
		prepare: (query: string) => { get: (key: string) => unknown }
		close: () => void
	}
	try {
		const sqlite = (await import('node:sqlite')) as unknown as {
			DatabaseSync: typeof DatabaseSync
		}
		DatabaseSync = sqlite.DatabaseSync
	} catch {
		throw new Error('SQLite cache requires Node.js 22+ with node:sqlite support')
	}
	const db = new DatabaseSync(resolved.path, { readOnly: true })
	try {
		const row = db.prepare('SELECT value FROM app_data WHERE key = ?').get('all_data') as
			{ value?: string } | undefined
		if (!row?.value) throw new Error('No cached data found in SQLite database')
		return { source: 'sqlite', data: JSON.parse(row.value) }
	} finally {
		db.close()
	}
}

export const extractCachedPreset = (data: unknown, preset?: string) => {
	if (!preset || preset === 'all') return data
	if (!data || typeof data !== 'object' || !('preset' in data)) throw new Error('Cached data has no preset results')
	const presets = (data as { preset?: Record<string, unknown> }).preset
	if (!presets?.[preset]) throw new Error(`Preset "${preset}" not found in cached data`)
	return presets[preset]
}
