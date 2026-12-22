# What is `collectium`?

![banner](/banner.png)

**Collectium** turns repositories, configuration files and any HTTP endpoint into structured, validated data that can be consumed as a library, a CLI or a REST API. It was created for PigeonPosse projects, but the schema-first design works for any project that needs to gather metadata from GitHub and custom URLs.

- **Typed by default:** content is validated with [Zod](https://zod.dev) schemas.
- **Monorepo ready:** scan one repository, a list of repositories or all repositories of a user/organization.
- **Extensible:** add custom URLs/fetchers with your own schemas.
- **Multiple outputs:** JSON data, JSON Schema files, OpenAPI REST API, local JSON/SQLite storage and downloadable binaries.
- **Built with `dovenv`:** documentation, assets, releases and workspace checks are driven by the Dovenv monorepo theme.

## Packages

| Package                     | Path                     | Description                                                   |
| --------------------------- | ------------------------ | ------------------------------------------------------------- |
| `@collectium/core`          | `packages/core`          | Core collectors, schemas, hooks and types.                    |
| `@collectium/check`         | `packages/check`         | Validate local files against the configured schemas.          |
| `@collectium/cli`           | `packages/cli`           | Command line interface (`collectium` binary).                 |
| `collectium`                | `packages/lib`           | All-in-one package: re-exports core/check and ships the CLI.  |
| `@collectium/api`           | `packages/api`           | REST API apps using [Backan](https://backan.pigeonposse.com). |
| `@collectium/builder`       | `packages/builder`       | Build JSON Schemas, OpenAPI definitions and binaries.         |
| `@collectium/preset-github` | `packages/preset/github` | Opinionated preset for collecting GitHub repositories.        |
| `@collectium/preset-npm`    | `packages/preset/npm`    | Preset for collecting NPM metadata, downloads and aggregates. |

## Requirements

- **Node.js** `>=20` (Node `22+` is required for the SQLite API adapter because it uses `node:sqlite`).
- **pnpm** `>=10` (the repository pins `pnpm@12.16.1` through `packageManager`).
- A **GitHub token** when collecting private data or when you want to avoid strict anonymous rate limits.

## Quick start

### 1. Install

```bash
pnpm add collectium
# or granular packages
pnpm add @collectium/core @collectium/preset-github
```

### 2. Create a configuration file

Create `collectium.config.ts` (or `.js`/`.mjs`/`.cjs`) in your project root:

```ts
import setGithubPreset from '@collectium/preset-github'

export default setGithubPreset({
	user: 'pigeonposse',
	branch: 'main',
	userType: 'org',
	token: process.env.GITHUB_TOKEN,
	repos: ['collectium'],
	configPath: ['.pigeonposse'],
})
```

### 3. Run it

```bash
# Print collected data
pnpm collectium --config ./collectium.config.ts run

# Write collected data to JSON
pnpm collectium --config ./collectium.config.ts run --output ./data.json

# Validate files in a directory
pnpm collectium --config ./collectium.config.ts check pigeonposse --cwd .

# Print the resolved configuration
pnpm collectium --config ./collectium.config.ts config
```

Or use it programmatically:

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium(
	setGithubPreset({
		user: 'pigeonposse',
		branch: 'main',
		userType: 'org',
		token: process.env.GITHUB_TOKEN,
	}),
)

const data = await collectium.get()
console.dir(data, { depth: Infinity })
```

## How it works

```text
Collectium options
├── github{} ──► GitHub API (REST + GraphQL) ──► Zod-validated repo/user content
├── custom{} ──► HTTP fetchers ───────────────► Zod-validated custom content
└── config{} ──► runtime behaviour (debug, skipError, skipWarn)
        │
        ├──► CLI (`collectium run --output data.json`)
        ├──► REST API (`@collectium/api` + Backan)
        ├──► Schema files (`@collectium/builder` → JSON Schema/OpenAPI)
        └──► Validation (`@collectium/check` against local files)
```

Every collector receives options that describe **where** to fetch data and **how** to validate it. Schemas can be provided per content key, and hooks (`onContent`, `afterRepo`) allow transforming data before it is returned.

HTTP requests use timeout + retry support (`config.timeout`, `config.retries`, `config.retryDelay`), optional in-memory caching for custom URLs (`config.cacheTtl`) and paginated GitHub repository discovery (`github.<id>.maxPages`).

## Documentation

- [Core](/guide/core): `Collectium`, GitHub collectors, custom collectors and configuration.
- [GitHub preset](/guide/preset/github): ready-to-use GitHub organization/user preset.
- [NPM preset](/guide/preset/npm): collected registry metadata, downloads, series and aggregates.
- [Check](/guide/check): validate local repository files against schemas.
- [CLI](/guide/cli): commands, flags and configuration resolution.
- [Library](/guide/lib): `collectium` umbrella package.
- [API](/guide/api): standard, local JSON and SQLite REST servers.
- [Builder](/guide/builder): JSON Schema, OpenAPI and binary generation.
- [Development with Dovenv](/guide/development): monorepo workflow, docs generation, lint/format and releases.
- [Security & dependencies](/guide/security): supply-chain policy, audit and Dependabot.
- [Examples & recipes](/guide/examples): copy-paste recipes for every collector, adapter and workflow.
- [Contributing](/guide/contributing): conventions and pull request checklist.

## Development

This repository is a **pnpm monorepo** configured through **`dovenv`**. The most common commands are:

```bash
pnpm install --frozen-lockfile   # reproducible install (after the first install)
pnpm dev                         # documentation dev server (alias of dev:docs)
pnpm build                       # build every workspace package
pnpm typecheck                   # tsc --noEmit across every package
pnpm test                        # workspace checks + package unit tests
pnpm lint                        # oxlint
pnpm format:check                # prettier --check
pnpm test:coverage               # tests with minimum coverage thresholds
pnpm docs:links                  # validate internal documentation links
pnpm verify                      # typecheck + build + test + lint + format + audit
pnpm predocs                        # regenerate docs from sources with dovenv predocs
pnpm build-docs                  # predocs + VitePress build
```

See [Development with Dovenv](/guide/development) for the full workflow and details about documentation sources.
