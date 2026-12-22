import { describe, expect, it } from 'vitest'

import { version } from './const'
import { errorOut, helpOut, successOut, titleOut, versionOut } from './print'

describe('CLI output helpers', () => {
	it('renders help, version and status messages', () => {
		expect(helpOut()).toContain('Usage:')
		expect(helpOut()).toContain('check')
		expect(versionOut()).toContain(version)
		expect(successOut('done')).toContain('done')
		expect(errorOut('failed')).toContain('failed')
		expect(titleOut('title')).toContain('title')
	})
})
