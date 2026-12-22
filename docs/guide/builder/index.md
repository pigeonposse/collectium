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

const collectium = new Collectium(
	setGithubPreset({
		user: 'pigeonposse',
		userType: 'org',
		repos: ['collectium'],
	}),
)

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

Converts every content schema defined in the GitHub collector to a JSON Schema file using Zod 4's native `toJSONSchema` (draft 2020-12, input mode, `unrepresentable: 'any'`).

- Default output: `build/schema`
- Each schema key becomes `<key>.json` in a folder beside existing outputs.

### `buildApi({ input, output?, opts? })`

Builds OpenAPI artifacts from a Backan API instance.

- `opts.schema` (default `true`): writes `openapi.json`.
- `opts.dts` (default `true`): also generates TypeScript definitions.
- `opts.md` (default `false`): builds Markdown documentation in `md/`.
- Default output directory: `build/api`.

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
