import { afterEach, describe, expect, it, vi } from 'vitest'

const { get } = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('@clippium/updater', () => ({
	Updater: class {
		get = get
	},
}))

import { updater } from './updater'

describe('CLI updater', () => {
	afterEach(() => {
		vi.restoreAllMocks()
		get.mockReset()
	})

	it('prints update instructions when a newer version is available', async () => {
		get.mockResolvedValue({
			currentVersion: '1.0.0',
			latestVersion: '1.1.0',
			type: 'minor',
			packageManager: 'pnpm',
			packageName: '@collectium/cli',
		})
		const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)

		await updater({ name: '@collectium/cli', version: '1.0.0' })

		expect(log).toHaveBeenCalledTimes(1)
		const output = String(log.mock.calls[0]?.[0])
		expect(output).toContain('Update available')
		expect(output).toContain('1.0.0 → 1.1.0')
		expect(output).toContain('pnpm i @collectium/cli')
	})

	it('does nothing when there is no newer version', async () => {
		get.mockResolvedValue(undefined)
		const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)

		await updater({ name: '@collectium/cli', version: '1.1.0' })

		expect(log).not.toHaveBeenCalled()
	})
})
