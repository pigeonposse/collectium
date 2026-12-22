import { deserialize as tomlParse } from '@structium/toml'
import { deserialize as yamlParse } from '@structium/yaml'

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

export const encode = (data: string) => {
	const fromBinary = (msg: string) => {
		const ui = new Uint8Array(msg.length)
		for (let i = 0; i < msg.length; ++i) {
			ui[i] = msg.charCodeAt(i)
		}
		return ui
	}
	const res = fromBinary(atob(data))
	return res
}

export const decode = (content: string) => {
	const decoder = new TextDecoder()

	let data

	data = Uint8Array.from(atob(content), c => c.charCodeAt(0))
	data = decoder.decode(data)

	return data
}
