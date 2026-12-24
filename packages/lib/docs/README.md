Collect information from GitHub and other URLs in a completely customized way.

## Packages

- [`@collectium/core`](https://collectium.pigeonposse.com/guide/core)
- [`@collectium/api`](https://collectium.pigeonposse.com/guide/api)
- [`@collectium/builder`](https://collectium.pigeonposse.com/guide/builder)
- [`@collectium/check`](https://collectium.pigeonposse.com/guide/check)
- [`@collectium/cli`](https://collectium.pigeonposse.com/guide/cli)
- [`collectium`](https://collectium.pigeonposse.com/guide/lib)
- [`@collectium/mcp`](https://collectium.pigeonposse.com/guide/mcp)
- [`@collectium/preset-github`](https://collectium.pigeonposse.com/guide/preset/github)
- [`@collectium/preset-gitea`](https://collectium.pigeonposse.com/guide/preset/gitea)
- [`@collectium/preset-npm`](https://collectium.pigeonposse.com/guide/preset/npm)
- [`@collectium/preset-dockerhub`](https://collectium.pigeonposse.com/guide/preset/dockerhub)
- [`@collectium/preset-packagist`](https://collectium.pigeonposse.com/guide/preset/packagist)
- [`@collectium/preset-pypi`](https://collectium.pigeonposse.com/guide/preset/pypi)
- [`@collectium/preset-crates`](https://collectium.pigeonposse.com/guide/preset/crates)
- [`@collectium/preset-wordpress`](https://collectium.pigeonposse.com/guide/preset/wordpress)
- [`@collectium/preset-browser-stores`](https://collectium.pigeonposse.com/guide/preset/browser-stores)
- [`@collectium/preset-ide-marketplaces`](https://collectium.pigeonposse.com/guide/preset/ide-marketplaces)

## Requirements

- Node.js `>=20` (SQLite adapter requires Node `22+`).
- pnpm `>=10`.

## Quick start

```bash
pnpm add collectium @collectium/preset-github
```

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

console.dir(await collectium.get(), { depth: Infinity })
```

Run it from the CLI:

```bash
pnpm collectium --config ./collectium.config.ts run --output ./data.json
```

## Documentation

Full guides, API reference and examples are available at [collectium.pigeonposse.com](https://collectium.pigeonposse.com/guide).

- [Presets guide](https://collectium.pigeonposse.com/guide/presets)
- [Migration guide](https://collectium.pigeonposse.com/guide/migration)
- [Examples & recipes](https://collectium.pigeonposse.com/guide/examples)
- [Development with Dovenv](https://collectium.pigeonposse.com/guide/development)
- [Security and dependencies](https://collectium.pigeonposse.com/guide/security)
- [Contributing](https://collectium.pigeonposse.com/guide/contributing)

## Security

Report vulnerabilities privately following [SECURITY.md](https://github.com/pigeonposse/collectium/blob/main/SECURITY.md). Dependencies are locked, patched through `pnpm audit --fix` overrides and monitored by Dependabot.
