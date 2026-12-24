export const asString = (value: unknown): string | undefined => {
	if (typeof value === 'string') {
		const trimmed = value.trim()
		if (trimmed) return trimmed
	}
	if (typeof value === 'number' && Number.isFinite(value)) return String(value)
}

export const asNumber = (value: unknown): number | undefined => {
	if (typeof value === 'number' && Number.isFinite(value)) return value
	if (typeof value === 'string') {
		const trimmed = value.trim()
		if (!trimmed) return
		const parsed = Number(trimmed)
		if (Number.isFinite(parsed)) return parsed
	}
}

export const asStringArray = (value: unknown): string[] | undefined => {
	if (!Array.isArray(value)) return
	const output = value
		.filter((item): item is string => typeof item === 'string')
		.map(item => item.trim())
		.filter(Boolean)
	return output.length ? Array.from(new Set(output)) : undefined
}

export const asStringRecord = (value: unknown): Record<string, string> | undefined => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return
	const entries = Object.entries(value as Record<string, unknown>)
		.map(([key, item]) => [key, asString(item)] as const)
		.filter((entry): entry is readonly [string, string] => Boolean(entry[0] && entry[1]))
	if (!entries.length) return
	return Object.fromEntries(entries)
}

export const unique = (values: string[] | undefined): string[] | undefined => {
	if (!values) return
	const output = Array.from(new Set(values.map(value => value.trim()).filter(Boolean)))
	return output.length ? output : undefined
}

export const normalizeDate = (value: unknown): string | undefined => {
	if (typeof value === 'number' && Number.isFinite(value)) return new Date(value).toISOString()
	if (typeof value !== 'string') return
	const trimmed = value.trim()
	if (!trimmed) return
	if (/^\d{10,}$/.test(trimmed)) {
		const milliseconds = Number(trimmed)
		if (Number.isFinite(milliseconds)) return new Date(milliseconds).toISOString()
	}
	const timestamp = Date.parse(trimmed)
	if (Number.isNaN(timestamp)) return
	return new Date(timestamp).toISOString()
}

export const splitList = (value: unknown): string[] | undefined => {
	const text = asString(value)
	if (!text) return
	const items = text
		.split(',')
		.map(item => item.trim())
		.filter(Boolean)
	return items.length ? Array.from(new Set(items)) : undefined
}

export const parseMarketplaceExtensionId = (
	id: string,
): { publisher: string; name: string; slug: string } | undefined => {
	const trimmed = id.trim()
	if (!trimmed) return
	const slashIndex = trimmed.indexOf('/')
	const separator = slashIndex >= 0 ? '/' : '.'
	const index = slashIndex >= 0 ? slashIndex : trimmed.indexOf('.')
	if (index <= 0 || index === trimmed.length - 1) return
	const publisher = trimmed.slice(0, index)
	const name = trimmed.slice(index + 1)
	if (!publisher || !name || name.includes(separator) || /\s/.test(publisher) || /\s/.test(name)) return
	return { publisher, name, slug: `${publisher}.${name}` }
}

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&',
	apos: "'",
	gt: '>',
	lt: '<',
	nbsp: ' ',
	quot: '"',
}

export const decodeHtmlEntities = (value: string): string =>
	value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
		if (code.startsWith('#x') || code.startsWith('#X')) {
			const parsed = Number.parseInt(code.slice(2), 16)
			return Number.isFinite(parsed) && parsed > 0 ? String.fromCodePoint(parsed) : entity
		}
		if (code.startsWith('#')) {
			const parsed = Number.parseInt(code.slice(1), 10)
			return Number.isFinite(parsed) && parsed > 0 ? String.fromCodePoint(parsed) : entity
		}
		return NAMED_ENTITIES[code.toLowerCase()] ?? entity
	})

export const stripHtml = (value: unknown): string | undefined => {
	const text = asString(value)
	if (!text) return
	const cleaned = text
		.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
		.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
		.replace(/<[^>]+>/g, ' ')
	const normalized = decodeHtmlEntities(cleaned).replace(/\s+/g, ' ').trim()
	return normalized || undefined
}
