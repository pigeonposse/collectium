import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

/**
 * Zod schema for normalized Packagist data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const packagistDataSchema = (zod: Zod = z) =>
	zod.object({
		packages: zod.record(
			zod.string(),
			zod.object({
				name: zod.string(),
				metadata: zod
					.object({
						name: zod.string(),
						description: zod.string().optional(),
						type: zod.string().optional(),
						license: zod.array(zod.string()).optional(),
						homepage: zod.string().optional(),
						repository: zod.string().optional(),
						keywords: zod.array(zod.string()).optional(),
						authors: zod
							.array(
								zod.object({
									name: zod.string().optional(),
									email: zod.string().optional(),
									homepage: zod.string().optional(),
									role: zod.string().optional(),
								}),
							)
							.optional(),
						versionsCount: zod.number().optional(),
						latestVersion: zod.string().optional(),
						publishedAt: zod.string().optional(),
						abandoned: zod.union([zod.boolean(), zod.string()]).optional(),
					})
					.optional(),
				downloads: zod
					.object({
						total: zod.number().optional(),
						monthly: zod.number().optional(),
						daily: zod.number().optional(),
					})
					.optional(),
			}),
		),
		aggregates: zod.object({
			totalPackages: zod.number(),
			totalDownloads: zod.number(),
			totalMonthlyDownloads: zod.number(),
			totalDailyDownloads: zod.number(),
			ranking: zod.array(
				zod.object({
					name: zod.string(),
					downloads: zod.number(),
				}),
			),
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['metadata', 'downloads', 'search']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
