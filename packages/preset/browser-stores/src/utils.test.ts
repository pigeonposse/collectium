import { describe, expect, it } from 'vitest'

import {
	asNumber,
	asString,
	asStringArray,
	localize,
	normalizeDate,
	parseCount,
	parseHumanDate,
	splitPermissions,
	unique,
} from './utils'

describe('browser stores utils', () => {
	it('resolves localized values and primitive coercions', () => {
		expect(localize('Plain')).toBe('Plain')
		expect(localize({ 'es-ES': 'Hola', 'en-US': 'Hello' }, 'es-ES')).toBe('Hola')
		expect(localize({ fr: 'Bonjour' }, 'en-US')).toBe('Bonjour')
		expect(localize(null)).toBeUndefined()
		expect(localize([])).toBeUndefined()
		expect(asString('  demo  ')).toBe('demo')
		expect(asString(12)).toBe('12')
		expect(asString('   ')).toBeUndefined()
		expect(asNumber('4.5')).toBe(4.5)
		expect(asNumber('bad')).toBeUndefined()
		expect(asNumber(Number.NaN)).toBeUndefined()
		expect(asStringArray(['a', '', 1, 'b'])).toEqual(['a', 'b'])
		expect(asStringArray('a')).toBeUndefined()
		expect(unique([' a ', 'a', 'b'])).toEqual(['a', 'b'])
		expect(unique(undefined)).toBeUndefined()
	})

	it('parses counts, dates and permissions with fallbacks', () => {
		expect(parseCount(42)).toBe(42)
		expect(parseCount('15,710,461')).toBe(15710461)
		expect(parseCount('1.5K')).toBe(1500)
		expect(parseCount('2M+')).toBe(2000000)
		expect(parseCount('not-a-count')).toBeUndefined()
		expect(parseCount(null)).toBeUndefined()
		expect(normalizeDate('2026-01-02T03:04:05Z')).toBe('2026-01-02T03:04:05.000Z')
		expect(normalizeDate('not a date')).toBe('not a date')
		expect(normalizeDate(undefined)).toBeUndefined()
		expect(parseHumanDate('Dec. 21, 2026')).toBe('2026-12-21T00:00:00.000Z')
		expect(parseHumanDate('2026-12-21T10:00:00Z')).toBe('2026-12-21T10:00:00.000Z')
		expect(parseHumanDate(undefined)).toBeUndefined()
		expect(splitPermissions(['storage', '<all_urls>', 1], ['https://example.com/*', 'unlimitedStorage'])).toEqual({
			permissions: ['storage', 'unlimitedStorage'],
			hostPermissions: ['<all_urls>', 'https://example.com/*'],
		})
		expect(splitPermissions(undefined, undefined)).toEqual({
			permissions: undefined,
			hostPermissions: undefined,
		})
	})
})
