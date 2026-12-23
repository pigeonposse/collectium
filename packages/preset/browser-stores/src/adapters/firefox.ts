import { asNumber, asString, asStringArray, localize, normalizeDate, splitPermissions } from '../utils'

import type { BrowserStoreAdapter, BrowserStoreSeriesPoint } from '../types'

export const FIREFOX_ADDONS_API_URL = 'https://addons.mozilla.org/api/v5'

type LocalizedText = string | Record<string, string> | null

type AmoAddon = {
	slug?: string
	name?: LocalizedText
	summary?: LocalizedText
	description?: LocalizedText
	url?: string
	default_locale?: string
	icon_url?: string
	icons?: Record<string, string>
	authors?: Array<{ name?: string }>
	categories?: string[]
	ratings?: {
		average?: number
		count?: number
		text_count?: number
	}
	current_version?: {
		version?: string
		compatibility?: Record<string, unknown>
		file?: {
			created?: string
			permissions?: string[]
			host_permissions?: string[]
			optional_permissions?: string[]
		}
	}
	last_updated?: string
	average_daily_users?: number
	weekly_downloads?: number
	total_downloads?: number | null
	requires_payment?: boolean
	promoted?: Array<{ category?: string }>
}

type AmoVersion = {
	version?: string
	created?: string | null
	file?: { created?: string }
}

const getIcon = (addon: AmoAddon) => {
	const direct = asString(addon.icon_url)
	if (direct) return direct
	if (!addon.icons) return
	const values = Object.values(addon.icons).filter((value): value is string => typeof value === 'string')
	return values.at(-1)
}

const collectSeries = async (
	targetId: string,
	context: Parameters<BrowserStoreAdapter>[1],
): Promise<BrowserStoreSeriesPoint[] | undefined> => {
	if (!context.includeSeries) return
	try {
		const url = `${FIREFOX_ADDONS_API_URL}/addons/addon/${encodeURIComponent(targetId)}/versions/?page_size=50&lang=${encodeURIComponent(context.locale)}`
		const data = await context.getJson<{ results?: AmoVersion[] }>(url)
		const points = (data.results ?? [])
			.map((item): BrowserStoreSeriesPoint | undefined => {
				const date = normalizeDate(item.file?.created ?? item.created ?? undefined)
				const version = asString(item.version)
				if (!date) return
				return { date, version }
			})
			.filter((point): point is BrowserStoreSeriesPoint => point !== undefined)
			.sort((a, b) => a.date.localeCompare(b.date))
		return points.length ? points : undefined
	} catch {
		return undefined
	}
}

/**
 * Collect Firefox add-on metadata through the public AMO API v5.
 *
 * @param   {object} target  - Store target (slug, GUID or numeric id).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectFirefox: BrowserStoreAdapter = async (target, context) => {
	const url = `${FIREFOX_ADDONS_API_URL}/addons/addon/${encodeURIComponent(target.id)}/?lang=${encodeURIComponent(context.locale)}`
	const addon = await context.getJson<AmoAddon>(url)
	const slug = asString(addon.slug) ?? target.id
	const current = addon.current_version
	const file = current?.file
	const permissions = splitPermissions(file?.permissions, file?.host_permissions)
	const locale = addon.default_locale ?? context.locale
	const totalDownloads = asNumber(addon.total_downloads)
	const series = await collectSeries(target.id, context)
	const authors = Array.from(
		new Set(
			(addon.authors ?? []).map(author => asString(author.name)).filter((name): name is string => Boolean(name)),
		),
	)
	const compatibleBrowsers = current?.compatibility ? Object.keys(current.compatibility) : undefined
	const price = typeof addon.requires_payment === 'boolean' ? (addon.requires_payment ? undefined : 0) : undefined
	const payload: Awaited<ReturnType<BrowserStoreAdapter>> = {
		slug,
		name: localize(addon.name, locale) ?? slug,
		url: asString(addon.url) ?? `https://addons.mozilla.org/${context.locale}/firefox/addon/${slug}/`,
		sourceUrl: url,
		developer: authors.length ? authors.join(', ') : undefined,
		description: localize(addon.summary, locale) ?? localize(addon.description, locale),
		icon: getIcon(addon),
		categories: asStringArray(addon.categories),
		rating: asNumber(addon.ratings?.average),
		ratingsCount: asNumber(addon.ratings?.count),
		reviewsCount: asNumber(addon.ratings?.text_count),
		version: asString(current?.version),
		updatedAt: normalizeDate(addon.last_updated),
		price,
		users: asNumber(addon.average_daily_users),
		downloads: totalDownloads,
		downloadsKind: totalDownloads !== undefined ? 'exact' : 'unavailable',
		weeklyDownloads: asNumber(addon.weekly_downloads),
		permissions: permissions.permissions,
		hostPermissions: permissions.hostPermissions,
		compatibleBrowsers: compatibleBrowsers?.length ? compatibleBrowsers : undefined,
		featured: Array.isArray(addon.promoted) && addon.promoted.length > 0,
		series,
		seriesKind: series ? 'release-history' : undefined,
	}
	if (!payload.name) throw new Error(`Firefox add-on "${target.id}" has no name`)
	return payload
}
