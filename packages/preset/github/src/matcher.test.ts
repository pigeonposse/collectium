import { describe, expect, it } from 'vitest'

import { matchPatterns } from './matcher'

describe('matchPatterns', () => {
	it('matches positive globs and negative exclusions', () => {
		expect(matchPatterns(['a', 'wordpress-plugin', '.github'], ['wordpress-*', '!.github'])).toEqual([
			'wordpress-plugin',
		])
		expect(matchPatterns(['a', 'b', 'c'], ['!b'])).toEqual(['a', 'c'])
		expect(matchPatterns(['a', 'b'], ['?', '[ab]'])).toEqual(['a', 'b'])
		expect(matchPatterns(['a.b', 'axb'], ['a.b'])).toEqual(['a.b'])
		expect(matchPatterns(['a', 'b'], [])).toEqual(['a', 'b'])
		expect(matchPatterns(['a', 'b'], ['*'])).toEqual(['a', 'b'])
	})
})
