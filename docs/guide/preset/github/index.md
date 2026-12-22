# `@collectium/preset-github`

GitHub preset for Collectium. It owns the GitHub REST/GraphQL client (built on native `fetch`, without Octokit), repository discovery and filters, file contents, releases, profile metadata and the repository configuration schema.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-github
```

## Usage

```ts
// collectium.config.ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			repos: ['collectium', 'wordpress-*', '!.github'],
			includeForks: false,
			includeArchived: false,
			includePinned: false,
			includeRateLimit: false,
			token: process.env.GITHUB_TOKEN,
			releases: 'no-assets',
			concurrency: 1,
			configPath: ['.pigeonposse.yml', '.dovenv/pigeonposse.yml'],
			configMode: 'loose',
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

const data = await collectium.get()
console.dir(data.preset.github, { depth: 6 })
```

Run it with the CLI:

```bash
pnpm collectium --config ./collectium.config.ts run --output ./data.json
```

The key in `preset` (`github` above) is the output key. Run multiple targets under different keys:

```ts
const collectium = new Collectium({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org', repoSource: 'org' }),
		personal: setGithubPreset({ user: 'angelespejo', userType: 'user', repoSource: 'user' }),
	},
})
```

## Result

```ts
{
	repos: RepoRes,
	user?: UserRes,
	rate: GitHubRateLimit | false
}
```

### `RepoRes` item

| Field                                                                       | Description                                  |
| --------------------------------------------------------------------------- | -------------------------------------------- |
| `id`                                                                        | Repository name.                             |
| `fullName`                                                                  | `owner/name` identifier.                     |
| `owner`                                                                     | Repository owner login.                      |
| `url`                                                                       | GitHub HTML URL.                             |
| `desc`, `homepage`                                                          | Description and homepage.                    |
| `isPrivate`, `isArchived`, `isDisabled`, `isFork`, `isTemplate`, `isPinned` | Repository flags.                            |
| `stargazers`, `watchers`, `forks`, `issues`, `size`                         | Numeric metadata.                            |
| `language`, `tags`                                                          | Primary language and repository topics.      |
| `createdAt`, `updatedAt`, `pushedAt`                                        | Repository timestamps.                       |
| `defaultBranch`                                                             | Default branch from GitHub.                  |
| `license`                                                                   | `{ key?, name?, url? }`.                     |
| `content`                                                                   | Requested file contents keyed by content ID. |
| `releases`                                                                  | Release list when `releases` is enabled.     |

### `UserRes`

Profile fields (`id`, `avatar`, `publicRepos`, `followers`, `blog`, `email`, `name`, `description`) plus optional `social`, `funding` and `teams` when enabled.

`rate` is `{ limit, remaining, reset, used }` or `false` when `includeRateLimit: false` or the request fails.

## Options

### Discovery and filtering

| Option            | Default     | Description                                                                                                                                                                          |
| ----------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `user`            | —           | GitHub user or organization login.                                                                                                                                                   |
| `userType`        | `'user'`    | `'user'` or `'org'`.                                                                                                                                                                 |
| `token`           | `undefined` | GitHub token. Recommended for rate limits, GraphQL and private data.                                                                                                                 |
| `repoSource`      | `'auto'`    | `'auto'` (authenticated when token exists, otherwise public user), `'authenticated'` (`GET /user/repos`), `'user'` (`GET /users/{user}/repos`) or `'org'` (`GET /orgs/{org}/repos`). |
| `visibility`      | `'all'`     | `'public'` requests public repos and defensively filters private ones.                                                                                                               |
| `repos`           | `['*']`     | Glob patterns for repository names. Supports exclusions with `!`.                                                                                                                    |
| `maxPages`        | `10`        | Max pages of 100 repositories fetched.                                                                                                                                               |
| `concurrency`     | `4`         | Max repositories processed in parallel. Use `1` to serialize all per-repository requests and avoid GitHub secondary rate limits.                                                     |
| `includeForks`    | `true`      | Include fork repositories.                                                                                                                                                           |
| `includeArchived` | `true`      | Include archived repositories.                                                                                                                                                       |
| `includeDisabled` | `true`      | Include disabled repositories.                                                                                                                                                       |
| `excludeRepos`    | `[]`        | Exclude repositories by `owner/name`.                                                                                                                                                |
| `contributor`     | `undefined` | Only include repositories where this login appears in contributors. Checked before content/releases are requested.                                                                   |

### Branches and content

| Option          | Default                           | Description                                                                                                                                                                                                                          |
| --------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `branch`        | `'main'`                          | Fixed branch used when `branchMode: 'fixed'`.                                                                                                                                                                                        |
| `branchMode`    | `'fixed'`                         | `'fixed'` uses `branch`; `'repository'` uses each repository's `default_branch`.                                                                                                                                                     |
| `releases`      | `false`                           | `true`, `false` or `'no-assets'`.                                                                                                                                                                                                    |
| `content`       | all enabled                       | Toggle files fetched from each repository.                                                                                                                                                                                           |
| `contentInputs` | defaults                          | Override candidate paths for a content key.                                                                                                                                                                                          |
| `configPath`    | `['.<user>.yml', '.<user>.yaml']` | Config file paths. Exact paths with `.yml`/`.yaml` are respected; extensionless paths try both.                                                                                                                                      |
| `customType`    | `[]`                              | Extra allowed project types for the config schema.                                                                                                                                                                                   |
| `configMode`    | `'strict'`                        | `'strict'` rejects unknown fields and unknown `status` values; `'loose'` accepts extra fields, `web` arrays, string `type`, string `license`, any `status` string (default `'active'`), relative logo/banner paths and extra fields. |
| `configSchema`  | default                           | Completely custom Zod schema function for repository config files.                                                                                                                                                                   |

Content keys: `config`, `package`, `readme`, `composer`, `security`, `contributing`, `support`, `codeOfConduct`, `logo`, `banner`.

Image files (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.avif`, `.svg`, `.ico`, `.bmp`, case-insensitive) are not parsed as JSON/YAML/TOML. They return the raw GitHub URL in both `content` and `url`, and custom `onContent` hooks can transform that URL.

