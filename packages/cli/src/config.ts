import { access } from 'node:fs/promises'
import { extname, isAbsolute, resolve } from 'node:path'
import { cwd } from 'node:process'

import { createJiti } from 'jiti'

const jiti = createJiti(import.meta.url, { interopDefault: true })

const load = async (path: string) => {
	const data = (await jiti.import(path)) as { default?: unknown } | unknown
	if (data && typeof data === 'object' && 'default' in data) {
		const module = data as { default?: unknown }
		return module.default ?? data
	}
	return data
}

export const getConfig = async <T = unknown>(path: string): Promise<T> => {
	const resolvedPath = isAbsolute(path) ? path : resolve(cwd(), path)
	if (extname(resolvedPath)) return (await load(resolvedPath)) as T

	const extensions = ['.ts', '.mts', '.cts', '.js', '.mjs', '.cjs']
	for (const ext of extensions) {
		try {
			const fullPath = `${resolvedPath}${ext}`
			await access(fullPath)
			return (await load(fullPath)) as T
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
			throw error
		}
	}

	throw new Error(`Config file not found for path: ${path}`)
}
