# Examples & recipes

Practical examples for every Collectium preset, adapter and workflow. Use `GITHUB_TOKEN` for private repositories and to avoid low anonymous rate limits on GitHub.

## GitHub organization metadata

```ts
// collectium.config.ts
import { defineConfig } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

export default defineConfig({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			repos: ['*', '!.github'],
			token: process.env.GITHUB_TOKEN,
			configPath: ['.pigeonposse.yml', '.dovenv/pigeonposse.yml'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})
```

Run it:

```bash
pnpm collectium --config ./collectium.config.ts run --output ./data.json
```

## GitHub user with filters and repository hooks

```ts
import { defineConfig } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

export default defineConfig({
	preset: {
		github: setGithubPreset({
			user: 'angelespejo',
			userType: 'user',
			repoSource: 'user',
			visibility: 'public',
			repos: ['collectium', 'bepp', 'wordpress-*'],
			includeForks: false,
			includeArchived: false,
			includeUser: false,
			includePinned: false,
			includeRateLimit: false,
			releases: 'no-assets',
			branchMode: 'repository',
			token: process.env.GITHUB_TOKEN,
			excludeRepos: ['angelespejo/private-sandbox'],
			content: {
				config: false,
				package: true,
				readme: true,
				logo: true,
			},
			hook: {
				filterRepo: ({ repo }) => repo.stargazers > 0,
				onContent: ({ content, id }) => (id === 'package' ? content : content),
				afterRepo: ({ data }) => ({ ...data, id: data.id }),
			},
		}),
	},
	config: { timeout: 20_000, retries: 3, skipError: true, skipWarn: true },
})
```

`repoSource: 'org'` lists `/orgs/{org}/repos`; `'user'` lists `/users/{user}/repos`; `'authenticated'` lists `/user/repos`; `'auto'` chooses authenticated when a token exists and public user otherwise.

Filtered repositories are discarded **before** requesting contents or releases. `hook.afterRepo` may return `false` to discard a repository after collection.

## GitHub loose config and custom schema

```ts
import setGithubPreset from '@collectium/preset-github'

const loose = setGithubPreset({
	user: 'acme',
	userType: 'org',
	configPath: ['.acme.yml'],
	configMode: 'loose',
	content: {
		contributing: false,
		support: false,
		codeOfConduct: false,
	},
	contentInputs: {
		logo: ['docs/logo.webp', 'docs/logo.png'],
		banner: ['docs/banner.webp', 'docs/banner.png'],
	},
})
```

Loose mode accepts `web` as an object or array, `type` as string or string array, string licenses, relative logo/banner paths and extra fields. For a fully custom schema:

```ts
import setGithubPreset from '@collectium/preset-github'
import { z as zod } from 'zod'

const custom = setGithubPreset({
	user: 'acme',
	configSchema: z => z.object({ web: z.record(z.string(), z.any()) }).passthrough(),
})
```

## Multiple GitHub presets

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			contributor: 'angelespejo',
		}),
		personal: setGithubPreset({
			user: 'angelespejo',
			userType: 'user',
			repoSource: 'user',
			visibility: 'public',
		}),
	},
})

const { preset } = await collectium.get()
```

## Gitea repositories

```ts
import { defineConfig } from '@collectium/core'
import setGiteaPreset from '@collectium/preset-gitea'

export default defineConfig({
	preset: {
		gitea: setGiteaPreset({
			url: 'https://gitea.example.com',
			user: 'acme',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			repos: ['collectium'],
			token: process.env.GITEA_TOKEN,
			configMode: 'loose',
		}),
	},
	config: { skipError: true, skipWarn: true },
})
```

## Expose Collectium through MCP

```ts
// collectium.mcp.config.ts
import { defineMcpConfig } from '@collectium/mcp'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

export default defineMcpConfig({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
		npm: setNpmPreset({ packages: ['collectium'] }),
	},
	config: { skipError: true, skipWarn: true },
	mcp: {
		docsDir: './docs',
		schemasDir: './build',
		cache: { local: './build/data.json' },
		checkRoots: ['.'],
	},
})
```

```bash
# Stdio for local LLM clients
npx @collectium/mcp --config ./collectium.mcp.config.ts

# Streamable HTTP protected by a token
COLLECTIUM_MCP_AUTH_TOKEN=change-me npx @collectium/mcp --transport http --port 3000
```

## Custom URLs with schemas, callbacks and caching

```ts
import { Collectium } from '@collectium/core'
import { z } from '@collectium/core'

