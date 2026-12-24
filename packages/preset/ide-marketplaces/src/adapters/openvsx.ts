import {
	asNumber,
	asString,
	asStringArray,
	asStringRecord,
	normalizeDate,
	parseMarketplaceExtensionId,
	unique,
} from '../utils'

import type { IdeMarketplaceAdapter, IdeMarketplaceAdapterContext, IdeMarketplaceSeriesPoint } from '../types'

export const OPEN_VSX_API_URL = 'https://open-vsx.org/api'

type OpenVsxExtension = {
	error?: string
	namespace?: string
	namespaceDisplayName?: string
	name?: string
	displayName?: string
	description?: string
	version?: string
	timestamp?: string
	downloadCount?: number
	averageRating?: number
	reviewCount?: number
	verified?: boolean
	preRelease?: boolean
	targetPlatform?: string
	license?: string
	repository?: string
	homepage?: string
	categories?: string[]
	tags?: string[]
	dependencies?: unknown
	extensionKind?: string[]
	engines?: Record<string, unknown>
	files?: { icon?: string; [key: string]: unknown }
	allVersions?: Record<string, unknown>
	downloadSizes?: Record<string, unknown>
}

type OpenVsxVersion = {
	version?: string
	timestamp?: string
}

const parseDependencies = (value: unknown): string[] | undefined => {
	if (!Array.isArray(value)) return
	const output: string[] = []
	for (const item of value) {
		if (typeof item === 'string') {
			const trimmed = item.trim()
			if (trimmed) output.push(trimmed)
			continue
		}
		if (!item || typeof item !== 'object') continue
		const record = item as Record<string, unknown>
		const target = asString(record.extension) ?? asString(record.name) ?? asString(record.id)
		if (!target) continue
		const namespace = asString(record.namespace) ?? asString(record.publisher)
		output.push(namespace && !target.includes('.') && !target.includes('/') ? `${namespace}.${target}` : target)
	}
	return unique(output)
}

const getTargetPlatforms = (data: OpenVsxExtension): string[] | undefined => {
	const targetPlatform = asString(data.targetPlatform)
	if (targetPlatform) return [targetPlatform]
	if (data.downloadSizes && typeof data.downloadSizes === 'object') {
		return asStringArray(Object.keys(data.downloadSizes))
	}
}

const collectSeries = async (
	data: OpenVsxExtension,
	context: IdeMarketplaceAdapterContext,
): Promise<IdeMarketplaceSeriesPoint[] | undefined> => {
	if (!context.includeSeries) return
	const allVersions = data.allVersions
	if (!allVersions || typeof allVersions !== 'object') return
	const entries = Object.entries(allVersions)
		.filter(
			(entry): entry is [string, string] =>
				entry[0] !== 'latest' && typeof entry[1] === 'string' && entry[1].trim().length > 0,
		)
		.slice(0, context.seriesLimit)
	if (!entries.length) return
	const points = await collectVersionDetails(entries, context)
	points.sort((a, b) => a.date.localeCompare(b.date))
	return points.length ? points : undefined
}

const collectVersionDetails = async (
	entries: [string, string][],
	context: IdeMarketplaceAdapterContext,
): Promise<IdeMarketplaceSeriesPoint[]> => {
	const resolved = await Promise.all(
		entries.map(async ([version, url]): Promise<IdeMarketplaceSeriesPoint | undefined> => {
			try {
				const detail = await context.getJson<OpenVsxVersion>(url)
				const date = normalizeDate(detail.timestamp)
				const resolvedVersion = asString(detail.version) ?? version
				if (!date || !resolvedVersion) return
				return { date, version: resolvedVersion }
			} catch {
				return
			}
		}),
	)
	const points: IdeMarketplaceSeriesPoint[] = []
	for (const point of resolved) {
		if (point) points.push(point)
	}
	return points
}

/**
 * Collect Open VSX extension metadata through its documented REST API.
 *
 * @param   {object} target  - Marketplace target (`publisher.extension`).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectOpenVsx: IdeMarketplaceAdapter = async (target, context) => {
	const parsedId = parseMarketplaceExtensionId(target.id)
	if (!parsedId) {
		throw new Error(`Open VSX extension id "${target.id}" must use "publisher.name" or "publisher/name"`)
	}
	const url = `${OPEN_VSX_API_URL}/${encodeURIComponent(parsedId.publisher)}/${encodeURIComponent(parsedId.name)}`
	const data = await context.getJson<OpenVsxExtension>(url)
	if (data.error || (!asString(data.namespace) && !asString(data.name))) {
		throw new Error(`Open VSX extension "${target.id}" not found`)
	}
	const namespace = asString(data.namespace) ?? parsedId.publisher
	const extensionName = asString(data.name) ?? parsedId.name
	const slug = `${namespace}.${extensionName}`
	const name = asString(data.displayName) ?? extensionName
	const ratingsCount = asNumber(data.reviewCount)
	const rating = ratingsCount === 0 ? undefined : asNumber(data.averageRating)
	const downloads = asNumber(data.downloadCount)
	const series = await collectSeries(data, context)
	return {
		slug,
		name,
		url: `https://open-vsx.org/extension/${encodeURIComponent(namespace)}/${encodeURIComponent(extensionName)}`,
		sourceUrl: url,
		publisher: asString(data.namespaceDisplayName) ?? namespace,
		publisherVerified: data.verified === true,
		description: asString(data.description),
		icon: asString(data.files?.icon),
		categories: asStringArray(data.categories),
		tags: asStringArray(data.tags),
		rating,
		ratingsCount,
		version: asString(data.version),
		updatedAt: normalizeDate(data.timestamp),
		license: asString(data.license),
		repository: asString(data.repository),
		homepage: asString(data.homepage),
		downloads,
		downloadsKind: downloads !== undefined ? 'exact' : 'unavailable',
		dependencies: parseDependencies(data.dependencies),
		engines: asStringRecord(data.engines),
		targetPlatforms: getTargetPlatforms(data),
		extensionKind: asStringArray(data.extensionKind),
		preRelease: typeof data.preRelease === 'boolean' ? data.preRelease : undefined,
		series,
		seriesKind: series ? 'release-history' : undefined,
	}
}
