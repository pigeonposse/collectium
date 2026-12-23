import { extractDlValues, getAttribute, getMeta, getMetaEntries, parseHtml, getTitle } from '../html'
import { asString, parseCount, parseHumanDate } from '../utils'

import type { BrowserStoreAdapter } from '../types'

/**
 * Best-effort Opera Add-ons parser. Opera has no public third-party API for
 * listing metrics, so this reads the server-rendered listing page.
 *
 * @param   {object} target  - Store target (Opera extension slug).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectOpera: BrowserStoreAdapter = async (target, context) => {
	const slug = target.slug ?? target.id
	const language = context.locale.split('-')[0] || 'en'
	const url = `https://addons.opera.com/${encodeURIComponent(language)}/extensions/details/${encodeURIComponent(slug)}/`
	const html = await context.getText(url)
	const root = parseHtml(html)
	const meta = getMetaEntries(root)
	const heading = root.querySelector('h1.h-package')?.text?.trim() ?? root.querySelector('h1')?.text?.trim()
	const fallbackTitle = getTitle(root)
		?.replace(/\s+extension\s*-\s*Opera add-ons\s*$/i, '')
		.trim()
	const name = heading || fallbackTitle
	if (!name) throw new Error(`Opera add-on "${target.id}" not found or page layout changed`)
	const developer =
		root.querySelector('h2.h-byline a')?.text?.trim() ??
		root.querySelector('[itemprop="brand"] [itemprop="name"]')?.text?.trim() ??
		root
			.querySelector('h2.h-byline')
			?.text?.replace(/^\s*by\s+/i, '')
			.trim()
	const canonical = root.querySelector('link[rel="canonical"]')
	const listingUrl = getAttribute(canonical, 'href') ?? url
	const icon =
		getAttribute(root.querySelector('img[itemprop="image"]'), 'src') ?? getMeta(meta, ['og:image', 'twitter:image'])
	const description = getMeta(meta, ['og:description', 'description'])
	const ratingText = root.querySelector('#rating-value')?.text?.trim()
	const ratingCountText = root.querySelector('#rating-count')?.text?.trim()
	const dl = extractDlValues(root)
	const downloadsText = dl.get('downloads')
	const version = dl.get('version')
	const updatedText = dl.get('last update') ?? dl.get('last updated')
	const category = dl.get('category')
	const usersText = dl.get('users')
	const priceText = dl.get('price')
	const downloads = parseCount(downloadsText)
	const users = parseCount(usersText)
	const rating = ratingText && Number.isFinite(Number(ratingText)) ? Number(ratingText) : undefined
	const ratingsCount = parseCount(ratingCountText)
	const price =
		priceText && /free/i.test(priceText)
			? 0
			: priceText && Number.isFinite(Number(priceText.replace(/[^0-9.]/g, '')))
				? Number(priceText.replace(/[^0-9.]/g, ''))
				: undefined
	return {
		slug,
		name,
		url: listingUrl,
		sourceUrl: url,
		developer,
		description,
		icon,
		categories: category ? [category] : undefined,
		rating,
		ratingsCount,
		version: asString(version),
		updatedAt: parseHumanDate(updatedText),
		price,
		users: users ?? undefined,
		downloads,
		downloadsKind: downloads !== undefined ? 'exact' : 'unavailable',
		compatibleBrowsers: ['opera'],
	}
}
