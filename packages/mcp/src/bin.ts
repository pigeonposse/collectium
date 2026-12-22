#!/usr/bin/env node
import process from 'node:process'

import { runCli } from './cli'

const registerShutdown = (cleanup?: () => Promise<void>) => {
	const shutdown = async () => {
		try {
			await cleanup?.()
		} finally {
			process.exit(0)
		}
	}
	process.once('SIGINT', () => void shutdown())
	process.once('SIGTERM', () => void shutdown())
}

runCli()
	.then(result => {
		if (result.http)
			registerShutdown(async () => {
				await result.http?.close()
			})
	})
	.catch(error => {
		console.error(error instanceof Error ? error.message : String(error))
		process.exit(1)
	})
