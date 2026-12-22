# Migration to Collectium 1.0

Collectium 1.0 makes the core provider-agnostic. GitHub is now a preset (`@collectium/preset-github`) instead of being embedded in `@collectium/core`, and presets are registered under `preset`.

## Installation

Before:

```bash
pnpm add @collectium/core
```

After:

```bash
pnpm add @collectium/core @collectium/preset-github
# add other providers as needed
pnpm add @collectium/preset-npm
```

## Basic GitHub configuration

Before (0.x):

```ts
import { Collectium } from '@collectium/core'

const collectium = new Collectium({
	github: {
		acme: {
			user: 'acme',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		},
	},
	config: { skipError: true, skipWarn: true },
})
```

After (1.x):

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'acme',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
	},
	config: { skipError: true, skipWarn: true },
})
```

`setGithubPreset` no longer accepts a second `opts` argument. Global configuration (`config`, other presets) belongs to `Collectium`.

## Result shape

Before:

```ts
const data = await collectium.get()

data.github?.data.acme.repo
data.github?.data.acme.user
data.github?.rate
data.custom
```

After:

```ts
const data = await collectium.get()

data.preset?.github.repos
data.preset?.github.user
data.preset?.github.rate
data.custom
```

The key `github` is simply the key chosen inside `preset`; use `personal` or any other key to run multiple GitHub presets.

## Configuration files and CLI

Before:

```ts
// collectium.config.ts
import setGithubPreset from '@collectium/preset-github'

export default setGithubPreset({
	user: 'pigeonposse',
	userType: 'org',
})
```

After:

```ts
// collectium.config.ts
import { defineConfig } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

export default defineConfig({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})
```

```bash
# check command now receives the preset ID
pnpm collectium --config ./collectium.config.ts check github --cwd .
```

## NPM preset

Before:

```ts
new Collectium(
	setNpmPreset({
		packages: ['collectium'],
	}),
)

// result: data.custom.npm
```

After:

```ts
new Collectium({
	preset: {
		npm: setNpmPreset({
			packages: ['collectium'],
		}),
	},
})

// result: data.preset.npm
```

`id` was removed from the preset options; the key inside `preset` identifies the result.

## REST API

Before:

```text
GET /all
GET /github
GET /custom
```

After:

```text
GET /all
GET /preset/github
GET /preset/npm
GET /custom
```

`GET /preset/:id` exists only for configured presets. Update clients that called `/github` to `/preset/github` (for example).

## Checker and Builder

- `Checker.run(id)` now receives the **preset ID** (for example `github`), and the configuration object must contain `preset.github: setGithubPreset(...)`. There is no top-level `github` option. Content schemas come from the preset definition (`content({ config })`).
- `buildSchema` iterates over every configured preset that exposes content. With one content preset it writes `<key>.json`; with multiple presets it writes `<preset>/<key>.json`.

## GitHub preset changes

- `RepoRes` adds `fullName`, `owner` and `pushedAt`.
- New options: `repoSource`, `visibility`, `includeForks`, `includeArchived`, `includeDisabled`, `excludeRepos`, `contributor`, `branchMode`, `includeUser`, `includeSocial`, `includeFunding`, `includeTeams`, `includePinned`, `includeRateLimit`.
- New hooks: `filterRepo` (runs before contents/releases); `afterRepo` may return `false` to discard a repository.
- `configPath` respects explicit `.yml`/`.yaml` paths; extensionless paths try both.
- New preset options: `configMode: 'strict' | 'loose'`, `configSchema`, `content` toggles and `contentInputs`.
- Content keys are `config`, `package`, `readme`, `composer`, `security`, `contributing`, `support`, `codeOfConduct`, `logo`, `banner` (replacing the old `contributting` and `code-of-conduct` keys).
- GitHub content is parsed as JSON, YAML or TOML by the preset. Core `custom` responses are parsed as JSON; plain text is returned unchanged.
- Octokit was removed: the preset uses native `fetch` with Collectium's retry/timeout logic and a small internal repository pattern matcher.

## Removed exports

The following are no longer exported by `@collectium/core`; import them from `@collectium/preset-github`:

- `GitHub`, `GitHubOpts`, `RepoRes`, `UserRes`, GitHub config schema/types.

Other core exports (`Collectium`, `Sort`, `fetchWithRetry`, Zod helpers, `TypedError`, etc.) remain available.

## New presets in 1.0

- `@collectium/preset-dockerhub`
- `@collectium/preset-packagist`
- `@collectium/preset-pypi`
- `@collectium/preset-crates`
- `@collectium/preset-wordpress`

See [Presets](/guide/presets) for the contract and [Examples](/guide/examples) for complete configurations.
