import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

const marketplaceSchema = (zod: Zod) => zod.enum(['vscode', 'openvsx', 'jetbrains'])

const stringRecordSchema = (zod: Zod) => zod.record(zod.string(), zod.string())

/**
 * Zod schema for a normalized IDE marketplace extension record.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const ideMarketplaceExtensionSchema = (zod: Zod = z) =>
	zod.object({
		store: marketplaceSchema(zod),
		id: zod.string(),
		slug: zod.string(),
		name: zod.string(),
		url: zod.string(),
		publisher: zod.string().optional(),
		publisherVerified: zod.boolean().optional(),
		description: zod.string().optional(),
		icon: zod.string().optional(),
		categories: zod.array(zod.string()).optional(),
		tags: zod.array(zod.string()).optional(),
		rating: zod.number().optional(),
		ratingsCount: zod.number().optional(),
		reviewsCount: zod.number().optional(),
		version: zod.string().optional(),
		updatedAt: zod.string().optional(),
		releasedAt: zod.string().optional(),
		price: zod.number().optional(),
		pricingModel: zod.string().optional(),
		license: zod.string().optional(),
		repository: zod.string().optional(),
		homepage: zod.string().optional(),
		installs: zod.number().optional(),
		downloads: zod.number().optional(),
		downloadsKind: zod.enum(['exact', 'range', 'estimate', 'unavailable']).optional(),
		trendingDaily: zod.number().optional(),
		trendingWeekly: zod.number().optional(),
		trendingMonthly: zod.number().optional(),
		dependencies: zod.array(zod.string()).optional(),
		extensionPack: zod.array(zod.string()).optional(),
		engines: stringRecordSchema(zod).optional(),
		compatibleWith: stringRecordSchema(zod).optional(),
		targetPlatforms: zod.array(zod.string()).optional(),
		extensionKind: zod.array(zod.string()).optional(),
		preRelease: zod.boolean().optional(),
		family: zod.string().optional(),
		sourceUrl: zod.string(),
		fetchedAt: zod.string(),
		series: zod
			.array(
				zod.object({
					date: zod.string(),
					version: zod.string().optional(),
					downloads: zod.number().optional(),
					installs: zod.number().optional(),
					channel: zod.string().optional(),
				}),
			)
			.optional(),
		seriesKind: zod.enum(['release-history', 'usage']).optional(),
	})

/**
 * Zod schema for normalized IDE marketplaces data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const ideMarketplacesDataSchema = (zod: Zod = z) =>
	zod.object({
		extensions: zod.array(ideMarketplaceExtensionSchema(zod)),
		errors: zod.array(
			zod.object({
				store: marketplaceSchema(zod),
				id: zod.string(),
				sourceUrl: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
