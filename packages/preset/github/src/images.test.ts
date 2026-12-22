import { describe, expect, it } from 'vitest'

import { isImagePath } from './images'

describe('isImagePath', () => {
	it('detects supported image extensions case-insensitively', () => {
		for (const path of [
			'docs/logo.png',
			'docs/banner.webp',
			'docs/photo.jpg',
			'docs/photo.jpeg',
			'docs/photo.JPG',
			'docs/icon.svg',
			'docs/image.avif',
			'docs/icon.ico',
			'docs/bitmap.bmp',
			'docs/logo.png?version=2',
			'docs/logo.png#hash',
		]) {
			expect(isImagePath(path), path).toBe(true)
		}
	})

	it('ignores non-image files', () => {
		for (const path of ['package.json', 'README.md', 'docs/config.yml', 'docs/banner.webm', 'docs/file.png.txt']) {
			expect(isImagePath(path), path).toBe(false)
		}
	})
})
