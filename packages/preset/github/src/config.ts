import type { Zod } from '@collectium/core'

export type ConfigType = {
	web?: Record<string, Record<string, unknown>>
}

export type ConfigMode = 'strict' | 'loose'

export const configTags = (customType?: string[]) =>
	[
		// general
		'software',
		'toolkit',
		'database',
		'security',
		// libraries
		'library',
		'js-library',
		'ts-library',
		'rust-library',
		'python-library',
		'cli',
		'bin',
		// web
		'api',
		'api-rest',
		'web',
		'pwa',
		// game
		'browser-game',
		// plugin
		'plugin',
		'wp-plugin',
		'mautic-plugin',
		// theme
		'theme',
		'wp-theme',
		'mautic-theme',
		// browser
		'browser-extension',
		'chrome-extension',
		'chromium-extension',
		'firefox-extension',
		'safari-extension',
		'edge-extension',
		'brave-extension',
		'opera-extension',
		'operagx-extension',
		'yandex-extension',
		// desktop
		'desktop-app',
		'macos-app',
		'linux-app',
		'windows-app',
		// mobile
		'mobile-app',
		'ios-app',
		'android-app',
		// ai
		'ai',
		'llm',
		'bot',
		'chat-bot',
		// dev-tools
		'dev-tool',
		'ci-cd',
		'container',
		'docker',
		'kubernetes',
		// testing
		'testing',
		// design
		'ui-kit',
		'ux-design',
		'web-design',
		'graphic-design',
		...(customType ? customType : []),
	] as const

const strictStatusSchema = (z: Zod) =>
	z
		.enum(['idea', 'development', 'coming-soon', 'alpha', 'beta', 'active', 'archived', 'abandoned'])
		.default('active')
		.describe('Current project status')

const looseStatusSchema = (z: Zod) =>
	z.string().default('active').describe('Current project status (any string is accepted in loose mode)')

const strictProjectSchema = (z: Zod, customType?: string[]) =>
	z
		.object({
			name: z.string().optional().describe('Project name'),
			type: z
				.array(z.enum(configTags(customType)))
				.default(['library'])
				.describe('Type of project'),
			status: strictStatusSchema(z),
			version: z.string().optional().describe('Project version'),
			desc: z.string().optional().describe('Project description'),
			homepage: z.string().url().optional().describe('Homepage URL'),
			docs: z.string().url().optional().describe('Documentation URL'),
			changelog: z.string().url().optional().describe('Changelog URL'),
			container: z
				.string()
				.url()
				.optional()
				.describe('General Container URL (dockerhub, github packages...) (if it exists)'),
			library: z.string().url().optional().describe('General Library URL of the project (if it exists)'),
			services: z
				.object({
					npm: z.string().url().optional().describe('NPM URL of the project (if it exists)'),
					jsr: z.string().url().optional().describe('JSR URL of the project (if it exists)'),
					dockerhub: z.string().url().optional().describe('DockerHub URL of the project (if it exists)'),
				})
				.optional()
				.describe('Optional URL of specific services'),
			license: z
				.object({
					name: z.string().optional().describe('License name'),
					url: z.string().url().optional().describe('License URL'),
				})
				.optional(),
			logo: z.string().url().optional().describe('Logo URL'),
			logoMode: z
				.enum(['dark', 'light', 'multiple'])
				.default('multiple')
				.describe('Logo mode: dark, light, multiple'),
			banner: z.string().url().optional().describe('Banner URL'),
		})
		.strict()
		.describe('Object with data for a specific project')

const looseProjectSchema = (z: Zod, customType?: string[]) =>
	z
		.object({
			name: z.string().optional().describe('Project name'),
			type: z
				.union([
					z.enum(configTags(customType)),
					z.array(z.enum(configTags(customType))),
					z.string(),
					z.array(z.string()),
				])
				.default(['library'])
				.describe('Type of project (string or string array)'),
			status: looseStatusSchema(z),
			version: z.string().optional().describe('Project version'),
			desc: z.string().optional().describe('Project description'),
			homepage: z.string().optional().describe('Homepage URL or path'),
			docs: z.string().optional().describe('Documentation URL or path'),
			changelog: z.string().optional().describe('Changelog URL or path'),
			container: z.string().optional().describe('General container URL'),
			library: z.string().optional().describe('General library URL'),
			services: z
				.object({
					npm: z.string().optional(),
					jsr: z.string().optional(),
					dockerhub: z.string().optional(),
				})
				.passthrough()
				.optional()
				.describe('Optional URL of specific services'),
			license: z
				.union([
					z.string(),
					z
						.object({
							name: z.string().optional(),
							url: z.string().optional(),
						})
						.passthrough(),
				])
				.optional()
				.describe('License name or license object'),
			logo: z.string().optional().describe('Logo URL or relative path'),
			logoMode: z
				.enum(['dark', 'light', 'multiple'])
				.default('multiple')
				.describe('Logo mode: dark, light, multiple'),
			banner: z.string().optional().describe('Banner URL or relative path'),
		})
		.passthrough()
		.describe('Object with data for a specific project')

export const configSchema = (z: Zod, customType?: string[], mode: ConfigMode = 'strict') => {
	const projectSchema = mode === 'loose' ? looseProjectSchema(z, customType) : strictProjectSchema(z, customType)
	const webSchema =
		mode === 'loose'
			? z.union([z.record(z.string(), projectSchema), z.array(projectSchema)])
			: z.record(z.string(), projectSchema)

	const root = z
		.object({
			web: webSchema.optional().describe('Object or array of projects designed to be displayed on the web'),
		})
		.describe('Project web configuration')

	return mode === 'loose' ? root.passthrough() : root
}
