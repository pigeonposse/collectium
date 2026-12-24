# What is `collectium`?

![banner](/banner.png)

**Collectium** turns repositories, package registries, container registries and any HTTP endpoint into structured, validated data that can be consumed as a library, a CLI or a REST API. It is built on a small provider-agnostic core plus reusable presets.

- **Typed by default:** everything is validated with [Zod](https://zod.dev) schemas.
- **Composable presets:** GitHub, npm, Docker Hub, Packagist, PyPI, crates.io and WordPress, or your own `PresetDefinition`.
- **Small core:** `@collectium/core` only runs presets; provider clients and parsers live in each preset.
- **Multiple outputs:** JSON data, JSON Schema files, OpenAPI REST API, local JSON/SQLite storage and downloadable binaries.
- **Built with `dovenv`:** documentation, assets, releases and workspace checks are driven by the Dovenv monorepo theme.

## Packages

| Package                               | Path                               | Description                                                                                                                              |
| ------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `@collectium/core`                    | `packages/core`                    | Provider-agnostic orchestrator, preset contract, custom URL collector, shared fetch/Zod/sort helpers.                                    |
| `@collectium/api`                     | `packages/api`                     | REST API apps using [Backan](https://backan.pigeonposse.com).                                                                            |
| `@collectium/builder`                 | `packages/builder`                 | Build JSON Schemas, OpenAPI definitions and binaries.                                                                                    |
| `@collectium/mcp`                     | `packages/mcp`                     | MCP server (stdio/HTTP/SSE) for LLM clients.                                                                                             |
| `@collectium/check`                   | `packages/check`                   | Validate local files against preset content schemas.                                                                                     |
| `@collectium/cli`                     | `packages/cli`                     | Command line interface (`collectium` binary) built with Clippium and the colored/default presets.                                        |
| `collectium`                          | `packages/lib`                     | Umbrella package: re-exports core/check and ships the CLI.                                                                               |
| `@collectium/preset-github`           | `packages/preset/github`           | GitHub repositories, users, files, releases, filters and config schema.                                                                  |
| `@collectium/preset-gitea`            | `packages/preset/gitea`            | Gitea repositories, files, releases, filters and config schema.                                                                          |
| `@collectium/preset-npm`              | `packages/preset/npm`              | npm metadata, downloads, series and aggregates.                                                                                          |
| `@collectium/preset-dockerhub`        | `packages/preset/dockerhub`        | Docker Hub repositories, tags, pulls and stars.                                                                                          |
| `@collectium/preset-packagist`        | `packages/preset/packagist`        | Packagist/Composer metadata and downloads.                                                                                               |
| `@collectium/preset-pypi`             | `packages/preset/pypi`             | PyPI metadata and pypistats downloads.                                                                                                   |
| `@collectium/preset-crates`           | `packages/preset/crates`           | crates.io metadata and downloads.                                                                                                        |
| `@collectium/preset-wordpress`        | `packages/preset/wordpress`        | WordPress.org plugins, themes and authors.                                                                                               |
| `@collectium/preset-browser-stores`   | `packages/preset/browser-stores`   | Browser extension metadata, users, downloads, ratings and release history across Firefox, Safari, Chrome, Edge and Opera stores.         |
| `@collectium/preset-ide-marketplaces` | `packages/preset/ide-marketplaces` | IDE extension metadata, installs, downloads, ratings and release history across VS Code Marketplace, Open VSX and JetBrains Marketplace. |

## Requirements

- **Node.js** `>=20` (Node `22+` is required for the SQLite API adapter because it uses `node:sqlite`).
- **pnpm** `>=10` (the repository pins `pnpm@12.16.1` through `packageManager`).
- A **GitHub token** when collecting private data or when you want to avoid strict anonymous rate limits.

## Quick start

### 1. Install

```bash
pnpm add collectium @collectium/preset-github
# or granular packages
pnpm add @collectium/core @collectium/preset-github @collectium/preset-npm
```

### 2. Create a configuration file

Create `collectium.config.ts` (or `.js`/`.mjs`/`.cjs`) in your project root:

```ts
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
			token: process.env.GITHUB_TOKEN,
			repos: ['collectium'],
			configPath: ['.pigeonposse'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})
```

### 3. Run it

```bash
# Print collected data
pnpm collectium --config ./collectium.config.ts run

# Write collected data to JSON
pnpm collectium --config ./collectium.config.ts run --output ./data.json

# Validate files in a directory
pnpm collectium --config ./collectium.config.ts check github --cwd .

# Print the resolved configuration
pnpm collectium --config ./collectium.config.ts config
```

Or use it programmatically:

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
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.github, { depth: Infinity })
```

## How it works

```text
Collectium options
├── preset{} ──► provider presets ──► normalized data + Zod schemas
│     ├── github    → GitHub REST/GraphQL (native fetch)
│     ├── gitea     → Gitea REST API v1 (native fetch)
│     ├── npm       → registry.npmjs.org + api.npmjs.org
│     ├── dockerhub → hub.docker.com/v2
│     ├── packagist → repo.packagist.org + packagist.org
│     ├── pypi      → pypi.org + pypistats.org
│     ├── crates    → crates.io/api/v1
│     ├── wordpress → api.wordpress.org
│     └── <custom>  → your PresetDefinition
├── custom{} ──► one-off HTTP fetchers / async callbacks
└── config{} ──► runtime behaviour (timeout, retries, cache, debug, skipError, skipWarn)
        │
        ├──► CLI (`collectium run --output data.json`)
        ├──► REST API (`@collectium/api` + Backan)
        ├──► Schema files (`@collectium/builder` → JSON Schema/OpenAPI)
        └──► Validation (`@collectium/check` against local files)
```

Core orchestrates every preset under the key you choose and returns:

```ts
{
	preset: {
		github: { repos, user, rate },
		npm: { packages, aggregates, errors },
		// ...
	},
	custom: { /* ... */ },
	timeout: 123,
}
```

HTTP requests use shared timeout + retry support (`config.timeout`, `config.retries`, `config.retryDelay`), optional in-memory caching (`config.cacheTtl`) and per-preset concurrency controls where applicable. The core package only depends on `zod`; provider dependencies (YAML/TOML parsers for GitHub files, etc.) live in their presets.

## Documentation

- [Presets](/guide/presets): architecture, preset contract and how to create your own.
- [Migration to 1.0](/guide/migration): breaking changes from the 0.x embedded GitHub API.
- [Core](/guide/core): `Collectium`, preset contract, custom collectors and configuration.
- [GitHub preset](/guide/preset/github): repositories, filters, branches, hooks and config schema.
- [Gitea preset](/guide/preset/gitea): repositories, filters, branches, hooks and config schema for Gitea.
- [MCP server](/guide/mcp): expose presets, schemas, docs and cache to LLM clients (Claude, Cursor, ...).
- [NPM preset](/guide/preset/npm): registry metadata, downloads, series and aggregates.
- [Docker Hub preset](/guide/preset/dockerhub), [Packagist preset](/guide/preset/packagist), [PyPI preset](/guide/preset/pypi), [crates.io preset](/guide/preset/crates), [WordPress preset](/guide/preset/wordpress).
- [Check](/guide/check): validate local repository files against content schemas.
- [CLI](/guide/cli): commands, flags and configuration resolution.
- [Library](/guide/lib): `collectium` umbrella package.
- [API](/guide/api): standard, local JSON and SQLite REST servers.
- [Builder](/guide/builder): JSON Schema, OpenAPI and binary generation.
- [Development with Dovenv](/guide/development): monorepo workflow, docs generation, lint/format and releases.
- [Security & dependencies](/guide/security): supply-chain policy, audit and Dependabot.
- [Examples & recipes](/guide/examples): copy-paste recipes for every preset, adapter and workflow.
- [Contributing](/guide/contributing): conventions and pull request checklist.

## Development

This repository is a **pnpm monorepo** configured through **`dovenv`**. The most common commands are:

```bash
pnpm install --frozen-lockfile   # reproducible install
pnpm dev                         # documentation dev server (alias of dev:docs)
pnpm build                       # build every workspace package (presets sequentially)
pnpm typecheck                   # tsc --noEmit across every package
pnpm test                        # workspace checks + package unit tests
pnpm lint                        # oxlint
pnpm format:check                # prettier --check
pnpm test:coverage               # tests with minimum coverage thresholds
pnpm docs:links                  # validate internal documentation links
pnpm verify                      # typecheck + build + test + lint + format + audit
pnpm predocs                     # regenerate docs from sources with dovenv predocs
pnpm build-docs                  # predocs + VitePress build
```

See [Development with Dovenv](/guide/development) for the full workflow and details about documentation sources.
