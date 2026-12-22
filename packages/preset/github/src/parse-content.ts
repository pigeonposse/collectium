import { deserialize as tomlParse } from '@structium/toml'
import { deserialize as yamlParse } from '@structium/yaml'

/**
 * Parse JSON, YAML or TOML text into an object. Falls back to raw text.
 *
 * @param   {string}                       content - Raw file/response content.
 * @returns {Promise<object | string>}              Parsed object or raw string.
 */
export const parseContent = async <Obj extends object = object>(content: string): Promise<Obj | string> => {
	const tryObject = async (data: string) => {
		try {
			const parsed = JSON.parse(data) as Obj
			if (parsed && typeof parsed === 'object') return parsed
		} catch {
			// Try YAML next.
		}
		try {
			const parsed = (await yamlParse(data)) as Obj
			if (parsed && typeof parsed === 'object') return parsed
		} catch {
			// Try TOML next.
		}
		try {
			const parsed = (await tomlParse(data)) as Obj
			if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) return parsed
		} catch {
			// Return raw content.
		}
		return content
	}

	try {
		return await tryObject(content)
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		throw new Error(`Error getting data: ${message}`)
	}
}
