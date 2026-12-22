# `@collectium/builder`

Generate JSON Schemas, OpenAPI definitions and standalone binaries from a Collectium configuration or API app.

## Installation

```bash
pnpm add @collectium/builder
```

## Usage

```ts
import build from '@collectium/builder'
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repos: ['collectium'],
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const app = createApp({ collectium })

await build({
	output: './build',
	schema: { input: collectium },
	api: { input: app, opts: { dts: true, md: true } },
	bin: { input: './build/server.mjs' },
})
```

## Build helpers

### `buildSchema({ input, output? })`

Converts every content schema exposed by configured presets to JSON Schema files using Zod 4's native `toJSONSchema` (draft 2020-12, input mode, `unrepresentable: 'any'`).

- Default output: `build/schema`.
- Each content key becomes `<key>.json` when only one preset exposes content.
- When multiple presets expose content, files are grouped as `<preset>/<key>.json`.
- Content entries without a schema are skipped. If no schemas can be generated, the builder reports an error.

For the GitHub preset, content schemas match the preset content keys (`config`, `package`, `readme`, etc.). You can disable content keys or override paths with `content` / `contentInputs`.

### `buildApi({ input, output?, opts? })`

Builds OpenAPI artifacts from a Backan API instance.

- `opts.schema` (default `true`): writes `openapi.json`.
- `opts.dts` (default `true`): also generates TypeScript definitions.
- `opts.md` (default `false`): builds Markdown documentation in `md/`.
- Default output directory: `build/api`.
- OpenAPI routes include `/all`, `/custom` and one `/preset/:id` per configured preset.

### `buildBin({ input, output?, opts? })`

Creates an executable binary from an entry file using Backan Builder (`binarium` / `@yao-pkg/pkg`).

- Default output directory: `build`.
- `opts` are forwarded to `@backan/builder`'s `build` function.

## Notes

- The binary builder relies on platform tooling downloaded by `@yao-pkg/pkg`. Run it in an environment with network access the first time.
- Declaration (`dts`) generation uses `openapi-typescript` with the `@typescript/typescript6` compatibility package so it works alongside TypeScript 7 installations.
- Keep generated `build/` content out of version control.
- Use `build()` to chain the three helpers with a shared output directory.

See the generated [API reference](api.md) for full type signatures.

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/builder)
