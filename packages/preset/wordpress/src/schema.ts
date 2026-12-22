import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

const itemSchema = (zod: Zod) =>
	zod.object({
		type: zod.enum(['plugin', 'theme']),
		slug: zod.string(),
		name: zod.string().optional(),
		version: zod.string().optional(),
		description: zod.string().optional(),
		author: zod.string().optional(),
		authorProfile: zod.string().optional(),
		homepage: zod.string().optional(),
		rating: zod.number().optional(),
		numRatings: zod.number().optional(),
		activeInstalls: zod.number().optional(),
		downloads: zod.number().optional(),
		lastUpdated: zod.string().optional(),
		added: zod.string().optional(),
		requires: zod.string().optional(),
		requiresPhp: zod.string().optional(),
		tested: zod.string().optional(),
		tags: zod.array(zod.string()).optional(),
		contributors: zod.array(zod.string()).optional(),
		versionsCount: zod.number().optional(),
		requiresPlugins: zod.array(zod.string()).optional(),
		previewUrl: zod.string().optional(),
		screenshotUrl: zod.string().optional(),
		icons: zod.record(zod.string(), zod.string()).optional(),
		banners: zod.record(zod.string(), zod.string()).optional(),
		sections: zod.record(zod.string(), zod.string()).optional(),
		url: zod.string(),
		apiUrl: zod.string(),
	})

/**
 * Zod schema for normalized WordPress.org plugin/theme data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const wordPressDataSchema = (zod: Zod = z) =>
	zod.object({
		plugins: zod.record(zod.string(), itemSchema(zod)),
		themes: zod.record(zod.string(), itemSchema(zod)),
		aggregates: zod.object({
			totalPlugins: zod.number(),
			totalThemes: zod.number(),
			totalDownloads: zod.number(),
			totalActiveInstalls: zod.number(),
			ranking: zod.array(
				zod.object({
					type: zod.enum(['plugin', 'theme']),
					slug: zod.string(),
					downloads: zod.number(),
					activeInstalls: zod.number(),
				}),
			),
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['plugin', 'theme', 'author']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
