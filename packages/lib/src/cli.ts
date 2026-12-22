#!/usr/bin/env node

import { run, updater } from '@collectium/cli'

import { name, version } from '../package.json'

export const cli = async () => {
	await run()
	await updater({
		name,
		version,
	})
}

cli()
