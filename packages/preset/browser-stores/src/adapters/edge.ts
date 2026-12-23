import { extractStructuredData, getMeta, getMetaEntries, parseHtml, getTitle, getVisibleText } from '../html'
import { asNumber, asString, asStringArray, parseCount, parseHumanDate } from '../utils'

import type { BrowserStoreAdapter, BrowserStoreAdapterPayload } from '../types'

/**
 * Best-effort Microsoft Edge Add-ons parser. Edge has no public third-party API
 * for listing metrics, so this reads schema.org metadata, JSON-LD and meta tags.
 *
 * @param   {object} target  - Store target (Edge extension id).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectEdge: BrowserStoreAdapter = async (target, context) => {
	const slug = target.slug ?? target.id
	const url = `https://microsoftedge.microsoft.com/addons/detail/${encodeURIComponent(target.id)}`
	const html = await context.getText(url)
	const root = parseHtml(html)
	const meta = getMetaEntries(root)
	const structured = extractStructuredData(root)
	const title = getTitle(root)
		?.replace(/\s*-\s*Microsoft Edge Add-ons\s*$/i, '')
		.trim()
	const name = asString(structured.name) ?? getMeta(meta, ['og:title']) ?? (title || undefined)
	if (!name) throw new Error(`Microsoft Edge extension "${target.id}" not found or page layout changed`)
	const schemaUsers = getMeta(meta, ['userInteractionCount'])
	const schemaRating = getMeta(meta, ['ratingValue'])
	const schemaRatingCount = getMeta(meta, ['ratingCount'])
	const visibleText = getVisibleText(root)
	const usersMatch = /([\d.,]+\s*[KMB]?\+?)\s+(?:users|installs)\b/i.exec(visibleText)
	const rawUsers = visibleText ? usersMatch?.[1]?.replace(/\s+/g, '') : undefined
	const users =
		asNumber(schemaUsers) ??
		(rawUsers ? (rawUsers.endsWith('+') ? rawUsers : (parseCount(rawUsers) ?? rawUsers)) : undefined)
	const description = getMeta(meta, ['og:description', 'description'])
	const genericDescription = /^Make Microsoft Edge your own/i.test(description ?? '')
	const versionMatch = /Version\s+([\d.]+)/i.exec(visibleText)
	const developerMatch = /Offered by\s+(.{2,80})/i.exec(visibleText)
	const payload: Partial<BrowserStoreAdapterPayload> = {
		slug,
		name,
		url: asString(structured.url) ?? url,
		sourceUrl: url,
		developer: asString(structured.developer) ?? developerMatch?.[1]?.trim(),
		description: asString(structured.description) ?? (description && !genericDescription ? description : undefined),
		icon: asString(structured.icon) ?? getMeta(meta, ['og:image']),
		categories: asStringArray(structured.categories),
		rating: asNumber(schemaRating) ?? asNumber(structured.rating),
		ratingsCount: asNumber(schemaRatingCount) ?? asNumber(structured.ratingsCount),
		version: asString(structured.version) ?? versionMatch?.[1],
		updatedAt: parseHumanDate(asString(structured.updatedAt)),
		price: asNumber(structured.price),
		users,
		downloadsKind: 'unavailable',
		compatibleBrowsers: ['edge'],
	}
	return payload as Awaited<ReturnType<BrowserStoreAdapter>>
}
