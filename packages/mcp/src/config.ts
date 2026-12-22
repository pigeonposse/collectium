import { access } from 'node:fs/promises'
import { extname, resolve } from 'node:path'

import { createJiti } from 'jiti'

import type { McpConfigFile } from './types'

const jiti = createJiti(import.meta.url, { interopDefault: true })

const load = async (path: string) => {
	const data = (await jiti.import(path)) as { default?: unknown } | unknown
	if (data && typeof data === 'object' && 'default' in data) {
		const module = data as { default?: unknown }
		return module.default ?? data
	}
	return data
}

/**
 * Load an MCP/Collectium configuration file (TypeScript or JavaScript).
 *
 * @param   {string}               path - File path, with or without extension.
 * @returns {Promise<McpConfigFile>}      Loaded configuration.
 */
export const loadMcpConfig = async (path: string): Promise<McpConfigFile> => {
	const absolute = resolve(path)
	if (extname(absolute)) return (await load(absolute)) as McpConfigFile
	const extensions = ['.ts', '.mts', '.cts', '.js', '.mjs', '.cjs']
	for (const extension of extensions) {
		const candidate = `${absolute}${extension}`
		try {
			await access(candidate)
			return (await load(candidate)) as McpConfigFile
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
			throw error
		}
	}
	throw new Error(`Config file not found for path: ${path}`)
}

/**
 * Find a default config file in a directory.
 *
 * @param   {string}                  [dir] - Directory to inspect.
 * @returns {Promise<string | undefined>}     Existing config path, if any.
 */
export const findDefaultConfig = async (dir = process.cwd()): Promise<string | undefined> => {
	for (const name of [
		'collectium.config.ts',
		'collectium.config.mts',
		'collectium.config.js',
		'collectium.config.mjs',
		'collectium.config.cjs',
	]) {
		const candidate = resolve(dir, name)
		try {
			await access(candidate)
			return candidate
		} catch {
			// Continue searching.
		}
	}
	return undefined
}

/**
 * Identity helper with MCP-specific config typing.
 *
 * @param   {McpConfigFile} config - Configuration object.
 * @returns {McpConfigFile}          The same configuration with types preserved.
 */
export const defineMcpConfig = (config: McpConfigFile): McpConfigFile => config
