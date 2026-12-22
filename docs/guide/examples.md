# Examples & recipes

Practical examples for every Collectium use case. All examples expect a GitHub token in `GITHUB_TOKEN` when accessing private data or to avoid low anonymous rate limits.

## GitHub organization metadata

```ts
// collectium.config.ts
import setGithubPreset from '@collectium/preset-github'

export default setGithubPreset({
	id: 'pigeonposse',
	user: 'pigeonposse',
	branch: 'main',
	userType: 'org',
	repos: ['*', '!.github'],
	token: process.env.GITHUB_TOKEN,
	configPath: ['.pigeonposse'],
})
```

Run it:

```bash
pnpm collectium --config ./collectium.config.ts run --output ./data.json
```

## GitHub user with a limited repository set

```ts
import setGithubPreset from '@collectium/preset-github'

export default setGithubPreset({
	user: 'angelespejo',
	branch: 'main',
	userType: 'user',
	repos: ['collectium', 'bepp'],
	releases: 'no-assets',
	token: process.env.GITHUB_TOKEN,
})
```

## Custom URLs with schemas and caching

```ts
import { Collectium } from '@collectium/core'
import { z } from '@collectium/core'

const collectium = new Collectium({
	custom: {
		status: {
			url: 'https://example.test/status.json',
			schema: zod => zod.object({ ok: zod.boolean(), version: zod.string() }),
		},
	},
	config: {
		timeout: 10_000,
		retries: 2,
		retryDelay: 250,
		cacheTtl: 30_000,
		skipError: true,
		skipWarn: true,
	},
})

console.dir(await collectium.get(), { depth: Infinity })
```

`fetchWithRetry` handles per-request timeouts, exponential backoff and retries for `408`, `425`, `429` and `5xx` responses. See [Core](/guide/core).

## GitHub with pagination and transformation hooks

```ts
import { Collectium } from '@collectium/core'

const collectium = new Collectium({
	github: {
		acme: {
			user: 'acme',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
			repos: ['service-*'],
			maxPages: 5,
			content: {
				package: {
					input: 'package.json',
					schema: z => z.object({ name: z.string(), version: z.string() }).passthrough(),
				},
				changelog: 'CHANGELOG.md',
			},
			hook: {
				onContent: ({ content }) => content,
				afterRepo: ({ data }) => ({ ...data, id: `acme/${data.id}` }),
			},
		},
	},
	config: { timeout: 20_000, retries: 3 },
})

const result = await collectium.get()
```

Use `collectium.github.filter('acme').by('date-desc', { dateKey: 'updatedAt', stringKey: 'id', numKey: 'stargazers' })` to sort repositories.

## Standard REST API

```ts
// server.ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium(setGithubPreset({ user: 'acme', userType: 'org', token: process.env.GITHUB_TOKEN }))

export const app = createApp({ collectium })
```

```ts
// index.ts
import { server } from '@backan/server'
import { app } from './server'

server({ app, port: 1312 })
```

## Local JSON API

```ts
import { createLocalApp } from '@collectium/api/local'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({ github: { acme: { user: 'acme', token: process.env.GITHUB_TOKEN } } })

export default createLocalApp({
	collectium,
	opts: { path: './build/data.json', loop: 300_000 },
})
```

## SQLite API

```ts
import { createSqliteApp } from '@collectium/api/sqlite'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({ github: { acme: { user: 'acme', token: process.env.GITHUB_TOKEN } } })

export default createSqliteApp({
	collectium,
	opts: { path: './build/data.db', loop: 300_000 },
})
```

Requires Node `22+` for `node:sqlite`.

## Validate local files in CI

```ts
// .dovenv/scripts/check.ts
import { Checker } from '@collectium/check'
import config from '../collectium.config'

const checker = new Checker(config)
await checker.run('acme', { cwd: process.cwd() })
```

Or via CLI:

```bash
pnpm collectium --config ./collectium.config.ts check acme --cwd .
```

## Build schemas, OpenAPI and binaries

```ts
import build from '@collectium/builder'
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'

const collectium = new Collectium({ github: { acme: { user: 'acme' } } })
const app = createApp({ collectium })

await build({
	output: './build',
	schema: { input: collectium },
	api: { input: app, opts: { schema: true, dts: true, md: true } },
})
```

## NPM package metadata and downloads

```ts
// collectium.config.ts
import setNpmPreset from '@collectium/preset-npm'

export default setNpmPreset({
	users: ['pigeonposse'],
	scopes: ['collectium'],
	packages: ['collectium'],
	period: 'last-month',
	includeSeries: true,
})
```

Combine GitHub and NPM presets in a single Collectium configuration:

```ts
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const github = setGithubPreset({ user: 'pigeonposse', userType: 'org' })

export default setNpmPreset(
	{ packages: ['collectium'], period: 'last-week' },
	{ github: github.github, config: github.config },
)
```

Expose it through the API (`GET /custom`):

```ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setNpmPreset from '@collectium/preset-npm'

const collectium = new Collectium(setNpmPreset({ packages: ['collectium'] }))
export default createApp({ collectium })
```

## GitHub Actions with secrets

```yaml
name: Collect data

on:
    workflow_dispatch:

permissions:
    contents: read

jobs:
    collect:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v4
            - uses: pnpm/action-setup@v4
            - uses: actions/setup-node@v4
              with:
                  node-version: 24
                  cache: pnpm
            - run: pnpm install --frozen-lockfile
            - run: pnpm collectium --config ./collectium.config.ts run --output data.json
              env:
                  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

Prefer the automatically provided `GITHUB_TOKEN` for public data and a dedicated fine-grained secret (for example `COLLECTIUM_GH_TOKEN`) for private repositories. Never expose secrets in config files or logs. See [Security & dependencies](/guide/security).
