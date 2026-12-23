/**
 * Pick a locale-specific value from an AMO-style localized field.
 *
 * @param   {unknown}        value  - Localized string map or plain string.
 * @param   {string}         locale - Preferred locale.
 * @returns {string|undefined}        Selected string.
 */
export const localize = (value: unknown, locale = 'en-US'): string | undefined => {
	if (typeof value === 'string') return value
	if (!value || typeof value !== 'object' || Array.isArray(value)) return
	const values = value as Record<string, unknown>
	const candidates = [locale, locale.split('-')[0] ?? 'en', 'en-US', 'en']
	for (const key of candidates) {
		const candidate = values[key]
		if (typeof candidate === 'string' && candidate.trim()) return candidate
	}
	for (const candidate of Object.values(values)) {
		if (typeof candidate === 'string' && candidate.trim()) return candidate
	}
}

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
	const output = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
	return output.length ? output : undefined
}

export const unique = (values: string[] | undefined): string[] | undefined => {
	if (!values) return
	const output = Array.from(new Set(values.map(value => value.trim()).filter(Boolean)))
	return output.length ? output : undefined
}

export const parseCount = (value: string | number | null | undefined): number | undefined => {
	if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
	if (typeof value !== 'string') return
	const clean = value.replace(/[,\s]/g, '').replace(/\+$/, '')
	if (!clean) return
	const match = /^(\d+(?:\.\d+)?)([KMB])?$/i.exec(clean)
	if (!match) return
	const base = Number(match[1])
	if (!Number.isFinite(base)) return
	const multiplier = { k: 1_000, m: 1_000_000, b: 1_000_000_000 }[(match[2] ?? '').toLowerCase()] ?? 1
	return Math.round(base * multiplier)
}

export const normalizeDate = (value: unknown): string | undefined => {
	const text = asString(value)
	if (!text) return
	const timestamp = Date.parse(text)
	if (Number.isNaN(timestamp)) return text
	return new Date(timestamp).toISOString()
}

export const parseHumanDate = (value: string | undefined): string | undefined => {
	if (!value) return
	const trimmed = value.trim()
	const months: Record<string, number> = {
		jan: 0,
		feb: 1,
		mar: 2,
		apr: 3,
		may: 4,
		jun: 5,
		jul: 6,
		aug: 7,
		sep: 8,
		oct: 9,
		nov: 10,
		dec: 11,
	}
	const match = /^([A-Za-z]{3,})\.?\s+(\d{1,2}),\s*(\d{4})$/.exec(trimmed)
	if (match) {
		const month = months[(match[1] ?? '').slice(0, 3).toLowerCase()]
		const day = Number(match[2])
		const year = Number(match[3])
		if (month === undefined || !Number.isFinite(day) || !Number.isFinite(year)) return
		return new Date(Date.UTC(year, month, day)).toISOString()
	}
	const timestamp = Date.parse(trimmed)
	if (!Number.isNaN(timestamp)) return new Date(timestamp).toISOString()
}

export const isHostPermission = (permission: string) => permission === '<all_urls>' || /^[a-z*]+:\/\//i.test(permission)

export const splitPermissions = (permissions: unknown, hostPermissions: unknown) => {
	const host = new Set<string>()
	const api = new Set<string>()
	const add = (value: unknown) => {
		if (!Array.isArray(value)) return
		for (const item of value) {
			if (typeof item !== 'string' || !item.trim()) continue
			const trimmed = item.trim()
			if (isHostPermission(trimmed)) host.add(trimmed)
			else api.add(trimmed)
		}
	}
	add(permissions)
	add(hostPermissions)
	return {
		permissions: api.size ? Array.from(api) : undefined,
		hostPermissions: host.size ? Array.from(host) : undefined,
	}
}
