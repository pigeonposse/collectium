# `@collectium/core`

Core package of Collectium. It provides the `Collectium` orchestrator, the GitHub collector, the custom URL collector, Zod helpers, sorting utilities and all shared types.

## Installation

```bash
pnpm add @collectium/core
```

## Overview

`Collectium` is composed of three parts:

- **`github` options**: one or more GitHub targets (`user`, `branch`, `userType`, `repos`, `token`, `content`, `releases` and hooks). Each target is identified by a key in the `github` object.
- **`custom` options**: arbitrary HTTP endpoints with optional Zod schemas and transform callbacks.
- **`config` options**: `debug`, `skipError` and `skipWarn`.

The result of `collectium.get()` contains `github`, `custom` and the elapsed `timeout` in milliseconds.

## GitHub collector

```ts
import { Collectium } from '@collectium/core'

const collectium = new Collectium({
	github: {
		pigeonposse: {
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
			repos: ['collectium', 'bepp'],
			releases: true,
			content: {
				package: {
					input: 'package.json',
					schema: z => z.object({ name: z.string(), version: z.string() }).passthrough(),
				},
				readme: {
					input: 'README.md',
					schema: z => z.string(),
				},
				logo: 'docs/public/logo.png',
			},
		},
	},
	config: { skipError: true, skipWarn: true },
})

const { github, timeout } = await collectium.get()
```

### GitHub options

| Option           | Type                                                       | Default                            | Description                                                                    |
| ---------------- | ---------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| `user`           | `string`                                                   | —                                  | GitHub username or organization login.                                         |
| `token`          | `string`                                                   | —                                  | GitHub token. Required for private repos and recommended to avoid rate limits. |
| `userType`       | `'user' \| 'org'`                                          | `'user'`                           | Whether `user` is a user or an organization.                                   |
| `branch`         | `string`                                                   | `'main'`                           | Default branch used to read repository files.                                  |
| `repos`          | `string[]`                                                 | `['*']`                            | Glob patterns of repositories to include, e.g. `['wordpress-*', '!.github']`.  |
| `releases`       | `boolean \| 'no-assets'`                                   | `false`                            | Fetch releases. Use `'no-assets'` to omit assets.                              |
| `content`        | `Record<string, string \| string[] \| { input; schema? }>` | `{ package: 'package.json' }`      | Files to fetch from each repository and their schemas.                         |
| `requestHeaders` | `object`                                                   | `X-GitHub-Api-Version: 2022-11-28` | Extra headers for GitHub requests.                                             |
| `hook.onContent` | function                                                   | —                                  | Transform content just after reading a file.                                   |
| `hook.afterRepo` | function                                                   | —                                  | Transform the complete repository object.                                      |

Repository results include metadata (stars, forks, issues, language, topics, license, dates), file contents with their URLs and optional releases.

### Pinned and filtered repositories

Repositories are matched with [`matcher`](https://www.npmjs.com/package/matcher). In organizations, only repositories owned by the configured `user` are returned. Pinned repositories are detected through the GitHub GraphQL API.

### Rate limit

```ts
const limit = await collectium.github.getRateLimit()
// or per target
const repoLimit = await collectium.github.getRateLimit()
```

`getRateLimit()` returns the GitHub `resources` object, including `core.limit`, `core.remaining` and `core.reset`.

## Custom collector

```ts
const collectium = new Collectium({
	custom: {
		status: {
			url: 'https://example.com/status.json',
			schema: z => z.object({ ok: z.boolean() }),
			on: data => JSON.stringify(data),
		},
	},
})
```

Custom responses are parsed as JSON first, then YAML and TOML when possible. Plain text is returned as a string.

For aggregated or multi-request collectors, provide an async `get` callback instead of a `url`. It receives the resolved `config` and its return value is still validated by `schema` and transformed by `on`:

```ts
const collectium = new Collectium({
	custom: {
		summary: {
			get: async ({ config }) => ({ cacheTtl: config.cacheTtl ?? 0, items: [] }),
			schema: z => z.object({ cacheTtl: z.number(), items: z.array(z.string()) }),
		},
	},
})
```

## Sorting results

`collectium.github.filter(index)` returns a `Sort` helper for the repository array:

```ts
const sorted = collectium.github
	.filter('pigeonposse')
	.by('date-desc', { dateKey: 'updatedAt', stringKey: 'id', numKey: 'stargazers' })
```

Supported sort types: `date-asc`, `date-desc`, `string-atoz`, `string-ztoa`, `number-min`, `number-max`.

## Network reliability, caching and pagination

`Collectium` accepts a global `config` object (or the equivalent second constructor argument):

| Option       | Default | Description                                                                                    |
| ------------ | ------- | ---------------------------------------------------------------------------------------------- |
| `timeout`    | `15000` | Timeout in ms for each HTTP attempt (`0` disables it).                                         |
| `retries`    | `2`     | Number of retries for network errors and transient HTTP statuses (`408`, `425`, `429`, `5xx`). |
| `retryDelay` | `300`   | Base delay in ms for exponential backoff; `Retry-After` is honoured and capped at 30s.         |
| `cacheTtl`   | `0`     | TTL in ms for an in-memory cache of custom URL responses (`0` disables it).                    |

GitHub repositories are fetched page by page (100 per page, up to `maxPages`) until a short page is returned. File contents and releases are then collected only for the repositories matching `repos`.

## Error handling

- `skipError: true` logs collector errors instead of throwing.
- `skipWarn: true` silences warnings (for example Zod validation warnings when `skipError` is enabled).
- `debug: true` prints the resolved configuration (with the token masked) when creating the instance.

When collecting multiple targets, failures of one target do not prevent the other targets from running if error skipping is enabled.

## Public API

- `Collectium`, `CollectiumOpts`, `CollectiumRes`, `defineConfig`
- `GitHub`, `GitHubOpts`, `GitHubRepo`, `GitHubUser`
- `Custom`, `CustomOpts`
- `Sort` and sort option types
- Zod helpers: `z`, `Zod`, `ZodInfer`, `ZodAnyType`
- Validation helpers: `existsURL`, `existsImageURL`, `validateURL`, `validateImageURL`
- `Sort` class and sort option types
- `TypedError`, `catchError`, `catchErrorSync`
- `fetchWithRetry`, `FetchWithRetryOptions`
- `z` and Zod type helpers are re-exported from the package root for schema builders

See the API reference generated from JSDoc in [api.md](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/core)
