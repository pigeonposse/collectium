import process from 'node:process'

import { version as packageVersion } from '../package.json'

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { findDefaultConfig, loadMcpConfig } from './config'
import { createCollectiumMcpServer } from './server'
import { startHttpMcpServer } from './transport'

import type { McpConfigFile } from './types'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { RunningHttpServer } from './transport'

export type CliArgs = {
	config?: string
	transport?: 'stdio' | 'http' | 'sse'
	host?: string
	port?: number
	docsDir?: string[]
	schemasDir?: string[]
	dataLocal?: string
	dataSqlite?: string
	checkRoots?: string[]
	giteaUrl?: string
	authToken?: string
	help?: boolean
	version?: boolean
}

export type CliRunResult = {
	server?: McpServer
	http?: RunningHttpServer
	options: import('./types').CollectiumMcpOptions
}

const VALUE_FLAGS = new Set([
	'config',
	'transport',
	'host',
	'port',
	'docs-dir',
	'schemas-dir',
	'data-local',
	'data-sqlite',
	'check-root',
	'gitea-url',
	'auth-token',
])
const LIST_FLAGS = new Set(['docs-dir', 'schemas-dir', 'check-root'])
const BOOL_FLAGS = new Set(['help', 'version'])

const toCamel = (flag: string) => flag.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

/**
 * Parse CLI arguments for the `collectium-mcp` binary.
 *
 * @param   {string[]} argv - Arguments without node/binary prefix.
 * @returns {CliArgs}         Parsed arguments.
 */
export const parseCliArgs = (argv: string[]): CliArgs => {
	const result: Record<string, unknown> = {}
	for (let index = 0; index < argv.length; index++) {
		const raw = argv[index] ?? ''
		if (raw === '-h') {
			result.help = true
			continue
		}
		if (raw === '-v') {
			result.version = true
			continue
		}
		if (!raw.startsWith('--')) throw new Error(`Unexpected argument: ${raw}`)
		const [flag, inlineValue] = raw.slice(2).split('=', 2)
		const name = flag ?? ''
		if (BOOL_FLAGS.has(name)) {
			result[toCamel(name)] = true
			continue
		}
		if (!VALUE_FLAGS.has(name)) throw new Error(`Unknown flag: --${name}`)
		let value = inlineValue
		if (value === undefined) {
			const next = argv[index + 1]
			if (next === undefined || next.startsWith('--')) throw new Error(`Missing value for --${name}`)
			value = next
			index++
		}
		const camel = name === 'check-root' ? 'checkRoots' : toCamel(name)
		if (LIST_FLAGS.has(name)) {
			const list = (result[camel] as string[] | undefined) ?? []
			list.push(value)
			result[camel] = list
		} else if (name === 'port') {
			const parsed = Number(value)
			if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) throw new Error(`Invalid port: ${value}`)
			result.port = parsed
		} else if (name === 'transport') {
			if (!['stdio', 'http', 'sse'].includes(value)) throw new Error(`Invalid transport: ${value}`)
			result.transport = value
		} else {
			result[camel] = value
		}
	}
	return result as CliArgs
}

const readPackageVersion = () => packageVersion

const helpText = (version: string) => `collectium-mcp ${version}

Model Context Protocol server for Collectium.

Usage:
  collectium-mcp [flags]

Transport:
  --transport <stdio|http|sse>  Transport to use (default: stdio)
  --host <host>                 HTTP/SSE bind address (default: 127.0.0.1)
  --port <port>                 HTTP/SSE port (default: 3000)
  --auth-token <token>          Require a bearer token for HTTP/SSE (or COLLECTIUM_MCP_AUTH_TOKEN)

Configuration:
  --config <path>               Collectium/MCP config file (default: COLLECTIUM_CONFIG or ./collectium.config.ts)
  --docs-dir <path>             Extra docs directory exposed as MCP resources (repeatable)
  --schemas-dir <path>          Extra generated JSON/OpenAPI directory exposed as resources (repeatable)
  --check-root <path>           Allowed root for check_project (repeatable; default: cwd)
  --data-local <file>           JSON snapshot from @collectium/api/local
  --data-sqlite <file>          SQLite database from @collectium/api/sqlite
  --gitea-url <url>             Gitea instance URL for the get_repository_info wrapper
  --help, -h                    Show help
  --version, -v                 Show version

Environment:
  COLLECTIUM_CONFIG, COLLECTIUM_MCP_DOCS_DIR, COLLECTIUM_MCP_SCHEMAS_DIR,
  COLLECTIUM_MCP_AUTH_TOKEN, GITHUB_TOKEN, GITEA_TOKEN, GITEA_URL
`

/**
 * Run the Collectium MCP CLI with the given arguments.
 *
 * @param   {string[]}                   [argv] - CLI arguments.
 * @returns {Promise<CliRunResult>}              Running server handle.
 */
export const runCli = async (argv = process.argv.slice(2)): Promise<CliRunResult> => {
	const args = parseCliArgs(argv)
	const version = readPackageVersion()
	if (args.help) {
		console.log(helpText(version))
		return { options: {} }
	}
	if (args.version) {
		console.log(version)
		return { options: {} }
	}

	const configPath = args.config ?? process.env.COLLECTIUM_CONFIG ?? (await findDefaultConfig())
	let config: McpConfigFile = {}
	if (configPath) config = await loadMcpConfig(configPath)
	const mcp = config.mcp ?? {}
	const transport = args.transport ?? mcp.transport ?? 'stdio'
	const host = args.host ?? mcp.host ?? '127.0.0.1'
	const port = args.port ?? mcp.port ?? 3000
	const authToken = args.authToken ?? process.env.COLLECTIUM_MCP_AUTH_TOKEN ?? mcp.authToken
	const cache =
		args.dataLocal || args.dataSqlite
			? {
					...mcp.cache,
					...(args.dataLocal ? { local: args.dataLocal } : {}),
					...(args.dataSqlite ? { sqlite: args.dataSqlite } : {}),
				}
			: mcp.cache
	const options: import('./types').CollectiumMcpOptions = {
		...mcp,
		preset: config.preset,
		custom: config.custom,
		config: config.config,
		transport,
		host,
		port,
		authToken,
		...(cache ? { cache } : {}),
		...(args.docsDir?.length ? { docsDir: args.docsDir } : {}),
		...(args.schemasDir?.length ? { schemasDir: args.schemasDir } : {}),
		...(args.checkRoots?.length ? { checkRoots: args.checkRoots } : {}),
		...(args.giteaUrl ? { giteaUrl: args.giteaUrl } : {}),
	}

	if (transport === 'stdio') {
		const server = createCollectiumMcpServer(options)
		const stdioTransport = new StdioServerTransport()
		await server.connect(stdioTransport)
		return { server, options }
	}

	const http = await startHttpMcpServer({
		options,
		transport,
		host,
		port,
		authToken,
	})
	console.error(`Collectium MCP (${transport}) listening on ${http.url}`)
	return { http, options }
}
