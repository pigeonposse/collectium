import { describe, expect, it } from 'vitest'

import {
	extractDlValues,
	extractJsonLdImage,
	extractJsonLdString,
	extractStructuredData,
	getAttribute,
	getJsonLdObjects,
	getMeta,
	getMetaEntries,
	getTitle,
	getVisibleText,
	parseHtml,
} from './html'

describe('browser stores HTML helpers', () => {
	it('extracts meta tags case-insensitively and JSON-LD safely', () => {
		const root = parseHtml(`<html><head>
			<title> Demo </title>
			<meta property="og:title" content="Demo" />
			<meta itemprop="ratingValue" content="4.5" />
			<script type="application/ld+json">{"@graph":[{"@type":"SoftwareApplication","name":"Demo","image":[{"url":"https://img.test/a.png"}],"author":{"name":"Acme"},"aggregateRating":{"ratingCount":10}}]}</script>
			<script type="application/ld+json">not-json</script>
		</head><body><dl><dt>Version</dt><dd>1.0.0</dd></dl><p>Visible text</p></body></html>`)
		const meta = getMetaEntries(root)
		expect(getMeta(meta, ['OG:TITLE'])).toBe('Demo')
		expect(getMeta(meta, ['missing'])).toBeUndefined()
		expect(getTitle(root)).toBe('Demo')
		expect(getVisibleText(root)).toContain('Visible text')
		expect(getJsonLdObjects(root).length).toBeGreaterThan(0)
		const structured = extractStructuredData(root)
		expect(structured).toMatchObject({ name: 'Demo', icon: 'https://img.test/a.png', ratingsCount: 10 })
		expect(extractJsonLdString([{ url: 'https://example.test' }])).toBe('https://example.test')
		expect(extractJsonLdImage('https://img.test/direct.png')).toBe('https://img.test/direct.png')
		expect(extractDlValues(root).get('version')).toBe('1.0.0')
		expect(getAttribute(null, 'href')).toBeUndefined()
	})
})
