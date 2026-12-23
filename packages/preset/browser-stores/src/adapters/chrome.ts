import { getMetaEntries, getMeta, getVisibleText, parseHtml, extractStructuredData } from '../html'
import { asNumber, asString, asStringArray, parseCount, splitPermissions } from '../utils'

import type { HTMLElement } from 'node-html-parser'
import type { BrowserStoreAdapter, BrowserStoreAdapterPayload } from '../types'

type ChromeManifest = {
	name?: string
	version?: string
	author?: string
	manifest_version?: number
	permissions?: string[]
	host_permissions?: string[]
	optional_permissions?: string[]
}

const extractCallbackData = (scriptText: string): unknown[] => {
	const outputs: unknown[] = []
	let searchFrom = 0
	while (true) {
		const start = scriptText.indexOf('AF_initDataCallback(', searchFrom)
		if (start === -1) break
		searchFrom = start + 20
		const dataIndex = scriptText.indexOf('data:', searchFrom)
		if (dataIndex === -1) continue
		const arrayStart = scriptText.indexOf('[', dataIndex)
		if (arrayStart === -1) continue
		let depth = 0
		let inString = false
		let escaped = false
		let arrayEnd = -1
		for (let index = arrayStart; index < scriptText.length; index++) {
			const char = scriptText[index]
			if (inString) {
				if (escaped) escaped = false
				else if (char === '\\') escaped = true
				else if (char === '"') inString = false
				continue
			}
			if (char === '"') {
				inString = true
				continue
			}
			if (char === '[') depth++
			if (char === ']') {
				depth--
				if (depth === 0) {
					arrayEnd = index
					break
				}
			}
		}
		if (arrayEnd === -1) continue
		const raw = scriptText.slice(arrayStart, arrayEnd + 1)
		try {
			const parsed = JSON.parse(raw) as unknown
			if (Array.isArray(parsed)) outputs.push(...parsed)
		} catch {
			// Ignore malformed callback chunks.
		}
	}
	return outputs
}

const findRecordByFirstString = (value: unknown, id: string): unknown[] | undefined => {
	if (!Array.isArray(value)) return
	if (value[0] === id) return value
	for (const item of value) {
		if (Array.isArray(item)) {
			const found = findRecordByFirstString(item, id)
			if (found) return found
		}
	}
}

const parseManifest = (value: unknown): ChromeManifest | undefined => {
	if (typeof value !== 'string') return
	const trimmed = value.trim()
	if (!trimmed.startsWith('{') || !trimmed.includes('manifest_version')) return
	try {
		const parsed = JSON.parse(trimmed) as unknown
		if (parsed && typeof parsed === 'object') return parsed as ChromeManifest
	} catch {
		return
	}
}

const getRecordManifest = (record: unknown[]) => {
	for (const value of record) {
		const manifest = parseManifest(value)
		if (manifest) return manifest
	}
}

const getCategoriesFromRecord = (record: unknown[]) => {
	const categories: string[] = []
	for (const value of record) {
		if (!Array.isArray(value)) continue
		for (const item of value) {
			if (typeof item !== 'string' || !item.trim()) continue
			if (item.includes('/')) categories.push(item.split('/').at(-1) ?? item)
			else if (item.length < 80 && !item.startsWith('http')) categories.push(item)
		}
		break
	}
	return categories.length ? Array.from(new Set(categories)) : undefined
}

const parseRecord = (record: unknown[]): Partial<BrowserStoreAdapterPayload> => {
	const manifest = getRecordManifest(record)
	const permissions = splitPermissions(manifest?.permissions, manifest?.host_permissions)
	const users = asNumber(record[14]) ?? asString(record[14])
	const validatedUsers =
		typeof users === 'number'
			? users
			: users && /\d/.test(users) && /users|installs/i.test(users)
				? users
				: users && parseCount(users) !== undefined
					? users
					: undefined
	const rating = asNumber(record[3])
	const ratingsCount = asNumber(record[4])
	const categories = getCategoriesFromRecord(record)
	const manifestName = asString(manifest?.name)
	return {
		name: asString(record[2]) ?? (manifestName && !manifestName.startsWith('__MSG_') ? manifestName : undefined),
		description: asString(record[6]),
		icon: asString(record[1]) ?? asString(record[16]),
		rating,
		ratingsCount,
		categories,
		users: validatedUsers,
		version: asString(manifest?.version),
		manifestVersion: asNumber(manifest?.manifest_version),
		developer: asString(manifest?.author),
		permissions: permissions.permissions,
		hostPermissions: permissions.hostPermissions,
	}
}

