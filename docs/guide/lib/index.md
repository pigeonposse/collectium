# `collectium`

Umbrella package that bundles the most common Collectium packages and provides the `collectium` binary.

## Installation

```bash
pnpm add collectium
```

## What it includes

- Re-exports everything from `@collectium/core` and `@collectium/check`.
- Exposes the `collectium` CLI binary from `@collectium/cli`.
- Depends on `@collectium/check`, `@collectium/cli` and `@collectium/core`.

## Programmatic usage

```ts
import { Collectium, Checker } from 'collectium'
import setGithubPreset from '@collectium/preset-github'

const options = setGithubPreset({
	user: 'pigeonposse',
	userType: 'org',
	repos: ['collectium'],
})

const collectium = new Collectium(options)
const data = await collectium.get()

const checker = new Checker(options)
await checker.run('pigeonposse', { cwd: process.cwd() })
```

## CLI usage

```bash
pnpm collectium --help
pnpm collectium --config ./collectium.config.ts run --output data.json
pnpm collectium --config ./collectium.config.ts check pigeonposse --cwd .
```

The configuration file must export the Collectium options as default. The recommended starting point is `@collectium/preset-github`.

## Related packages

- [`@collectium/core`](/guide/core)
- [`@collectium/check`](/guide/check)
- [`@collectium/cli`](/guide/cli)
- [`@collectium/preset-github`](/guide/preset/github)

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/collectium)
