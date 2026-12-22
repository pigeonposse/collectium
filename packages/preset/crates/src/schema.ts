import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

/**
 * Zod schema for normalized crates.io data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const cratesDataSchema = (zod: Zod = z) =>
	zod.object({
		packages: zod.record(
			zod.string(),
			zod.object({
				name: zod.string(),
				metadata: zod
					.object({
						name: zod.string(),
						description: zod.string().optional(),
						downloads: zod.number(),
						recentDownloads: zod.number().optional(),
						maxVersion: zod.string().optional(),
						maxStableVersion: zod.string().optional(),
						newestVersion: zod.string().optional(),
						createdAt: zod.string().optional(),
						updatedAt: zod.string().optional(),
						homepage: zod.string().optional(),
						repository: zod.string().optional(),
						documentation: zod.string().optional(),
						keywords: zod.array(zod.string()).optional(),
						categories: zod.array(zod.string()).optional(),
						versionsCount: zod.number().optional(),
					})
					.optional(),
			}),
		),
		aggregates: zod.object({
			totalPackages: zod.number(),
			totalDownloads: zod.number(),
			totalRecentDownloads: zod.number(),
			ranking: zod.array(
				zod.object({
					name: zod.string(),
					downloads: zod.number(),
				}),
			),
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['metadata', 'search']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
