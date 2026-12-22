# `@collectium/mcp`

Model Context Protocol (MCP) server for Collectium. It exposes your configured presets, schemas, documentation, cached snapshots and validation helpers as structured tools, resources and prompts for LLM clients such as Claude Desktop, Cursor or any MCP-compatible client.

`@collectium/mcp` is an integration layer: core remains provider-agnostic, `@collectium/api` exposes REST, and `@collectium/mcp` exposes MCP.

## Installation

```bash
pnpm add @collectium/mcp
# or run directly with npx
npx -y @collectium/mcp --help
```

## Quick start (stdio)

Create a configuration file in your project:

```ts
// collectium.mcp.config.ts
import { defineMcpConfig } from '@collectium/mcp'
import setGiteaPreset from '@collectium/preset-gitea'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

export default defineMcpConfig({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			token: process.env.GITHUB_TOKEN,
		}),
		npm: setNpmPreset({
			users: ['pigeonposse'],
			scopes: ['collectium'],
			packages: ['collectium'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
		cacheTtl: 300_000,
	},
	mcp: {
		docsDir: './docs',
		schemasDir: './build',
		cache: { local: './build/data.json' },
		checkRoots: ['.'],
		giteaUrl: process.env.GITEA_URL,
	},
})
```

Run the server locally over stdio:

```bash
npx @collectium/mcp --config ./collectium.mcp.config.ts
```

`stdio` is the default transport. Logs are written to stderr so stdout stays a clean JSON-RPC stream.

### Client configuration (stdio)

Example for Claude Desktop / Cursor-like clients:

```json
{
	"mcpServers": {
		"collectium": {
			"command": "npx",
			"args": ["-y", "@collectium/mcp", "--config", "/absolute/path/collectium.mcp.config.ts"],
			"env": {
				"GITHUB_TOKEN": "***",
				"GITEA_URL": "https://gitea.example.com",
				"GITEA_TOKEN": "***"
			}
		}
	}
}
```

If `--config` is omitted, the server checks `COLLECTIUM_CONFIG` and then looks for `collectium.config.ts` (or `.js`/`.mjs`/`.cjs`) in the current directory.

## Transports

| Transport | Flag                          | Endpoint                      | Use case                                            |
| --------- | ----------------------------- | ----------------------------- | --------------------------------------------------- |
| `stdio`   | `--transport stdio` (default) | stdin/stdout                  | Local clients (Claude Desktop, Cursor, CLI agents). |
| `http`    | `--transport http`            | `POST /mcp`                   | Remote Streamable HTTP MCP clients.                 |
| `sse`     | `--transport sse`             | `GET /sse` + `POST /messages` | Legacy HTTP+SSE clients.                            |

```bash
# Streamable HTTP on localhost:3000, protected by a bearer token
COLLECTIUM_MCP_AUTH_TOKEN=change-me npx @collectium/mcp \
	--config ./collectium.mcp.config.ts \
	--transport http \
	--host 127.0.0.1 \
	--port 3000

# Legacy SSE
npx @collectium/mcp --transport sse --port 3000
```

`GET /health` returns `{ "ok": true, "transport": "http" }` (or `sse`). When `authToken`/`--auth-token`/`COLLECTIUM_MCP_AUTH_TOKEN` is set, HTTP/SSE requests must send `Authorization: Bearer <token>`, `x-mcp-token: <token>`, or `?token=<token>` (the query fallback is useful for EventSource clients). The default bind address is `127.0.0.1`; change it deliberately for remote access.

## CLI flags

| Flag                             | Description                                                                |
| -------------------------------- | -------------------------------------------------------------------------- |
| `--config <path>`                | Config file (defaults to `COLLECTIUM_CONFIG` or `./collectium.config.ts`). |
| `--transport <stdio\|http\|sse>` | Transport to use (default `stdio`).                                        |
| `--host <host>`                  | Bind address for HTTP/SSE (default `127.0.0.1`).                           |
| `--port <port>`                  | Bind port for HTTP/SSE (default `3000`).                                   |
| `--auth-token <token>`           | Require a bearer token for HTTP/SSE.                                       |
| `--docs-dir <path>`              | Extra docs directory exposed as resources (repeatable).                    |
| `--schemas-dir <path>`           | Extra JSON/OpenAPI directory exposed as resources (repeatable).            |
| `--check-root <path>`            | Allowed root for `check_project` (repeatable; default cwd).                |
| `--data-local <file>`            | JSON snapshot from `@collectium/api/local`.                                |
| `--data-sqlite <file>`           | SQLite database from `@collectium/api/sqlite`.                             |
| `--gitea-url <url>`              | Gitea base URL for `get_repository_info` (or `GITEA_URL`).                 |
| `--help`, `-h`                   | Show help.                                                                 |
| `--version`, `-v`                | Show version.                                                              |

Environment variables: `COLLECTIUM_CONFIG`, `COLLECTIUM_MCP_DOCS_DIR`, `COLLECTIUM_MCP_SCHEMAS_DIR`, `COLLECTIUM_MCP_AUTH_TOKEN`, `GITHUB_TOKEN`, `GITEA_TOKEN`, `GITEA_URL`.

## Tools

All tools are read-only and return JSON both as MCP text content and `structuredContent`.

### `list_presets`

Lists configured preset IDs, their sanitized options, schema/content availability and built-in wrapper ecosystems. Sensitive option keys (`token`, `secret`, `password`, `apiKey`, `authorization`) are replaced with `***`.

### `collect_preset`

Runs one configured preset by ID (for example `github`, `gitea`, `npm`, `dockerhub`, `wordpress`, or your own preset).

```json
{
	"preset": "github",
	"config": { "timeout": 20000, "retries": 2, "cacheTtl": 300000 }
}
```

