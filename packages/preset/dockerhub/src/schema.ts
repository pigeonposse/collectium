import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

const tagSchema = (zod: Zod) =>
	zod.object({
		name: zod.string(),
		lastUpdated: zod.string().optional(),
		digest: zod.string().optional(),
		fullSize: zod.number().optional(),
		compressedSize: zod.number().optional(),
		status: zod.string().optional(),
	})

const repositorySchema = (zod: Zod) =>
	zod.object({
		namespace: zod.string(),
		name: zod.string(),
		fullName: zod.string(),
		url: zod.string(),
		description: zod.string().optional(),
		isPrivate: zod.boolean().optional(),
		status: zod.string().optional(),
		starCount: zod.number(),
		pullCount: zod.number(),
		lastUpdated: zod.string().optional(),
		dateRegistered: zod.string().optional(),
		categories: zod.array(zod.string()).optional(),
		tags: zod.array(tagSchema(zod)).optional(),
	})

const namespaceSchema = (zod: Zod) =>
	zod.object({
		repositories: zod.array(zod.string()),
		pulls: zod.number(),
		stars: zod.number(),
	})

/**
 * Zod schema for normalized Docker Hub data.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const dockerHubDataSchema = (zod: Zod = z) =>
	zod.object({
		repositories: zod.record(zod.string(), repositorySchema(zod)),
		aggregates: zod.object({
			totalRepositories: zod.number(),
			totalPulls: zod.number(),
			totalStars: zod.number(),
			namespaces: zod.record(zod.string(), namespaceSchema(zod)),
		}),
		errors: zod.array(
			zod.object({
				source: zod.enum(['repository', 'tags', 'namespace']),
				target: zod.string().optional(),
				message: zod.string(),
			}),
		),
	})
