import { parse } from 'node-html-parser'

import { asNumber, asString } from './utils'

import type { HTMLElement } from 'node-html-parser'

export type MetaEntry = {
	key: string
	content?: string
}

export const parseHtml = (html: string) => parse(html)

export const getAttribute = (node: HTMLElement | null | undefined, name: string): string | undefined => {
	if (!node) return
	const attributes = node.attributes
	const match = Object.keys(attributes).find(key => key.toLowerCase() === name.toLowerCase())
	const value = match ? attributes[match] : undefined
	return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

export const getMetaEntries = (root: HTMLElement): MetaEntry[] => {
	const entries: MetaEntry[] = []
	for (const meta of root.querySelectorAll('meta')) {
		const content = getAttribute(meta, 'content')
		if (!content) continue
		for (const attr of ['property', 'name', 'itemprop']) {
			const key = getAttribute(meta, attr)
			if (key) entries.push({ key: key.toLowerCase(), content })
		}
	}
	return entries
}

export const getMeta = (entries: MetaEntry[], keys: string[]): string | undefined => {
	for (const key of keys) {
		const normalized = key.toLowerCase()
		const match = entries.find(entry => entry.key === normalized)
		if (match?.content) return match.content
	}
}

export const getTitle = (root: HTMLElement): string | undefined => {
	const title = root.querySelector('title')?.text?.trim()
	if (title) return title
}

export const getJsonLdObjects = (root: HTMLElement): Record<string, unknown>[] => {
	const objects: Record<string, unknown>[] = []
	for (const script of root.querySelectorAll('script')) {
		const type = getAttribute(script, 'type')?.toLowerCase() ?? ''
		if (!type.includes('ld+json')) continue
		const text = script.text?.trim()
		if (!text) continue
		try {
			const parsed = JSON.parse(text) as unknown
			const push = (value: unknown) => {
				if (Array.isArray(value)) {
					for (const item of value) push(item)
					return
				}
				if (value && typeof value === 'object') {
					const record = value as Record<string, unknown>
					objects.push(record)
					if (record['@graph']) push(record['@graph'])
				}
			}
			push(parsed)
		} catch {
			// Ignore malformed JSON-LD.
		}
	}
	return objects
}

export const extractJsonLdString = (value: unknown): string | undefined => {
	if (typeof value === 'string') return asString(value)
	if (Array.isArray(value)) {
		for (const item of value) {
			const found = extractJsonLdString(item)
			if (found) return found
		}
		return
	}
	if (value && typeof value === 'object') {
		const record = value as Record<string, unknown>
		return asString(record.name) ?? asString(record.url) ?? asString(record['@id'])
	}
}

export const extractJsonLdImage = (value: unknown): string | undefined => {
	if (typeof value === 'string') return asString(value)
	if (Array.isArray(value)) {
		for (const item of value) {
			const found = extractJsonLdImage(item)
			if (found) return found
		}
		return
	}
	if (value && typeof value === 'object') {
		const record = value as Record<string, unknown>
		return asString(record.url) ?? asString(record.contentUrl) ?? asString(record['@id'])
	}
}

export type StructuredData = {
	name?: string
	url?: string
	description?: string
	icon?: string
	developer?: string
	rating?: number
	ratingsCount?: number
	version?: string
	updatedAt?: string
	price?: number
	categories?: string[]
}

export const extractStructuredData = (root: HTMLElement): StructuredData => {
	const object = getJsonLdObjects(root).find(item => {
		const type = item['@type']
		const values = Array.isArray(type) ? type : [type]
		return values.some(value =>
			['SoftwareApplication', 'WebApplication', 'MobileApplication', 'Product'].includes(String(value)),
		)
	})
	if (!object) return {}
	const aggregate = object.aggregateRating
	const rating = aggregate && typeof aggregate === 'object' ? (aggregate as Record<string, unknown>) : undefined
	const offers = object.offers
	const offer = Array.isArray(offers) ? offers[0] : offers
	const offerRecord = offer && typeof offer === 'object' ? (offer as Record<string, unknown>) : undefined
	const price = asNumber(offerRecord?.price)
	return {
		name: extractJsonLdString(object.name),
		url: extractJsonLdString(object.url),
		description: extractJsonLdString(object.description),
		icon: extractJsonLdImage(object.image),
		developer: extractJsonLdString(object.author) ?? extractJsonLdString(object.publisher),
		rating: asNumber(rating?.ratingValue),
		ratingsCount: asNumber(rating?.ratingCount ?? rating?.reviewCount),
		version: extractJsonLdString(object.softwareVersion) ?? extractJsonLdString(object.version),
		updatedAt: extractJsonLdString(object.dateModified) ?? extractJsonLdString(object.datePublished),
		price: price !== undefined ? price : offerRecord?.price === 0 ? 0 : undefined,
		categories: asStringArray(object.applicationCategory ?? object.genre),
	}
}

const asStringArray = (value: unknown): string[] | undefined => {
	const values = Array.isArray(value) ? value : [value]
	const output = values.map(item => asString(item)).filter((item): item is string => Boolean(item))
	return output.length ? output : undefined
}

export const getVisibleText = (root: HTMLElement): string => root.text.replace(/\s+/g, ' ').trim()

export const extractDlValues = (root: HTMLElement): Map<string, string> => {
	const values = new Map<string, string>()
	for (const dt of root.querySelectorAll('dt')) {
		const label = dt.text.replace(/\s+/g, ' ').trim().toLowerCase()
		const dd = dt.nextElementSibling
		if (!label || !dd) continue
		const value = dd.text.replace(/\s+/g, ' ').trim()
		if (value) values.set(label, value)
	}
	return values
}
