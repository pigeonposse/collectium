import { describe, expect, it } from 'vitest'

import * as lib from './main'

describe('collectium umbrella package', () => {
	it('re-exports core and check APIs', () => {
		expect(typeof lib.Collectium).toBe('function')
		expect(typeof lib.Checker).toBe('function')
		expect(typeof lib.fetchWithRetry).toBe('function')
		expect(typeof lib.Sort).toBe('function')
		expect(typeof lib.z.object).toBe('function')
	})
})
