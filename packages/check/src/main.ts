import { globby } from 'globby'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { cwd, exit } from 'node:process'
import { styleText } from 'node:util'
import { fromError } from 'zod-validation-error'
import { z } from 'zod'

import { getConfig } from './config'
import { getContent } from './content'

import type { ContentEntry, ContentSchemaMap, CollectiumOpts } from '@collectium/core'

type Any = any
type ZodAnyType = z.ZodType<Any, Any, Any>
// Kept as a type alias for backwards-compatible local annotations.
type Content = ContentSchemaMap
type CollectiumOptsPath = string
export type CheckOpts = CollectiumOpts | CollectiumOptsPath

/**
 * Checker class to validate schemas against specified content files.
 *
 * It reads content definitions exposed by preset definitions in the Collectium
 * configuration. `run(id)` checks all files of `preset[id]`.
 *
 * @example
 * import { Checker } from '@collectium/check'
 * const checker = new Checker('./collectium.config.ts')
 * await checker.run('github', { cwd: process.cwd() })
 */
export class Checker {
	#opts

	constructor(opts: CheckOpts) {
		this.#opts = opts
	}

	async #validateSchema(schema: ZodAnyType, data: unknown, key: string, path?: string) {
		try {
			schema.parse(data)
			console.log(this.#style.successMsg(key, 'Successfully checked!'))
		} catch (err) {
			const e = fromError(err)
			console.error(this.#style.errorMsg(key, path ? `Error in path: ${path}\n${e.message}` : e.message))
			exit(1)
		}
	}

	#style = {
		warn: (msg: string) => styleText('yellow', styleText('bold', '⚠️') + ' ' + styleText('dim', msg)),
		errorMsg: (k: string, msg: string) => styleText('red', styleText('bold', '✦ ' + k) + ' ' + msg),
		info: (t: string, msg: string) => styleText('bold', t) + ' ' + styleText('dim', msg),
		successMsg: (k: string, msg: string) => styleText('green', styleText('bold', '✦ ' + k) + ' ' + msg),
	}

	async #execute(readeadFiles: Content, dir: string) {
		for (const key of Object.keys(readeadFiles)) {
			const file = readeadFiles[key]

			const isObj = typeof file !== 'string' && !Array.isArray(file)
			const entry = isObj ? (file as Exclude<ContentEntry, string | string[]>) : undefined
			const input = entry ? entry.input : (file as string | string[])
			const paths = typeof input === 'string' ? [input] : input
			const schemaFn = entry?.schema
			const schema = schemaFn ? await schemaFn(z) : undefined

			if (!schema) {
				console.log(this.#style.successMsg(key, 'Any schema provided'))
				continue
			}

			const localPaths = await globby(paths, {
				dot: true,
				onlyFiles: true,
				cwd: dir,
			})

			if (localPaths.length === 0) {
				await this.#validateSchema(schema, undefined, key)
				continue
			}

			for (const path of localPaths) {
				const content = await getContent(await readFile(join(dir, path), 'utf-8'))

				await this.#validateSchema(schema, content, key, path)

				break
			}
		}
	}

	async #getContent(id: string) {
		const opts = typeof this.#opts === 'string' ? await getConfig<CollectiumOpts>(this.#opts) : this.#opts
		const preset = opts.preset?.[id]
		if (!preset) return undefined
		return preset.content?.({ config: opts.config || {} }) as Content | undefined
	}

	async run(id: string, opts?: { cwd?: string }) {
		const dir = opts?.cwd || cwd()
		console.log(this.#style.info('Path to check:', dir), '\n')

		const readeadFiles = await this.#getContent(id)

		if (!readeadFiles) {
			console.warn(this.#style.warn('Nothing to check'))
			return undefined
		}
		await this.#execute(readeadFiles, dir)
	}
}
