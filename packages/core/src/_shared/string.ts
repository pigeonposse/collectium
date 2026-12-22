export const getContent = async <Obj extends object = object>(content: string): Promise<Obj | string> => {
	try {
		const parsed = JSON.parse(content) as Obj
		if (parsed && typeof parsed === 'object') return parsed
		return content
	} catch {
		return content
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
