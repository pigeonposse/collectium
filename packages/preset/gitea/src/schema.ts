import { z } from '@collectium/core'

import type { Zod } from '@collectium/core'

/**
 * Zod schema for normalized Gitea preset results.
 *
 * @param   {Zod}    zod - Zod instance.
 * @returns {object}     Zod schema.
 */
export const giteaDataSchema = (zod: Zod = z) =>
	zod.object({
		url: zod.string(),
		repos: zod.array(
			zod.object({
				id: zod.string(),
				fullName: zod.string(),
				owner: zod.string(),
				url: zod.string(),
				desc: zod.string().optional(),
				homepage: zod.string().optional(),
				isPrivate: zod.boolean(),
				isArchived: zod.boolean(),
				isFork: zod.boolean(),
				isEmpty: zod.boolean(),
				isMirror: zod.boolean(),
				stars: zod.number(),
				watchers: zod.number(),
				forks: zod.number(),
				issues: zod.number(),
				openPullRequests: zod.number(),
				releasesCount: zod.number(),
				size: zod.number().optional(),
				language: zod.string().optional(),
				tags: zod.array(zod.string()).optional(),
				createdAt: zod.string().optional(),
				updatedAt: zod.string().optional(),
				pushedAt: zod.string().optional(),
				defaultBranch: zod.string().optional(),
				content: zod
					.record(
						zod.string(),
						zod.object({
							url: zod.string(),
							content: zod.unknown().optional(),
						}),
					)
					.optional(),
				releases: zod
					.array(
						zod.object({
							url: zod.string(),
							tag: zod.string(),
							name: zod.string(),
							body: zod.string().optional(),
							isDraft: zod.boolean(),
							isPrerelease: zod.boolean(),
							createdAt: zod.string().optional(),
							publishedAt: zod.string().optional(),
							assets: zod
								.array(
									zod.object({
										name: zod.string(),
										id: zod.number(),
										size: zod.number(),
										downloadURL: zod.string().optional(),
										downloads: zod.number(),
										createdAt: zod.string().optional(),
									}),
								)
								.optional(),
						}),
					)
					.optional(),
			}),
		),
		user: zod
			.object({
				id: zod.string(),
				avatar: zod.string().optional(),
				email: zod.string().optional(),
				name: zod.string().optional(),
				description: zod.string().optional(),
				website: zod.string().optional(),
				location: zod.string().optional(),
				followers: zod.number().optional(),
				following: zod.number().optional(),
				isAdmin: zod.boolean().optional(),
				createdAt: zod.string().optional(),
			})
			.optional(),
	})