const collectium = new Collectium({
	custom: {
		status: {
			url: 'https://example.test/status.json',
			schema: zod => zod.object({ ok: zod.boolean(), version: zod.string() }),
		},
		computed: {
			get: async ({ config }) => ({ cacheTtl: config.cacheTtl ?? 0, ok: true }),
			schema: zod => zod.object({ cacheTtl: zod.number(), ok: zod.boolean() }),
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

## NPM package metadata and downloads

```ts
// collectium.config.ts
import { defineConfig } from '@collectium/core'
import setNpmPreset from '@collectium/preset-npm'

export default defineConfig({
	preset: {
		npm: setNpmPreset({
			users: ['pigeonposse'],
			scopes: ['collectium'],
			packages: ['collectium'],
			period: 'last-month',
			includeSeries: true,
			includeTotals: true,
		}),
	},
	config: { skipError: true, skipWarn: true },
})
```

## Docker Hub repositories and tags

```ts
import setDockerHubPreset from '@collectium/preset-dockerhub'

const dockerhub = setDockerHubPreset({
	namespaces: ['pigeonposse'],
	repositories: ['library/nginx'],
	includeTags: true,
	maxTags: 10,
})
```

## Packagist, PyPI, crates.io and WordPress

```ts
import setCratesPreset from '@collectium/preset-crates'
import setPackagistPreset from '@collectium/preset-packagist'
import setPyPiPreset from '@collectium/preset-pypi'
import setWordPressPreset from '@collectium/preset-wordpress'

export const presets = {
	packagist: setPackagistPreset({
		packages: ['pigeonposse/collectium'],
		search: ['pigeonposse'],
	}),
	pypi: setPyPiPreset({
		packages: ['requests'],
		includeDownloads: true,
	}),
	crates: setCratesPreset({
		crates: ['serde'],
	}),
	wordpress: setWordPressPreset({
		plugins: ['woocommerce'],
		themes: ['twentytwentyfour'],
		authors: ['pigeonposse'],
	}),
}
```

## Combine GitHub, npm, Docker Hub and WordPress

```ts
import { Collectium } from '@collectium/core'
import setDockerHubPreset from '@collectium/preset-dockerhub'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'
import setWordPressPreset from '@collectium/preset-wordpress'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			token: process.env.GITHUB_TOKEN,
		}),
		npm: setNpmPreset({
			users: ['pigeonposse'],
			scopes: ['collectium'],
			packages: ['collectium'],
			period: 'last-week',
		}),
		dockerhub: setDockerHubPreset({
			namespaces: ['pigeonposse'],
			includeTags: true,
		}),
		wordpress: setWordPressPreset({
			plugins: ['woocommerce'],
			authors: ['pigeonposse'],
		}),
	},
	config: {
		cacheTtl: 300_000,
		skipError: true,
		skipWarn: true,
	},
})

const data = await collectium.get()
console.dir(data.preset, { depth: 4 })
```

## Browser extension stores

```ts
import { Collectium } from '@collectium/core'
import setBrowserStoresPreset from '@collectium/preset-browser-stores'

const collectium = new Collectium({
	preset: {
		browser: setBrowserStoresPreset({
			extensions: [
				{ store: 'firefox', id: 'ublock-origin' },
				{ store: 'chrome', id: 'ddkjiahejlhfcafbddmgiahcphecmpfh' },
				{ store: 'edge', id: 'odfafepnkmbhccpbejgmiehpchacaeak' },
				{ store: 'safari', id: '1402042596' },
				{ store: 'opera', id: 'ublock' },
			],
			concurrency: 4,
			includeSeries: true,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
		cacheTtl: 600_000,
	},
})

const { preset } = await collectium.get()
console.dir(preset.browser, { depth: 6 })
```

Keep `users` and `downloads` separate: stores expose different metrics and precision (`downloadsKind`). Firefox AMO and Safari use public APIs; Chrome, Edge and Opera are best-effort HTML adapters and can break if page layouts change. Registering the preset in `Collectium` exposes it through `@collectium/api` (`/preset/browser`) and `@collectium/mcp` automatically.

## IDE marketplaces

```ts
import { Collectium } from '@collectium/core'
import setIdeMarketplacesPreset from '@collectium/preset-ide-marketplaces'

const collectium = new Collectium({
	preset: {
		ide: setIdeMarketplacesPreset({
			extensions: [
				{ store: 'vscode', id: 'ms-python.python' },
				{ store: 'openvsx', id: 'ms-python.python' },
				{ store: 'jetbrains', id: '164' },
			],
			concurrency: 4,
			includeSeries: true,
			seriesLimit: 25,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
		cacheTtl: 600_000,
	},
})

const { preset } = await collectium.get()
console.dir(preset.ide, { depth: 6 })
```

`installs` is an install counter reported by the marketplace, not a count of unique users, and is kept separate from `downloads` and `downloadsKind`. Open VSX uses its documented REST API; JetBrains Marketplace accepts numeric plugin ids or `xmlId`; the VS Code Marketplace gallery `extensionquery` endpoint is best-effort and can change, so cache aggressively. Registering the preset in `Collectium` exposes it through `@collectium/api` (`/preset/ide`) and `@collectium/mcp` automatically.

## Standard REST API

```ts
// server.ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'acme',
			userType: 'org',
			repoSource: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
	},
	config: { skipError: true, skipWarn: true },
})

export const app = createApp({ collectium })
```

Available routes: `GET /all`, `GET /preset/github`, `GET /custom`.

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
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'acme', token: process.env.GITHUB_TOKEN }),
	},
})

export default createLocalApp({
	collectium,
	opts: { path: './build/data.json', loop: 300_000 },
})
```

## SQLite API

```ts
import { createSqliteApp } from '@collectium/api/sqlite'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'acme', token: process.env.GITHUB_TOKEN }),
	},
})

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
await checker.run('github', { cwd: process.cwd() })
```

Or via CLI:

```bash
pnpm collectium --config ./collectium.config.ts check github --cwd .
```

## Build schemas, OpenAPI and binaries

```ts
import build from '@collectium/builder'
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'acme' }),
	},
})

const app = createApp({ collectium })

await build({
	output: './build',
	schema: { input: collectium },
	api: { input: app, opts: { schema: true, dts: true, md: true } },
	bin: { input: './build/server.mjs' },
})
```

## Sort collected repositories

```ts
import { Sort } from '@collectium/core'

const { preset } = await collectium.get()
const sorted = new Sort(preset.github.repos).by('number-max', {
	dateKey: 'updatedAt',
	numKey: 'stargazers',
	stringKey: 'id',
})
```

## GitHub Actions with secrets

```yaml
name: Collectium

on:
    workflow_dispatch:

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
            - run: pnpm collectium --config ./collectium.config.ts run --output ./data.json
              env:
                  GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
