# `@collectium/core`

Provider-agnostic orchestration engine for Collectium. It runs reusable presets (GitHub, npm, Docker Hub, Packagist, PyPI, crates.io, WordPress and your own), validates schemas and exposes a consistent result shape.

> Looking for GitHub? Install [`@collectium/preset-github`](/guide/preset/github). Core no longer ships a GitHub client or Octokit.

## Installation

```bash
pnpm add @collectium/core
```

## Quick start

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repos: ['collectium'],
			token: process.env.GITHUB_TOKEN,
		}),
		npm: setNpmPreset({
			packages: ['collectium'],
			period: 'last-month',
		}),
	},
	custom: {
		status: {
			url: 'https://example.com/status.json',
			schema: z => z.object({ ok: z.boolean() }),
		},
	},
	config: {
		skipError: true,
		skipWarn: true,
		timeout: 15_000,
		retries: 2,
	},
})

const result = await collectium.get()
console.dir(result.preset.github, { depth: 6 })
console.dir(result.preset.npm, { depth: 6 })
console.dir(result.custom, { depth: 6 })
```

## Result shape

```ts
{
	preset?: {
		// One key per entry in `opts.preset`
		github?: GitHubPresetResult
		npm?: NpmData
		dockerhub?: DockerHubData
		// ...
	}
	custom?: Record<string, unknown>
	/** Total execution time in milliseconds */
	timeout: number
}
```

- Presets always live under `result.preset.<id>`.
- The object key in `preset` is the collector ID; use different keys to run the same preset type twice.
- `collectium.presets` exposes the normalized preset definitions and generated Zod schemas.
- `collectium.schema.res` is the aggregate Zod schema used by OpenAPI generation.
- `collectium.collectPreset(id)` runs a single configured preset.

## API

### `new Collectium(opts, config?)`

| Option   | Type                               | Description                                                    |
| -------- | ---------------------------------- | -------------------------------------------------------------- |
| `preset` | `Record<string, PresetDefinition>` | Presets keyed by output ID.                                    |
| `custom` | `CustomOpts`                       | Low-level URL/callback collector.                              |
| `config` | `CollectiumConfig`                 | Global configuration merged with the optional second argument. |

### `CollectiumConfig`

| Option       | Default | Description                                                                                                             |
| ------------ | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `debug`      | `false` | Print the resolved presets/custom/config (tokens are masked).                                                           |
| `skipError`  | `false` | Skip collector errors instead of rejecting.                                                                             |
| `skipWarn`   | `false` | Suppress collector warnings.                                                                                            |
| `timeout`    | `15000` | Per-request timeout in ms (`0` disables it).                                                                            |
| `retries`    | `2`     | Retries for network errors and transient statuses (`408`, `425`, `429`, `5xx`, and `403` responses with `Retry-After`). |
| `retryDelay` | `300`   | Base delay for exponential backoff in ms. `Retry-After` is honored and capped at 30s.                                   |
| `cacheTtl`   | `0`     | In-memory TTL cache in ms used by presets that support caching.                                                         |

### `defineConfig(opts)`

Identity helper that preserves preset result inference:

```ts
import { defineConfig } from '@collectium/core'

export default defineConfig({
	preset: {
		// ...
	},
})
```

## Creating a preset

A preset is a small object that owns its collector, dependencies, API client and schema:

```ts
import type { PresetDefinition } from '@collectium/core'

export type DemoData = { hello: string }

export const demoPreset = (name = 'world'): PresetDefinition<DemoData> => ({
	options: { name },
	schema: z => z.object({ hello: z.string() }),
	get: async ({ config }) => {
		// Use config.timeout, config.retries, config.cacheTtl, etc.
		return { hello: `Hello ${name} (timeout: ${config.timeout ?? 15000})` }
	},
	// Optional content schemas for @collectium/check and @collectium/builder
	content: () => ({
		config: {
			input: 'demo.config.json',
			schema: z => z.object({ enabled: z.boolean() }),
		},
	}),
})

const collectium = new Collectium({
	preset: { demo: demoPreset('collectium') },
})
```

`PresetDefinition<Data>` contract:

| Field                 | Required | Description                                                                                  |
| --------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `get({ config })`     | Yes      | Returns the preset data (sync or async).                                                     |
| `schema(z)`           | No       | Zod schema describing the result; used for OpenAPI and types.                                |
| `content({ config })` | No       | Map of local content schemas for `@collectium/check` and `@collectium/builder`.              |
| `options`             | No       | Original options, used for introspection/debugging. Sensitive keys are masked in debug logs. |

## Custom URLs and callbacks

`custom` stays available for one-off endpoints without writing a preset. Each entry can use `url` or an async `get`, optional `schema`, `on` transform and shared cache:

```ts
const collectium = new Collectium({
	custom: {
		status: {
			url: 'https://example.com/status.json',
			schema: z => z.object({ ok: z.boolean(), version: z.string() }),
		},
		summary: {
			get: async ({ config }) => ({
				cacheTtl: config.cacheTtl ?? 0,
				items: ['a', 'b'],
			}),
			schema: z => z.object({ cacheTtl: z.number(), items: z.array(z.string()) }),
		},
	},
})
```

Responses are parsed as JSON; non-JSON text is returned as a string. YAML/TOML parsing for GitHub repository files is provided by `@collectium/preset-github`.

## Error handling

- `skipError: false` propagates errors from presets and custom collectors.
- `skipError: true` isolates failures: a failing preset resolves to `undefined` under its key while other presets continue.
- `skipWarn: true` suppresses warnings for skipped errors. Warnings do not mutate global `console` methods.

## Sorting

Core exports a provider-agnostic `Sort` helper:

```ts
import { Sort } from '@collectium/core'

const sorted = new Sort(repos).by('number-max', {
	dateKey: 'updatedAt',
	numKey: 'stargazers',
	stringKey: 'id',
})
```

Supported types: `date-asc`, `date-desc`, `string-atoz`, `string-ztoa`, `number-min`, `number-max`.

## Public API

- `Collectium`, `defineConfig`, `CollectiumOpts`, `CollectiumRes`
- `PresetDefinition`, `PresetMap`, `PresetResults`
- `CollectiumConfig`, `ContentEntry`, `ContentSchemaMap`, `SchemaFn`
- `Custom`, `CustomOpts`
- `fetchWithRetry`, `catchError`, `catchErrorSync`, `TypedError`
- `objectMap`, `Sort`, Zod helpers (`z`, validation helpers)

See the generated [API reference](api.md).

## Available presets

- [`@collectium/preset-github`](/guide/preset/github)
- [`@collectium/preset-npm`](/guide/preset/npm)
- [`@collectium/preset-dockerhub`](/guide/preset/dockerhub)
- [`@collectium/preset-packagist`](/guide/preset/packagist)
- [`@collectium/preset-pypi`](/guide/preset/pypi)
- [`@collectium/preset-crates`](/guide/preset/crates)
- [`@collectium/preset-wordpress`](/guide/preset/wordpress)
- [`@collectium/preset-browser-stores`](/guide/preset/browser-stores)
- [`@collectium/preset-ide-marketplaces`](/guide/preset/ide-marketplaces)

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/core)
