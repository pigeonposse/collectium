import { asNumber, asString, asStringRecord, normalizeDate, stripHtml, unique } from '../utils'

import type { IdeMarketplaceAdapter, IdeMarketplaceAdapterContext, IdeMarketplaceSeriesPoint } from '../types'

export const JETBRAINS_MARKETPLACE_API_URL = 'https://plugins.jetbrains.com/api'

type JbPlugin = {
	id?: number | string
	name?: string
	xmlId?: string
	link?: string
	description?: string
	preview?: string
	cdate?: number | string
	family?: string
	downloads?: number
	pricingModel?: string
	icon?: string
	vendor?: {
		name?: string
		publicName?: string
		isVerified?: boolean
	}
	urls?: {
		url?: string
		licenseUrl?: string
		sourceCodeUrl?: string
	}
	tags?: Array<{ name?: string } | string>
}

type JbUpdate = {
	version?: string
	cdate?: number | string
	channel?: string
	listed?: boolean
	hidden?: boolean
	compatibleVersions?: Record<string, unknown>
}

type JbRating = {
	votes?: Record<string, unknown>
}

type JbSearchResponse = {
	plugins?: Array<{ id?: number | string; xmlId?: string }>
}

type NormalizedUpdate = {
	version: string
	date: string
	channel?: string
	compatibleWith?: Record<string, string>
}

const resolvePluginId = async (id: string, context: IdeMarketplaceAdapterContext): Promise<string> => {
	const trimmed = id.trim()
	if (/^\d+$/.test(trimmed)) return trimmed
	const url = `${JETBRAINS_MARKETPLACE_API_URL}/searchPlugins?search=${encodeURIComponent(trimmed)}&max=20`
	const data = await context.getJson<JbSearchResponse>(url)
	const match = (data.plugins ?? []).find(plugin => asString(plugin.xmlId)?.toLowerCase() === trimmed.toLowerCase())
	const pluginId = asString(match?.id)
	if (!pluginId) throw new Error(`JetBrains plugin "${id}" not found`)
	return pluginId
}

const normalizeUpdates = (updates: JbUpdate[] | undefined): NormalizedUpdate[] => {
	const output: NormalizedUpdate[] = []
	for (const update of updates ?? []) {
		if (!update || typeof update !== 'object' || update.listed === false || update.hidden === true) continue
		const version = asString(update.version)
		const date = normalizeDate(update.cdate)
		if (!version || !date) continue
		const channel = asString(update.channel)
		const compatibleWith = asStringRecord(update.compatibleVersions)
		output.push({
			version,
			date,
			...(channel ? { channel } : {}),
			...(compatibleWith ? { compatibleWith } : {}),
		})
	}
	return output.sort((a, b) => b.date.localeCompare(a.date))
}

const parseRating = (data: JbRating | undefined) => {
	const votes = data?.votes
	if (!votes || typeof votes !== 'object') return {}
	let count = 0
	let weighted = 0
	for (const [starsValue, votesValue] of Object.entries(votes)) {
		const stars = Number(starsValue)
		const votesCount = asNumber(votesValue)
		if (!Number.isFinite(stars) || votesCount === undefined || votesCount <= 0) continue
		count += votesCount
		weighted += stars * votesCount
	}
	if (!count) return {}
	const rating = Math.round((weighted / count + Number.EPSILON) * 100) / 100
	return { rating, ratingsCount: count }
}

const collectSeries = (
	updates: NormalizedUpdate[],
	context: IdeMarketplaceAdapterContext,
): IdeMarketplaceSeriesPoint[] | undefined => {
	if (!context.includeSeries) return
	const points = updates
		.slice(0, context.seriesLimit)
		.map(update => ({
			date: update.date,
			version: update.version,
			...(update.channel ? { channel: update.channel } : {}),
		}))
		.sort((a, b) => a.date.localeCompare(b.date))
	return points.length ? points : undefined
}

/**
 * Collect JetBrains Marketplace plugin metadata through its public API.
 *
 * Accepts a numeric plugin id or an `xmlId` (resolved with the search endpoint).
 *
 * @param   {object} target  - Marketplace target (numeric id or xmlId).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectJetbrains: IdeMarketplaceAdapter = async (target, context) => {
	const pluginId = await resolvePluginId(target.id, context)
	const url = `${JETBRAINS_MARKETPLACE_API_URL}/plugins/${encodeURIComponent(pluginId)}`
	const updatesUrl = `${url}/updates?size=${context.includeSeries ? context.seriesLimit : 1}`
	const [plugin, rawUpdates, ratingData] = await Promise.all([
		context.getJson<JbPlugin>(url),
		context.getJson<JbUpdate[]>(updatesUrl).catch(() => []),
		context.getJson<JbRating>(`${url}/rating`).catch(() => undefined),
	])
	const name = asString(plugin.name)
	if (!name) throw new Error(`JetBrains plugin "${target.id}" not found`)
	const updates = normalizeUpdates(Array.isArray(rawUpdates) ? rawUpdates : [])
	const latest = updates[0]
	const tags = unique(
		(plugin.tags ?? [])
			.map(tag => (typeof tag === 'string' ? asString(tag) : asString(tag?.name)))
			.filter((tag): tag is string => Boolean(tag)),
	)
	const iconRaw = asString(plugin.icon)
	const icon = iconRaw
		? /^https?:\/\//i.test(iconRaw)
			? iconRaw
			: `https://plugins.jetbrains.com${iconRaw.startsWith('/') ? '' : '/'}${iconRaw}`
		: undefined
	const link = asString(plugin.link)
	const pageUrl = link ? (link.startsWith('http') ? link : `https://plugins.jetbrains.com${link}`) : url
	const downloads = asNumber(plugin.downloads)
	const pricingModel = asString(plugin.pricingModel)
	const { rating, ratingsCount } = parseRating(ratingData)
	const series = collectSeries(updates, context)
	return {
		slug: asString(plugin.xmlId) ?? pluginId,
		name,
		url: pageUrl,
		sourceUrl: url,
		publisher: asString(plugin.vendor?.publicName) ?? asString(plugin.vendor?.name),
		publisherVerified: plugin.vendor?.isVerified === true,
		description: stripHtml(plugin.description) ?? asString(plugin.preview),
		icon,
		categories: tags,
		rating,
		ratingsCount,
		version: latest?.version,
		updatedAt: latest?.date,
		price: pricingModel && /^free$/i.test(pricingModel) ? 0 : undefined,
		pricingModel,
		repository: asString(plugin.urls?.sourceCodeUrl),
		downloads,
		downloadsKind: downloads !== undefined ? 'exact' : 'unavailable',
		compatibleWith: latest?.compatibleWith,
		family: asString(plugin.family),
		series,
		seriesKind: series ? 'release-history' : undefined,
	}
}
