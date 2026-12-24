type GroupBy = <T, K extends PropertyKey>(items: Iterable<T>, callback: (item: T, index: number) => K) => Record<K, T[]>

const objectWithGroupBy = Object as typeof Object & { groupBy?: GroupBy }

/**
 * Clippium's help formatter uses `Object.groupBy` (available from Node 22).
 * Collectium supports Node 20+, so provide a minimal polyfill when missing.
 */
if (typeof objectWithGroupBy.groupBy !== 'function') {
	objectWithGroupBy.groupBy = <T, K extends PropertyKey>(
		items: Iterable<T>,
		callback: (item: T, index: number) => K,
	) => {
		const result = {} as Record<K, T[]>
		let index = 0
		for (const item of items) {
			const key = callback(item, index++)
			const group = result[key] ?? []
			group.push(item)
			result[key] = group
		}
		return result
	}
}
