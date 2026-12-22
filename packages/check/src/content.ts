import { deserialize as yamlParse } from '@structium/yaml'
import { deserialize as tomlParse } from '@structium/toml'
import { readFile } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'

export const getContent = async <Obj extends object = object>(content: string): Promise<Obj | string> => {
	try {
		const getObject = async (data: string) => {
			try {
				const r = JSON.parse(data) as Obj
				if (r && typeof r === 'object') return r
				throw new Error('Not an object')
			} catch {
				try {
					const r = (await yamlParse(data)) as Obj
					if (r && typeof r === 'object') return r
					throw new Error('Not an object')
				} catch {
					try {
						const r = (await tomlParse(data)) as Obj
						if (r && typeof r === 'object' && Object.keys(r).length > 0) return r
						throw new Error('Not an object')
					} catch {
						return
					}
				}
			}
		}

		const res = await getObject(content)

		return res ? res : content
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		throw new Error(`Error getting data: ${message}`)
	}
}

const isUrl = (value: string | URL): boolean => {
	try {
		new URL(value)
		return true
	} catch {
		return false
	}
}

const isPath = (str: string) => {
	if (isAbsolute(str) || /^(\.\/|\.\.\/|[A-Za-z]:\\|\/)/.test(str)) {
		if (isAbsolute(str) || /^(\.\/|\.\.\/|[A-Za-z]:\\|\/)/.test(str)) {
			if (/\s(?!\\)/.test(str) && !/\\\s/.test(str)) return false

			try {
				const normalizedPath = join(str)
				return normalizedPath !== ''
			} catch {
				return false
			}
		}
	}
	return false
}

export const getStringType = (value: string): 'text' | 'url' | 'path' => {
	if (isUrl(value)) return 'url'
	if (isPath(value)) return 'path'
	return 'text'
}

export const getContentFrom = async <Obj extends object = object>(value: string): Promise<Obj | string> => {
	const type = getStringType(value)

	const res =
		type === 'path' ? await readFile(value, 'utf-8') : type === 'url' ? await (await fetch(value)).text() : value

	return await getContent<Obj>(res)
}
