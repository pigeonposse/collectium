import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

const seriesPoint = (zod: Zod) =>
	zod.object({
		day: zod.string(),
		downloads: zod.number(),
	})

const aggregateGroup = (zod: Zod) =>
	zod.object({
		packages: zod.array(zod.string()),
		downloads: zod.number(),
	})

/**
 * Zod schema for the normalized data returned by `@collectium/preset-npm`.
 *
 * @param   {Zod} zod - Zod instance to build the schema with.
 * @returns {object}  Zod object schema for npm collection data.
 */
export const npmDataSchema = (zod: Zod = z) =>
	zod.object({
		packages: zod.record(
			zod.string(),
			zod.object({
				name: zod.string(),
				metadata: zod
					.object({
						name: zod.string(),
						version: zod.string().optional(),
						description: zod.string().optional(),
						license: zod.string().optional(),
						homepage: zod.string().optional(),
						repository: zod
							.object({
								type: zod.string().optional(),
								url: zod.string().optional(),
								directory: zod.string().optional(),
							})
							.optional(),
						keywords: zod.array(zod.string()).optional(),
						maintainers: zod
							.array(
								zod.object({
									name: zod.string().optional(),
									email: zod.string().optional(),
									username: zod.string().optional(),
								}),
							)
							.optional(),
						author: zod
							.union([
								zod.string(),
								zod.object({
									name: zod.string().optional(),
									email: zod.string().optional(),
									url: zod.string().optional(),
								}),
							])
							.optional(),
						deprecated: zod.union([zod.boolean(), zod.string()]).optional(),
						publishedAt: zod.string().optional(),
						createdAt: zod.string().optional(),
						modifiedAt: zod.string().optional(),
						versionsCount: zod.number().optional(),
						distTags: zod.record(zod.string(), zod.string()).optional(),
						registryUrl: zod.string(),
					})
					.optional(),
				downloads: zod
					.object({
						period: zod.enum(['last-day', 'last-week', 'last-month']),
						periodDownloads: zod.number().optional(),
						periodStart: zod.string().optional(),
						periodEnd: zod.string().optional(),
						series: zod.array(seriesPoint(zod)).optional(),
						seriesDownloads: zod.number().optional(),
						totalDownloads: zod.number().optional(),
						totalStart: zod.string().optional(),
						totalEnd: zod.string().optional(),
					})
					.optional(),
			}),
		),
		aggregates: zod.object({
			totalPackages: zod.number(),
			totalDownloads: zod.number(),
			ranking: zod.array(
				zod.object({
					name: zod.string(),
					downloads: zod.number(),
				}),
			),
			series: zod.array(seriesPoint(zod)).optional(),
			users: zod.record(zod.string(), aggregateGroup(zod)),
			scopes: zod.record(zod.string(), aggregateGroup(zod)),
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['metadata', 'downloads', 'series', 'total', 'search', 'scope']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