Runtime config overrides are restricted to `timeout`, `retries`, `retryDelay`, `cacheTtl`, `skipError` and `skipWarn`. Results are sanitized to mask sensitive keys. Use `list_presets` to discover valid IDs.

### `get_preset_schema`

Returns the JSON Schema of a configured preset result plus the JSON Schemas of its `content` entries. Use it before generating configs or interpreting results.

### `check_project`

Validates local files against a configured preset's content schemas using `@collectium/check`. `cwd` must be inside one of the configured `checkRoots` (defaults to the process cwd). Returns `{ preset, cwd, valid, entries, errors }` without exiting the process.

```json
{ "preset": "github", "cwd": "/path/to/project" }
```

### `query_cached_data`

Reads the latest snapshot persisted by `@collectium/api/local` (JSON) or `@collectium/api/sqlite` (SQLite, Node 22+). Cache paths are configured on the server; the tool only accepts `source` (`local` or `sqlite`) and an optional `preset` filter.

### `get_package_metadata`

Convenience wrapper over package/registry presets without configuring them individually:

```json
{ "ecosystem": "npm", "packages": ["collectium"], "period": "last-month" }
```

Supported ecosystems: `npm`, `pypi`, `packagist`, `crates`, `dockerhub`, `wordpress`. Optional fields: `period` (npm), `includeTags` / `maxTags` (Docker Hub), `wordpressType: 'plugins' | 'themes'`, and safe runtime `config` overrides. Up to 25 packages per call.

### `get_repository_info`

Convenience wrapper for GitHub and Gitea repository metadata:

```json
{ "provider": "github", "user": "pigeonposse", "repos": ["collectium"] }
```

- Tokens are read only from server config or `GITHUB_TOKEN` / `GITEA_TOKEN`; they are never accepted as tool arguments.
- For Gitea, the base URL must be configured server-side (`giteaUrl` / `--gitea-url` / `GITEA_URL`).
- `includeContent` defaults to `false` for compact metadata results; set it to `true` to fetch repository files. Optional flags mirror the presets (`includeForks`, `includeArchived`, `includeUser`, `includeSocial`, `includeFunding`, `includeTeams`, `includePinned`, `includeRateLimit`, `releases`, `branch`, `branchMode`, `repoSource`, `visibility`).

## Resources

| URI / template                         | Contents                                                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `collectium://docs/{path}`             | Markdown documentation files found under `docsDir` (default `./docs` or `COLLECTIUM_MCP_DOCS_DIR`).              |
| `collectium://schemas/{path}`          | Generated JSON/OpenAPI files found under `schemasDir` (default `./build` or `COLLECTIUM_MCP_SCHEMAS_DIR`).       |
| `collectium://schema/preset/{id}`      | JSON Schema of a configured preset result.                                                                       |
| `collectium://schema/content/{id}`     | JSON Schemas of a configured preset content map.                                                                 |
| `collectium://cache/{source}/{preset}` | Cached snapshot from configured local JSON or SQLite (`source`: `local`/`sqlite`; `preset`: `all` or preset ID). |

Resources are listed dynamically and read lazily from disk/cache. Cache resources are only registered when a cache path is configured.

## Prompts

- **`analyze_downloads`** — asks the model to analyze download/adoption metrics using `collect_preset` or `get_package_metadata`.
- **`compare_repositories`** — compares GitHub/Gitea repositories by stars, forks, activity and metadata.
- **`generate_config`** — generates a typed `collectium.config.ts` using `defineConfig`, presets and discovered schemas.

## Programmatic API

```ts
import { createCollectiumMcpServer, startHttpMcpServer } from '@collectium/mcp'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

const server = createCollectiumMcpServer({
	preset: {
		npm: setNpmPreset({ packages: ['collectium'] }),
	},
	config: { skipError: true, skipWarn: true },
	docsDir: './docs',
})

await server.connect(new StdioServerTransport())
```

HTTP server helper:

```ts
const running = await startHttpMcpServer({
	options: { preset: {/* ... */} },
	transport: 'http',
	host: '127.0.0.1',
	port: 3000,
	authToken: process.env.COLLECTIUM_MCP_AUTH_TOKEN,
})

console.error(`Listening on ${running.url}`)
// await running.close() on shutdown
```

## Security

- **No credentials in tool arguments:** wrapper tools never accept tokens, and results/listings sanitize sensitive keys. Use environment variables or server config.
- **SSRF-limited wrappers:** `get_package_metadata` only calls fixed public registry hosts; `get_repository_info` uses GitHub and the server-configured Gitea URL. Configured presets are trusted local code and may fetch their own URLs.
- **Filesystem boundaries:** `check_project` is restricted to `checkRoots`; cache paths and resource directories only come from server configuration/CLI flags, never from tool input. Symlink resolution is applied for `checkRoots`.
- **Read-only:** no write/delete tools are exposed; caching tools only read snapshots written by `@collectium/api`.
- **Remote transport:** HTTP/SSE binds to `127.0.0.1` by default and supports bearer-token auth; requests also have a 1 MB body limit. Put it behind TLS/auth if exposed remotely.
- **Debug output:** core masks token/secret/password/api-key/authorization keys in debug logs.

## Notes and limitations

- Tools return partial preset errors inside their data (`errors` arrays where supported) unless `skipError: false` is configured.
- Documentation and schema resources reflect configured directories; if you install the MCP server outside a repository with `docs/`, pass `--docs-dir` and `--schemas-dir`.
- SQLite cache reading requires Node 22+ (`node:sqlite`).
- MCP SDK dependency graph includes HTTP transport utilities; lockfile policy and `pnpm audit` are checked in CI.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/mcp)
