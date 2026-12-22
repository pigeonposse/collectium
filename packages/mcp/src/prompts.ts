import { z } from 'zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

/**
 * Register reusable MCP prompts for common Collectium workflows.
 *
 * @param {McpServer} server    - MCP server.
 * @param {object}    context   - Prompt context.
 * @param {string[]}  context.presetIds - Configured preset IDs.
 */
export const registerPrompts = (server: McpServer, context: { presetIds: string[] }) => {
	const presetList = context.presetIds.length ? context.presetIds.join(', ') : '(none configured)'

	server.registerPrompt(
		'analyze_downloads',
		{
			title: 'Analyze package downloads',
			description:
				'Analyze adoption and download trends for npm, PyPI, Packagist, crates.io or Docker Hub projects.',
			argsSchema: {
				packages: z
					.string()
					.optional()
					.describe('Comma-separated package names or registries to analyze (optional)'),
				preset: z.string().optional().describe(`Configured preset ID to use (available: ${presetList})`),
			},
		},
		({ packages, preset }) => ({
			description: 'Download analysis prompt',
			messages: [
				{
					role: 'user',
					content: {
						type: 'text',
						text: [
							'Analyze the download/adoption metrics for the requested packages.',
							packages
								? `Requested packages: ${packages}.`
								: 'Ask the user for the package names if missing.',
							preset
								? `Use the configured preset "${preset}" via collect_preset.`
								: `You can use collect_preset with configured presets (${presetList}) or get_package_metadata for npm, pypi, packagist, crates, dockerhub or wordpress.`,
							'Include totals, recent period downloads, ranking and notable outliers. Use get_preset_schema first if you need field names. Do not expose tokens or credentials.',
						].join('\n'),
					},
				},
			],
		}),
	)

	server.registerPrompt(
		'compare_repositories',
		{
			title: 'Compare repositories',
			description: 'Compare repositories from GitHub or Gitea by stars, forks, activity, language and metadata.',
			argsSchema: {
				platform: z.enum(['github', 'gitea']).optional().describe('Repository provider (default: github)'),
				user: z.string().optional().describe('Organization or user login'),
				repos: z.string().optional().describe('Comma-separated repository names/patterns (optional)'),
			},
		},
		({ platform, user, repos }) => ({
			description: 'Repository comparison prompt',
			messages: [
				{
					role: 'user',
					content: {
						type: 'text',
						text: [
							'Compare the relevant repositories and summarize their differences.',
							`Preferred provider: ${platform ?? 'github'}.`,
							user ? `Owner/user: ${user}.` : 'Ask for the user or organization if missing.',
							repos ? `Repositories/pattern: ${repos}.` : 'Use all repositories or ask for a filter.',
							`Use get_repository_info with provider "${platform ?? 'github'}" (or collect_preset for configured presets: ${presetList}). Compare stars, forks, open issues, language, default branch, recent activity and release metadata. Mention limitations if data is missing.`,
						].join('\n'),
					},
				},
			],
		}),
	)

	server.registerPrompt(
		'generate_config',
		{
			title: 'Generate Collectium config',
			description: 'Generate a typed collectium.config.ts using Collectium presets and schemas.',
			argsSchema: {
				project: z.string().optional().describe('Repository/project name or URL'),
				goal: z.string().optional().describe('What the configuration should collect'),
				provider: z
					.string()
					.optional()
					.describe(
						'Preferred provider: github, gitea, npm, dockerhub, packagist, pypi, crates or wordpress',
					),
			},
		},
		({ project, goal, provider }) => ({
			description: 'Collectium config generation prompt',
			messages: [
				{
					role: 'user',
					content: {
						type: 'text',
						text: [
							'Generate a complete, typed `collectium.config.ts` for Collectium 1.x.',
							project ? `Project: ${project}.` : 'Ask for the project/repository if missing.',
							goal ? `Goal: ${goal}.` : 'Assume the goal is collecting repository and package metadata.',
							provider
								? `Preferred provider: ${provider}.`
								: 'Pick the best provider(s) from github, gitea, npm, dockerhub, packagist, pypi, crates or wordpress.',
							'Use `defineConfig({ preset: { ... }, config: { ... } })` from @collectium/core and the corresponding `set*Preset` helpers. Keep tokens in environment variables, set safe timeouts/retries and content toggles, and use list_presets/get_preset_schema when available to check configured IDs and schemas.',
							`Currently configured presets: ${presetList}.`,
						].join('\n'),
					},
				},
			],
		}),
	)
}
