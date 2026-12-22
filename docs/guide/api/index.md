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

| Method | Route         | Description                                                                               |
| ------ | ------------- | ----------------------------------------------------------------------------------------- |
| `GET`  | `/all`        | Complete result (`preset`, `custom`, `timeout`).                                          |
| `GET`  | `/preset/:id` | Data for the preset registered under `:id` (for example `/preset/github`, `/preset/npm`). |
| `GET`  | `/custom`     | Custom URL/callback data only.                                                            |

Only configured presets get a `/preset/:id` route. Routes are generated dynamically from the keys of `collectium.presets`.

## Standard app

```ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
		npm: setNpmPreset({ packages: ['collectium'] }),
	},
	config: { skipError: true, skipWarn: true },
})

export default createApp({ collectium })
```

This exposes `/all`, `/preset/github`, `/preset/npm` and `/custom`.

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
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
	},
})

export default createLocalApp({
	collectium,
	opts: {
		path: './build/data.json',
		loop: 600_000, // refresh every 10 minutes
	},
})
```

The first refresh starts immediately, then repeats every `loop` milliseconds. API requests read from the persisted JSON result, so `/preset/:id` returns `result.preset[id]`.

## SQLite app

```ts
import createSqliteApp from '@collectium/api/sqlite'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
	},
})

export default createSqliteApp({
	collectium,
	opts: {
		path: './build/data.db',
		loop: 600_000,
	},
})
```

The SQLite adapter stores the serialized snapshot in the `app_data` table (`key = 'all_data'`) inside a transaction. Use `:memory:` for ephemeral tests. Requires Node `22+` or newer for `node:sqlite`.

## Validation and OpenAPI

Each route returns the schema exposed by its preset (`collectium.presets[id].schema`) or by `custom`. `collectium.schema.res` describes the complete `/all` result. Schema validation uses Zod 4; OpenAPI generation converts schemas with `toJSONSchema({ io: 'output', unrepresentable: 'any' })` so Backan receives portable JSON Schema documents. Errors return standard Backan responses (`400`, `500`).

```ts
import build from '@collectium/builder'
import app from './app'

await build({
	api: { input: app },
})
```

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/api)
