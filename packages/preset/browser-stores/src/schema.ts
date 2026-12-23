import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

const storeSchema = (zod: Zod) => zod.enum(['firefox', 'chrome', 'edge', 'safari', 'opera'])

/**
 * Zod schema for a normalized browser extension record.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const browserStoreExtensionSchema = (zod: Zod = z) =>
	zod.object({
		store: storeSchema(zod),
		id: zod.string(),
		slug: zod.string(),
		name: zod.string(),
		url: zod.string(),
		developer: zod.string().optional(),
		description: zod.string().optional(),
		icon: zod.string().optional(),
		categories: zod.array(zod.string()).optional(),
		rating: zod.number().optional(),
		ratingsCount: zod.number().optional(),
		reviewsCount: zod.number().optional(),
		version: zod.string().optional(),
		updatedAt: zod.string().optional(),
		price: zod.number().optional(),
		users: zod.union([zod.number(), zod.string()]).optional(),
		downloads: zod.number().optional(),
		downloadsKind: zod.enum(['exact', 'range', 'estimate', 'unavailable']).optional(),
		weeklyDownloads: zod.number().optional(),
		manifestVersion: zod.number().optional(),
		permissions: zod.array(zod.string()).optional(),
		hostPermissions: zod.array(zod.string()).optional(),
		compatibleBrowsers: zod.array(zod.string()).optional(),
		featured: zod.boolean().optional(),
		sourceUrl: zod.string(),
		fetchedAt: zod.string(),
		series: zod
			.array(
				zod.object({
					date: zod.string(),
					users: zod.number().optional(),
					downloads: zod.number().optional(),
					version: zod.string().optional(),
				}),
			)
			.optional(),
		seriesKind: zod.enum(['release-history', 'usage']).optional(),
	})

/**
 * Zod schema for normalized browser stores data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const browserStoresDataSchema = (zod: Zod = z) =>
	zod.object({
		extensions: zod.array(browserStoreExtensionSchema(zod)),
		errors: zod.array(
			zod.object({
				store: storeSchema(zod),
				id: zod.string(),
				sourceUrl: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
