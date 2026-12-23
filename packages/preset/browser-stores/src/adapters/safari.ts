import { asNumber, asString, asStringArray, normalizeDate } from '../utils'

import type { BrowserStoreAdapter } from '../types'

export const ITUNES_LOOKUP_URL = 'https://itunes.apple.com/lookup'

type ItunesItem = {
	trackId?: number | string
	trackName?: string
	kind?: string
	wrapperType?: string
	sellerName?: string
	description?: string
	artworkUrl100?: string
	artworkUrl512?: string
	primaryGenreName?: string
	genres?: string[]
	averageUserRating?: number
	userRatingCount?: number
	version?: string
	currentVersionReleaseDate?: string
	price?: number
	trackViewUrl?: string
	bundleId?: string
}

/**
 * Collect Safari/App Store listing data through the public iTunes lookup API.
 *
 * @param   {object} target  - Store target (numeric App Store id).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectSafari: BrowserStoreAdapter = async (target, context) => {
	const url = `${ITUNES_LOOKUP_URL}?id=${encodeURIComponent(target.id)}&entity=macSoftware&country=${encodeURIComponent(context.country)}`
	const data = await context.getJson<{ results?: ItunesItem[] }>(url)
	const results = data.results ?? []
	const item =
		results.find(result => asString(result.trackId) === target.id) ??
		results.find(result => result.kind === 'mac-software' || result.wrapperType === 'software') ??
		results[0]
	if (!item) throw new Error(`Safari/App Store app "${target.id}" not found`)
	const isApp = item.kind === 'mac-software' || item.wrapperType === 'software'
	if (!isApp) throw new Error(`Safari/App Store id "${target.id}" is not a macOS software listing`)
	const id = asString(item.trackId) ?? target.id
	const name = asString(item.trackName)
	if (!name) throw new Error(`Safari/App Store app "${target.id}" has no name`)
	const categories =
		asStringArray(item.genres) ?? (asString(item.primaryGenreName) ? [String(item.primaryGenreName)] : undefined)
	const ratingsCount = asNumber(item.userRatingCount)
	return {
		slug: asString(item.bundleId) ?? id,
		name,
		url: asString(item.trackViewUrl) ?? `https://apps.apple.com/${context.country}/app/id${id}`,
		sourceUrl: url,
		developer: asString(item.sellerName),
		description: asString(item.description),
		icon: asString(item.artworkUrl512) ?? asString(item.artworkUrl100),
		categories,
		rating: ratingsCount && ratingsCount > 0 ? asNumber(item.averageUserRating) : undefined,
		ratingsCount,
		version: asString(item.version),
		updatedAt: normalizeDate(item.currentVersionReleaseDate),
		price: asNumber(item.price),
		downloadsKind: 'unavailable',
		compatibleBrowsers: ['safari'],
	}
}
