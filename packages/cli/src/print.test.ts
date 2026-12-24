import { describe, expect, it } from 'vitest'

import { getHelp } from 'clippium'
import { formatter } from '@clippium/preset-colored'

import { cliData } from './cli'
import { version } from './const'
import { errorOut, helpTheme, successOut, titleOut, url, versionOut } from './print'

describe('CLI output and color theme', () => {
	it('renders help through the colored preset with Clippium data', () => {
		expect(helpTheme.commands).toBeTypeOf('function')
		expect(helpTheme.flags).toBeTypeOf('function')
		const help = getHelp({
			data: cliData,
			argv: [],
			config: { formatter: formatter(helpTheme) },
		})
		expect(help).toContain('Usage:')
		expect(help).toContain('run')
		expect(help).toContain('check')
		expect(help).toContain('config')
		expect(help).toContain('Info:')
	})

	it('renders status messages and URLs', () => {
		expect(versionOut()).toContain('Version')
		expect(versionOut()).toContain(version)
		expect(successOut('done')).toContain('done')
		expect(errorOut('failed')).toContain('failed')
		expect(titleOut('title')).toContain('title')
		expect(url('https://example.com')).toContain('https://example.com')
	})
})
