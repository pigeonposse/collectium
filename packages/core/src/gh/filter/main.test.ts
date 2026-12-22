import { describe, expect, it } from 'vitest'

import { Sort } from './main'

describe('Sort', () => {
	it('sorts dates using the actual compared row value', () => {
		const rows = [
			{ id: 'a', date: '2024-01-01', n: 2, name: 'beta' },
			{ id: 'b', date: '2024-03-01', n: 1, name: 'alpha' },
			{ id: 'c', date: '2024-02-01', n: 3, name: 'gamma' },
		]
		const sort = new Sort(rows)
		expect(sort.byDate('date', 'asc').map(r => r.id)).toEqual(['a', 'c', 'b'])
		const reverse = new Sort([...rows]).byDate('date', 'desc').map(r => r.id)
		expect(reverse).toEqual(['b', 'c', 'a'])
	})

	it('sorts strings and numbers in both directions', () => {
		const rows = [
			{ name: 'beta', n: 2 },
			{ name: 'alpha', n: 1 },
			{ name: 'gamma', n: 3 },
		]
		expect(new Sort([...rows]).byString('name', 'atoz').map(r => r.name)).toEqual(['alpha', 'beta', 'gamma'])
		expect(new Sort([...rows]).byString('name', 'ztoa').map(r => r.name)).toEqual(['gamma', 'beta', 'alpha'])
		expect(new Sort([...rows]).byNumber('n', 'min').map(r => r.n)).toEqual([1, 2, 3])
		expect(new Sort([...rows]).byNumber('n', 'max').map(r => r.n)).toEqual([3, 2, 1])
	})

	it('ignores missing or invalid values', () => {
		const rows = [
			{ name: undefined, date: 'invalid', n: 'x' },
			{ name: 'valid', date: '2024-01-01', n: 1 },
		]
		expect(new Sort([...rows]).byString('name', 'atoz')[1]?.name).toBe('valid')
		expect(new Sort([...rows]).byNumber('n', 'max')[1]?.n).toBe(1)
		expect(new Sort([...rows]).byDate('date', 'asc')).toHaveLength(2)
	})

	it('supports the by() helper', () => {
		const rows = [
			{ id: 'a', date: '2024-01-01', n: 2, name: 'beta' },
			{ id: 'b', date: '2024-02-01', n: 1, name: 'alpha' },
		]
		const sort = new Sort(rows)
		expect(sort.by('number-min', { dateKey: 'date', numKey: 'n', stringKey: 'name' })[0]?.n).toBe(1)
		expect(sort.by('string-atoz', { dateKey: 'date', numKey: 'n', stringKey: 'name' })[0]?.name).toBe('alpha')
	})
})
