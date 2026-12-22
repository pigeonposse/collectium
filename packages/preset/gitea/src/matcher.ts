const toRegex = (pattern: string) => {
	let result = '^'
	for (let i = 0; i < pattern.length; i++) {
		const char = pattern[i]
		if (char === '*') {
			if (pattern[i + 1] === '*') {
				result += '.*'
				i++
			} else {
				result += '.*'
			}
		} else if (char === '?') {
			result += '.'
		} else if (char === '[') {
			const end = pattern.indexOf(']', i + 1)
			if (end === -1) {
				result += '\\['
			} else {
				result += pattern.slice(i, end + 1)
				i = end
			}
		} else if ('.+^${}()|\\'.includes(char)) {
			result += `\\${char}`
		} else {
			result += char
		}
	}
	result += '$'
	return new RegExp(result)
}

/**
 * Filter a list of names with positive/negative glob patterns such as
 * `['*', '!.github', 'wordpress-*']`.
 *
 * @param   {string[]} ids      - Candidate names.
 * @param   {string[]} patterns - Glob patterns (prefix `!` excludes).
 * @returns {string[]}            Matching names.
 */
export const matchPatterns = (ids: string[], patterns: string[] = ['*']) => {
	if (!patterns.length) return ids
	const normalized = patterns.length ? patterns : ['*']
	const positives = normalized.filter(pattern => !pattern.startsWith('!'))
	const negatives = normalized.filter(pattern => pattern.startsWith('!')).map(pattern => pattern.slice(1))
	const positiveMatchers = positives.map(toRegex)
	const negativeMatchers = negatives.map(toRegex)

	return ids.filter(id => {
		if (negativeMatchers.some(regex => regex.test(id))) return false
		if (!positives.length) return true
		return positiveMatchers.some(regex => regex.test(id))
	})
}
