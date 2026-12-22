import { describe, expect, it } from 'vitest'

import { z } from '@collectium/core'

import { configSchema, configTags } from './config'

describe('GitHub preset config schema', () => {
	it('applies defaults and validates a web project', () => {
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
		})
		expect(parsed!.web.demo).toMatchObject({
			name: 'Demo',
			desc: 'A demo project',
			homepage: 'https://demo.test',
			logoMode: 'dark',
			status: 'active',
			type: ['library'],
		})
	})

	it('rejects unknown project keys because the schema is strict', () => {
		const schema = configSchema(z)
		expect(() => schema.parse({ web: { demo: { name: 'Demo', unknown: true } } })).toThrow()
	})

	it('supports custom project types', () => {
		expect(configTags(['custom-type'])).toContain('custom-type')
		expect(configTags()).toContain('library')
		const schema = configSchema(z, ['custom-type'])
		const parsed = schema.parse({
			web: { demo: { name: 'Demo', type: ['custom-type'] } },
		})
		expect(parsed!.web.demo.type).toEqual(['custom-type'])
	})

	it('rejects invalid types and URLs', () => {
		const schema = configSchema(z)
		expect(() => schema.parse({ web: { demo: { name: 'Demo', type: ['not-a-type'] } } })).toThrow()
		expect(() => schema.parse({ web: { demo: { name: 'Demo', homepage: 'not-a-url' } } })).toThrow()
	})
})