const parseVisibleText = (root: HTMLElement): Partial<BrowserStoreAdapterPayload> => {
	const text = getVisibleText(root)
	const usersMatch = /([\d.,]+\s*[KMB]?\+?)\s+(?:users|installs)\b/i.exec(text)
	const ratingMatch = /([0-5](?:\.\d+)?)\s*(?:out of 5|stars?)/i.exec(text)
	const rawUsers = usersMatch?.[1]?.replace(/\s+/g, '')
	const users = rawUsers ? (rawUsers.endsWith('+') ? rawUsers : (parseCount(rawUsers) ?? rawUsers)) : undefined
	return {
		users,
		rating: ratingMatch ? Number(ratingMatch[1]) : undefined,
	}
}

/**
 * Best-effort Chrome Web Store parser. Chrome has no public third-party API for
 * listing metrics, so this reads the embedded page data, JSON-LD and meta tags.
 *
 * @param   {object} target  - Store target (Chrome extension id).
 * @param   {object} context - Shared request/caching context.
 * @returns {Promise<object>} Normalized extension payload.
 */
export const collectChrome: BrowserStoreAdapter = async (target, context) => {
	const slug = target.slug ?? target.id
	const path = target.slug
		? `/detail/${encodeURIComponent(target.slug)}/${encodeURIComponent(target.id)}`
		: `/detail/${encodeURIComponent(target.id)}`
	const url = `https://chromewebstore.google.com${path}`
	const html = await context.getText(url)
	const root = parseHtml(html)
	const meta = getMetaEntries(root)
	const structured = extractStructuredData(root)
	const callbackRecords = root.querySelectorAll('script').flatMap(script => extractCallbackData(script.text ?? ''))
	const record = findRecordByFirstString(callbackRecords, target.id)
	const recordData = record ? parseRecord(record) : {}
	const visible = parseVisibleText(root)
	const title = root
		.querySelector('title')
		?.text?.trim()
		.replace(/\s*-\s*Chrome Web Store\s*$/i, '')
	const metaName = getMeta(meta, ['og:title'])
	const metaDescription = getMeta(meta, ['og:description', 'description'])
	const name =
		asString(structured.name) ??
		recordData.name ??
		(metaName && metaName !== 'Chrome Web Store' ? metaName : undefined) ??
		(title && title !== 'Chrome Web Store' ? title : undefined)
	if (!name) throw new Error(`Chrome Web Store extension "${target.id}" not found or page layout changed`)
	const icon = asString(structured.icon) ?? recordData.icon ?? getMeta(meta, ['og:image'])
	const description =
		asString(structured.description) ??
		recordData.description ??
		(metaDescription && !/^Add new features to your browser/i.test(metaDescription) ? metaDescription : undefined)
	const users = recordData.users ?? visible.users
	return {
		slug,
		name,
		url: asString(structured.url) ?? url,
		sourceUrl: url,
		developer: asString(structured.developer) ?? recordData.developer,
		description,
		icon,
		categories: asStringArray(structured.categories) ?? recordData.categories,
		rating: asNumber(structured.rating) ?? recordData.rating ?? visible.rating,
		ratingsCount: asNumber(structured.ratingsCount) ?? recordData.ratingsCount,
		version: asString(structured.version) ?? recordData.version,
		updatedAt: asString(structured.updatedAt),
		price: asNumber(structured.price),
		users,
		downloadsKind: 'unavailable',
		manifestVersion: asNumber(recordData.manifestVersion),
		permissions: recordData.permissions,
		hostPermissions: recordData.hostPermissions,
		compatibleBrowsers: ['chrome'],
	}
}