```ts
setGithubPreset({
	user: 'acme',
	concurrency: 1, // serialize repository requests to avoid secondary rate limits
	content: {
		readme: false,
		logo: false,
		package: true,
	},
	contentInputs: {
		banner: ['docs/banner.webp', 'docs/banner.png'],
	},
})
```

Default inputs:

| Key             | Default path(s)                               |
| --------------- | --------------------------------------------- |
| `config`        | `configPath` or `.<user>.yml`, `.<user>.yaml` |
| `package`       | `package.json`                                |
| `readme`        | `README.md`                                   |
| `composer`      | `composer.json`                               |
| `security`      | `SECURITY.md`                                 |
| `contributing`  | `CONTRIBUTING.md`                             |
| `support`       | `SUPPORT.md`                                  |
| `codeOfConduct` | `CODE_OF_CONDUCT.md`                          |
| `logo`          | `docs/public/logo.png`, `docs/logo.png`       |
| `banner`        | `docs/public/banner.png`, `docs/banner.png`   |

When no `config` file is found, the preset derives a `web` config entry from `package.json`/`composer.json` `extra` fields (`productName`, `type`, `docsURL`, `libraryURL`, `containerURL`, `dockerhubURL`, etc.). Set `extra.config: false` in the package manifest to skip this derivation.

### Optional requests

| Option             | Default | Description                                                                                              |
| ------------------ | ------- | -------------------------------------------------------------------------------------------------------- |
| `includeUser`      | `true`  | Fetch profile metadata. When `false`, `user` is omitted and profile/social/funding/teams are not called. |
| `includeSocial`    | `true`  | Fetch `social_accounts`.                                                                                 |
| `includeFunding`   | `true`  | Fetch `FUNDING.yml` through GraphQL.                                                                     |
| `includeTeams`     | `true`  | Fetch organization teams and members (avoids N+1 calls when `false`).                                    |
| `includePinned`    | `true`  | Fetch pinned repositories through GraphQL.                                                               |
| `includeRateLimit` | `true`  | Fetch `/rate_limit`.                                                                                     |

Disable everything not needed to reduce API usage and latency:

```ts
setGithubPreset({
	user: 'acme',
	userType: 'org',
	repoSource: 'org',
	includeSocial: false,
	includeFunding: false,
	includeTeams: false,
	includePinned: false,
	includeRateLimit: false,
})
```

### Hooks

| Hook                                               | Description                                                                                                     |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `hook.filterRepo({ repo, opts })`                  | Runs after metadata/filters and **before** content/releases requests. Return `false` to discard the repository. |
| `hook.onContent({ id, path, url, content, opts })` | Transforms each file content after parsing. Return a value to replace it.                                       |
| `hook.afterRepo({ data, opts })`                   | Runs after content/releases. Return a modified repo object or `false` to discard it.                            |

Hooks provided to the preset are composed with the preset's built-in hooks (config derivation and image URL handling).

```ts
setGithubPreset({
	user: 'pigeonposse',
	userType: 'org',
	hook: {
		filterRepo: ({ repo }) => repo.stargazers > 0,
		onContent: ({ content, id }) => {
			if (id === 'package' && content && typeof content === 'object') return content
			return content
		},
		afterRepo: ({ data }) => ({
			...data,
			tags: [...(data.tags || []), 'github'],
		}),
	},
})
```

### Sorting helper

The preset also exports the low-level `GitHub` class and core exports the generic `Sort` helper:

```ts
import { Sort } from '@collectium/core'

const sorted = new Sort(result.preset.github.repos).by('number-max', {
	dateKey: 'updatedAt',
	numKey: 'stargazers',
	stringKey: 'id',
})
```

## Migrating from Collectium 0.x

Before 1.0 GitHub was embedded in `@collectium/core`:

```ts
// 0.x
new Collectium({
	github: {
		acme: { user: 'acme', userType: 'org', token: process.env.GITHUB_TOKEN },
	},
})
```

In 1.x install the preset and register it under `preset`:

```ts
// 1.x
import setGithubPreset from '@collectium/preset-github'

new Collectium({
	preset: {
		github: setGithubPreset({ user: 'acme', userType: 'org', token: process.env.GITHUB_TOKEN }),
	},
})
```

- Result: `result.github.data.acme.repo` → `result.preset.github.repos`.
- User: `result.github.data.acme.user` → `result.preset.github.user`.
- Rate: `result.github.rate` → `result.preset.github.rate`.
- Global options such as `config` are passed at the `Collectium` level (`new Collectium({ preset, config })`), not inside `setGithubPreset`.
- `configPath` accepts exact paths; `content` now selects which files to fetch (`contributing` and `codeOfConduct` replace the previous internal keys).

See the [migration guide](/guide/migration) and [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-github)
