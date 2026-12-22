import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

/**
 * Zod schema for normalized PyPI data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const pyPiDataSchema = (zod: Zod = z) =>
	zod.object({
		packages: zod.record(
			zod.string(),
			zod.object({
				name: zod.string(),
				metadata: zod
					.object({
						name: zod.string(),
						version: zod.string().optional(),
						summary: zod.string().optional(),
						description: zod.string().optional(),
						author: zod.string().optional(),
						authorEmail: zod.string().optional(),
						maintainer: zod.string().optional(),
						homePage: zod.string().optional(),
						packageUrl: zod.string().optional(),
						projectUrl: zod.string().optional(),
						projectUrls: zod.record(zod.string(), zod.string()).optional(),
						license: zod.string().optional(),
						keywords: zod.string().optional(),
						requiresPython: zod.string().optional(),
						classifiers: zod.array(zod.string()).optional(),
						versionsCount: zod.number().optional(),
						publishedAt: zod.string().optional(),
					})
					.optional(),
				downloads: zod
					.object({
						lastDay: zod.number().optional(),
						lastWeek: zod.number().optional(),
						lastMonth: zod.number().optional(),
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
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['metadata', 'downloads']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
