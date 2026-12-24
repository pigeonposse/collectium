# Presets

Collectium is built around **presets**: self-contained collectors that own their API client, normalization, result schema and optional local content schemas. `@collectium/core` only orchestrates them.

```ts
const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
		npm: setNpmPreset({ packages: ['collectium'] }),
	},
	config: { skipError: true, skipWarn: true },
})

const result = await collectium.get()
// result.preset.github / result.preset.npm
```

## Why presets?

- **Small core:** `@collectium/core` only depends on `zod`; Octokit and provider-specific parsers live in their presets.
- **Composable:** combine as many providers as you need, or register two instances under different keys.
- **Typed:** every preset returns a `PresetDefinition<Data>` and its result is inferred under `result.preset[id]`.
- **Consistent:** all presets share timeout, retries, cache, error handling and schema conventions.
- **Extensible:** create your own preset without modifying core.

## Built-in presets

| Preset           | Package                               | Collects                                                                             |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------ |
| GitHub           | `@collectium/preset-github`           | Repositories, files, releases, users, funding, teams, config schema.                 |
| Gitea            | `@collectium/preset-gitea`            | Repositories, files, releases, users/orgs, config schema (REST v1).                  |
| npm              | `@collectium/preset-npm`              | Package metadata, downloads, series, totals, maintainer/scope aggregates.            |
| Docker Hub       | `@collectium/preset-dockerhub`        | Repositories, tags, pulls, stars, namespace aggregates.                              |
| Packagist        | `@collectium/preset-packagist`        | Composer metadata, versions, downloads, search.                                      |
| PyPI             | `@collectium/preset-pypi`             | Python metadata and pypistats downloads.                                             |
| crates.io        | `@collectium/preset-crates`           | Rust crate metadata, versions, downloads, search.                                    |
| WordPress.org    | `@collectium/preset-wordpress`        | Plugins, themes, authors, active installs, ratings, versions.                        |
| Browser stores   | `@collectium/preset-browser-stores`   | Firefox AMO, Safari/App Store and best-effort Chrome, Edge, Opera extension metrics. |
| IDE marketplaces | `@collectium/preset-ide-marketplaces` | VS Code Marketplace, Open VSX and JetBrains Marketplace extension metrics.           |

Each preset package has its own guide with options, output shape, APIs used and reliability notes.

## Preset contract

```ts
import type { CollectiumConfig, PresetDefinition } from '@collectium/core'

export type DemoData = { hello: string }

export const setDemoPreset = (name = 'world'): PresetDefinition<DemoData> => ({
	// Optional metadata used by debug logs/introspection
	options: { name },
	// Result schema used by types, API routes and aggregation
	schema: z => z.object({ hello: z.string() }),
	// Collector implementation
	get: async ({ config }: { config: CollectiumConfig }) => ({
		hello: `Hello ${name} (timeout ${config.timeout ?? 15000})`,
	}),
	// Optional content schemas for @collectium/check and @collectium/builder
	content: () => ({
		config: {
			input: 'demo.config.json',
			schema: z => z.object({ enabled: z.boolean() }),
		},
	}),
})
```

| Field                 | Required | Purpose                                                                                  |
| --------------------- | -------- | ---------------------------------------------------------------------------------------- |
| `get({ config })`     | Yes      | Fetches and normalizes data using the resolved global config.                            |
| `schema(z)`           | No       | Zod schema for the result and API/OpenAPI documentation.                                 |
| `content({ config })` | No       | Local file schemas checked by `@collectium/check` and exported by `@collectium/builder`. |
| `options`             | No       | Original options for debug output; sensitive keys are masked by core.                    |

### Configuration

`config` is resolved once at the `Collectium` level and passed to every preset:

| Option                  | Purpose                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `timeout`               | Per-request timeout in ms.                                           |
| `retries`, `retryDelay` | Retry policy for transient failures.                                 |
| `cacheTtl`              | Shared in-memory cache TTL (used by presets that implement caching). |
| `skipError`             | Isolate failures per preset/package instead of throwing.             |
| `skipWarn`              | Suppress warnings for skipped errors.                                |
| `debug`                 | Print resolved configuration with tokens masked.                     |

## Result shape

```ts
const result = await collectium.get()

result.preset // Record<presetId, presetResult> | undefined
result.preset?.github // GitHubPresetResult
result.preset?.npm // NpmData
result.custom // custom collector results
result.timeout // total elapsed ms
```

`collectium.presets` exposes the configured definitions and their generated schemas:

```ts
collectium.presets.github.definition.get({ config: collectium.config })
collectium.presets.github.schema
```

## REST API

`@collectium/api` generates routes from the configured presets:

| Route             | Result                                                     |
| ----------------- | ---------------------------------------------------------- |
| `GET /all`        | Complete `{ preset, custom, timeout }` result              |
| `GET /preset/:id` | `preset[id]` (for example `/preset/github`, `/preset/npm`) |
| `GET /custom`     | `custom` results                                           |

## Validation and schemas

`@collectium/check` reads each preset's `content` factory to validate local files:

```bash
pnpm collectium --config ./collectium.config.ts check github --cwd .
pnpm collectium --config ./collectium.config.ts check wordpress --cwd .
```

`@collectium/builder` converts preset content schemas to JSON Schema and generates OpenAPI definitions:

```ts
await build({
	output: './build',
	schema: { input: collectium },
	api: { input: createApp({ collectium }) },
})
```

## Error handling strategy

Presets typically record partial failures in an `errors` array (`{ source, target, message }`) and continue collecting other items. `skipError: false` makes a preset fail fast. `Collectium.get()` catches a failed preset when `skipError` is true and leaves its key as `undefined` while other presets still complete.

## Creating a new preset package

1. Add `packages/preset/<name>` with `package.json`, `tsconfig.json`, `build.config.ts`.
2. Depend on `@collectium/core` as a peer dependency and put provider-specific dependencies in `dependencies` (prefer native `fetch` + `fetchWithRetry` over SDKs).
3. Export a `set<Name>Preset(data): PresetDefinition<Data>` function, its types and a Zod result schema.
4. Use a collector class with `fetchImpl` injection for unit tests, `config.cacheTtl` caching and partial error reporting.
5. Add fixtures/tests, JSDoc, `docs/index.md`, an example and a changeset.
6. Add the package directory to `.dovenv/scripts/publish-npm.mjs` if it is a published package.
