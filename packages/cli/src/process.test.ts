import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { existsCmd, existsFlag, getCMD, getFlagValue, getFlagValues, noFlags } from './process'

let originalArgv: string[]

beforeEach(() => {
	originalArgv = process.argv
	process.argv = [
		'node',
		'collectium',
		'run',
		'--config',
		'collectium.config.ts',
		'--output=out.json',
		'--cwd',
		'.',
		'-h',
	]
})

afterEach(() => {
	process.argv = originalArgv
})

describe('CLI argument helpers', () => {
	it('finds commands and flags', () => {
		expect(existsCmd('run')).toBe(true)
		expect(existsCmd('check')).toBe(false)
		expect(existsFlag('config')).toBe(true)
		expect(existsFlag('version')).toBe(false)
		expect(noFlags()).toBe(false)
	})

	it('reads flag values in both supported forms', () => {
		expect(getFlagValue('config')).toBe('collectium.config.ts')
		expect(getFlagValue('output')).toBe('out.json')
		expect(getFlagValue('cwd')).toBe('.')
		expect(getFlagValue('h')).toBeUndefined()
		expect(getFlagValue('unknown')).toBeUndefined()
		expect(getFlagValues('output')).toEqual(['out.json'])
		expect(getCMD('run')).toBeUndefined()
	})
})
