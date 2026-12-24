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
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const options = {
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repos: ['collectium'],
		}),
		npm: setNpmPreset({
			packages: ['collectium'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
}

const collectium = new Collectium(options)
const data = await collectium.get()

console.dir(data.preset.github, { depth: 6 })
console.dir(data.preset.npm, { depth: 6 })
```

Use `Checker` with the same configuration to validate local files:

```ts
import { Checker } from '@collectium/check'

const checker = new Checker(options)
await checker.run('github', { cwd: process.cwd() })
```

## CLI usage

```bash
pnpm collectium --help
pnpm collectium --config ./collectium.config.ts run --output data.json
pnpm collectium --config ./collectium.config.ts check github --cwd .
```

The configuration file must export the Collectium options as default. A recommended starting point is combining presets inside `preset`:

```ts
import { defineConfig } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

export default defineConfig({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
	},
})
```

## Related packages

- [`@collectium/core`](/guide/core)
- [`@collectium/check`](/guide/check)
- [`@collectium/cli`](/guide/cli)
- [`@collectium/preset-github`](/guide/preset/github)
- [`@collectium/preset-npm`](/guide/preset/npm)
- [`@collectium/preset-dockerhub`](/guide/preset/dockerhub)
- [`@collectium/preset-packagist`](/guide/preset/packagist)
- [`@collectium/preset-pypi`](/guide/preset/pypi)
- [`@collectium/preset-crates`](/guide/preset/crates)
- [`@collectium/preset-wordpress`](/guide/preset/wordpress)
- [`@collectium/preset-browser-stores`](/guide/preset/browser-stores)
- [`@collectium/preset-ide-marketplaces`](/guide/preset/ide-marketplaces)

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/collectium)
