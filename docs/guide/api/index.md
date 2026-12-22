# `@collectium/api`

Create a REST API from a `Collectium` instance using [Backan](https://backan.pigeonposse.com).

## Installation

```bash
pnpm add @collectium/api @collectium/core
```

## Entry points

| Import                     | Description                                                        |
| -------------------------- | ------------------------------------------------------------------ |
| `@collectium/api`          | Re-exports `createApp`, `createLocalApp` and `createSqliteApp`.    |
| `@collectium/api/standard` | Stateless API that calls the collectors on every request.          |
| `@collectium/api/local`    | API backed by a JSON file refreshed periodically.                  |
| `@collectium/api/sqlite`   | API backed by a local SQLite database (Node `22+`, `node:sqlite`). |

## Routes

Every adapter exposes the same endpoints:

| Method | Route     | Description                                      |
| ------ | --------- | ------------------------------------------------ |
| `GET`  | `/all`    | Complete result (`github`, `custom`, `timeout`). |
| `GET`  | `/github` | GitHub data only.                                |
| `GET`  | `/custom` | Custom URL data only.                            |

`/github` and `/custom` are omitted when the corresponding collector is not configured.

## Standard app

```ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({
	github: {
		pigeonposse: {
			user: 'pigeonposse',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		},
	},
})

export default createApp({ collectium })
```

### Serving with Backan

```ts
import { server } from '@backan/server'
import app from './app'

server({ app, port: 1312 })
```

### Development server

```bash
pnpm --filter @collectium/api dev
```

The Vite dev server is configured on port `1312` and uses `examples/app.ts` as entry.

## Local JSON app

```ts
import createLocalApp from '@collectium/api/local'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({ github: {/* ... */} })

export default createLocalApp({
	collectium,
	opts: {
		path: './build/data.json',
		loop: 600_000, // refresh every 10 minutes
	},
})
```

The first refresh starts immediately, then repeats every `loop` milliseconds. API requests read from the JSON file.

## SQLite app

```ts
import createSqliteApp from '@collectium/api/sqlite'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({ github: {/* ... */} })

export default createSqliteApp({
	collectium,
	opts: {
		path: './build/data.db',
		loop: 600_000,
	},
})
```

The SQLite adapter stores the serialized snapshot in the `app_data` table (`key = 'all_data'`) inside a transaction. Use `:memory:` for ephemeral tests. Requires Node `22+` or newer for `node:sqlite`.

## Validation

Each route returns the response shape defined by `collectium.schema.res`. Schema validation uses Zod 4; for OpenAPI generation the response schemas are converted with `z.toJSONSchema({ io: 'output', unrepresentable: 'any' })` so Backan receives portable JSON Schema documents. Errors return standard Backan error responses (`400`, `500`).

## OpenAPI and schemas

Combine this package with `@collectium/builder` to generate JSON Schema and OpenAPI definitions:

```ts
import build from '@collectium/builder'
import app from './app'

await build({
	api: { input: app },
})
```

See the [Builder guide](/guide/builder) and the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/api)
