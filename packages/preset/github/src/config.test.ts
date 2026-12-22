import { describe, expect, it } from 'vitest'

import { z } from '@collectium/core'

import { configSchema, configTags } from './config'

type ParsedWeb = {
	web?: Record<
		string,
		{
			name?: string
			type?: string | string[]
			status?: string
			desc?: string
			homepage?: string
			logo?: string
			logoMode?: string
			license?: string | { name?: string; url?: string }
		}
	>
}

describe('GitHub preset config schema', () => {
	it('applies defaults and validates a strict web project', () => {
		const schema = configSchema(z)
		const parsed = schema.parse({
			web: {
				demo: {
					name: 'Demo',
					desc: 'A demo project',
					homepage: 'https://demo.test',
					logoMode: 'dark',
				},
			},
		}) as ParsedWeb
		expect(parsed.web?.demo).toMatchObject({
			name: 'Demo',
			desc: 'A demo project',
			homepage: 'https://demo.test',
			logoMode: 'dark',
			status: 'active',
			type: ['library'],
		})
	})

	it('rejects unknown project keys because the strict schema is strict', () => {
		const schema = configSchema(z)
		expect(() => schema.parse({ web: { demo: { name: 'Demo', unknown: true } } })).toThrow()
	})

	it('supports custom project types', () => {
		expect(configTags(['custom-type'])).toContain('custom-type')
		expect(configTags()).toContain('library')
		const schema = configSchema(z, ['custom-type'])
		const parsed = schema.parse({
			web: { demo: { name: 'Demo', type: ['custom-type'] } },
		}) as ParsedWeb
		expect(parsed.web?.demo?.type).toEqual(['custom-type'])
	})

	it('rejects invalid types and URLs in strict mode', () => {
		const schema = configSchema(z)
		expect(() => schema.parse({ web: { demo: { name: 'Demo', type: ['not-a-type'] } } })).toThrow()
		expect(() => schema.parse({ web: { demo: { name: 'Demo', homepage: 'not-a-url' } } })).toThrow()
		expect(() => schema.parse({ web: { demo: { name: 'Demo', status: 'wip' } } })).toThrow()
	})

	it('supports loose mode: web arrays, string types, extra fields, licenses and paths', () => {
		const schema = configSchema(z, ['custom-type'], 'loose')
		const parsed = schema.parse({
			version: 1,
			web: [
				{
					name: 'Demo',
					type: 'custom-type',
					license: 'MIT',
					homepage: 'demo.test',
					logo: './logo.png',
					banner: 'banner.webp',
					customField: true,
					repository: 'https://github.com/acme/demo',
					services: { npm: 'demo', extra: 'allowed' },
				},
			],
		}) as {
			version?: number
			web?: Array<Record<string, unknown>>
		}
		expect(parsed.version).toBe(1)
		expect(parsed.web?.[0]).toMatchObject({
			name: 'Demo',
			type: 'custom-type',
			license: 'MIT',
			homepage: 'demo.test',
			logo: './logo.png',
			banner: 'banner.webp',
			customField: true,
			services: { npm: 'demo', extra: 'allowed' },
		})

		const objectForm = schema.parse({
			web: {
				demo: {
					type: ['anything', 'goes'],
					license: { name: 'MIT', url: 'https://license.test' },
				},
			},
		}) as { web?: Record<string, Record<string, unknown>> }
		expect(objectForm.web?.demo).toMatchObject({
			type: ['anything', 'goes'],
			license: { name: 'MIT', url: 'https://license.test' },
		})
	})

	it('accepts arbitrary status strings in loose mode and keeps the active default', () => {
		const schema = configSchema(z, [], 'loose')
		const custom = schema.parse({
			web: { custom: { name: 'Custom', status: 'wip' }, maintained: { name: 'M', status: 'maintained' } },
		}) as { web?: Record<string, Record<string, unknown>> }
		expect(custom.web?.custom?.status).toBe('wip')
		expect(custom.web?.maintained?.status).toBe('maintained')
		const defaulted = schema.parse({ web: { demo: { name: 'Demo' } } }) as {
			web?: Record<string, Record<string, unknown>>
		}
		expect(defaulted.web?.demo?.status).toBe('active')
	})
})
