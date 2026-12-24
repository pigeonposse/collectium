import { describe, expect, it } from 'vitest'

import {
	asNumber,
	asString,
	asStringArray,
	asStringRecord,
	decodeHtmlEntities,
	normalizeDate,
	parseMarketplaceExtensionId,
	splitList,
	stripHtml,
	unique,
} from './utils'

describe('ide marketplaces utils', () => {
	it('coerces primitives, arrays and string records', () => {
		expect(asString('  demo  ')).toBe('demo')
		expect(asString(12)).toBe('12')
		expect(asString('  ')).toBeUndefined()
		expect(asNumber('4.5')).toBe(4.5)
		expect(asNumber('bad')).toBeUndefined()
		expect(asNumber(Number.NaN)).toBeUndefined()
		expect(asStringArray([' a ', 'a', '', 1, 'b'])).toEqual(['a', 'b'])
		expect(asStringArray('a')).toBeUndefined()
		expect(asStringArray([])).toBeUndefined()
		expect(asStringRecord({ vscode: '^1.0.0', empty: '', number: 2 })).toEqual({
			vscode: '^1.0.0',
			number: '2',
		})
		expect(asStringRecord({})).toBeUndefined()
		expect(asStringRecord([])).toBeUndefined()
		expect(unique([' a ', 'a', 'b'])).toEqual(['a', 'b'])
		expect(unique(undefined)).toBeUndefined()
		expect(unique([])).toBeUndefined()
	})

	it('parses dates, lists and marketplace ids', () => {
		expect(normalizeDate('2026-01-02T03:04:05Z')).toBe('2026-01-02T03:04:05.000Z')
		expect(normalizeDate(1797585334000)).toBe('2026-12-18T09:15:34.000Z')
		expect(normalizeDate('1797585334000')).toBe('2026-12-18T09:15:34.000Z')
		expect(normalizeDate('not a date')).toBeUndefined()
		expect(normalizeDate('')).toBeUndefined()
		expect(normalizeDate(undefined)).toBeUndefined()
		expect(splitList('a, b, a, ')).toEqual(['a', 'b'])
		expect(splitList('')).toBeUndefined()
		expect(splitList(null)).toBeUndefined()
		expect(parseMarketplaceExtensionId('ms-python.python')).toEqual({
			publisher: 'ms-python',
			name: 'python',
			slug: 'ms-python.python',
		})
		expect(parseMarketplaceExtensionId('ms-python/python')).toEqual({
			publisher: 'ms-python',
			name: 'python',
			slug: 'ms-python.python',
		})
		expect(parseMarketplaceExtensionId('invalid')).toBeUndefined()
		expect(parseMarketplaceExtensionId('.name')).toBeUndefined()
		expect(parseMarketplaceExtensionId('publisher.')).toBeUndefined()
		expect(parseMarketplaceExtensionId('a.b.c')).toBeUndefined()
		expect(parseMarketplaceExtensionId('a b.c')).toBeUndefined()
		expect(parseMarketplaceExtensionId('')).toBeUndefined()
	})

	it('decodes entities and strips HTML safely', () => {
		expect(decodeHtmlEntities('a &amp; b &lt;c&gt; &#39;d&#39; &#x41; &unknown;')).toBe("a & b <c> 'd' A &unknown;")
		expect(decodeHtmlEntities('&#x0; &#0;')).toBe('&#x0; &#0;')
		expect(stripHtml('<p>Hello</p><script>bad()</script><style>x{}</style><p>world</p>')).toBe('Hello world')
		expect(stripHtml('  ')).toBeUndefined()
		expect(stripHtml(null)).toBeUndefined()
	})
})
