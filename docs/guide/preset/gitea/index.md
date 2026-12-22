# `@collectium/preset-gitea`

Gitea preset for Collectium. It collects repositories, file contents, releases and profile metadata from any Gitea instance using the Gitea REST API v1 and native `fetch` (no SDK dependency).

## Installation

```bash
pnpm add @collectium/core @collectium/preset-gitea
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setGiteaPreset from '@collectium/preset-gitea'

const collectium = new Collectium({
	preset: {
		gitea: setGiteaPreset({
			url: 'https://gitea.example.com',
			user: 'acme',
			userType: 'org',
			repoSource: 'org',
			visibility: 'public',
			repos: ['collectium', 'docs-*'],
			includeForks: false,
			includeArchived: false,
			token: process.env.GITEA_TOKEN,
			releases: 'no-assets',
			configPath: ['.acme.yml', '.acme.yaml'],
			configMode: 'loose',
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

const data = await collectium.get()
console.dir(data.preset.gitea, { depth: 6 })
```

The key inside `preset` (`gitea`) is the output key and the result is available at `result.preset.gitea` / `GET /preset/gitea`.

## Options

| Option            | Type                                              | Default                           | Description                                                                                                            |
| ----------------- | ------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `url`             | `string`                                          | —                                 | Gitea instance base URL (`http`/`https`). Supports instances mounted under a path prefix.                              |
| `user`            | `string`                                          | —                                 | Gitea user or organization login.                                                                                      |
| `token`           | `string`                                          | —                                 | Gitea access token (`Authorization: token ...`). Recommended for private repos and higher limits.                      |
| `userType`        | `'user' \| 'org'`                                 | `'user'`                          | Owner type.                                                                                                            |
| `repoSource`      | `'auto' \| 'authenticated' \| 'user' \| 'org'`    | `'auto'`                          | Listing endpoint: `/user/repos` with token, `/users/{user}/repos` or `/orgs/{org}/repos`.                              |
| `visibility`      | `'public' \| 'all'`                               | `'all'`                           | Public-only mode also defensively filters private repositories.                                                        |
| `repos`           | `string[]`                                        | `['*']`                           | Repository name glob patterns with `!` exclusions.                                                                     |
| `maxPages`        | `number`                                          | `10`                              | Maximum listing pages (50 repositories per page).                                                                      |
| `includeForks`    | `boolean`                                         | `true`                            | Include forked repositories.                                                                                           |
| `includeArchived` | `boolean`                                         | `true`                            | Include archived repositories.                                                                                         |
| `excludeRepos`    | `string[]`                                        | `[]`                              | Exclude repositories by `owner/name`.                                                                                  |
| `branch`          | `string`                                          | `'main'`                          | Branch used for content reads when `branchMode` is `fixed`.                                                            |
| `branchMode`      | `'fixed' \| 'repository'`                         | `'fixed'`                         | Use `branch` or each repository's `default_branch`.                                                                    |
| `releases`        | `boolean \| 'no-assets'`                          | `false`                           | Fetch releases, omitting assets with `'no-assets'`.                                                                    |
| `content`         | `Partial<Record<ContentKey, boolean>>`            | all enabled                       | Enable/disable content files fetched from each repository.                                                             |
| `contentInputs`   | `Partial<Record<ContentKey, string \| string[]>>` | defaults                          | Override candidate paths per content key.                                                                              |
| `configPath`      | `string[]`                                        | `['.<user>.yml', '.<user>.yaml']` | Config paths. Exact paths with `.yml`/`.yaml` are respected; extensionless paths try both.                             |
| `customType`      | `string[]`                                        | `[]`                              | Extra allowed project types for the config schema.                                                                     |
| `configMode`      | `'strict' \| 'loose'`                             | `'strict'`                        | Strict rejects unknown fields; loose accepts extra fields, web arrays, string types/licenses and relative asset paths. |
| `configSchema`    | `SchemaFn`                                        | default                           | Fully custom Zod schema for repository config files.                                                                   |
| `includeUser`     | `boolean`                                         | `true`                            | Fetch profile/org metadata.                                                                                            |
| `hook`            | object                                            | —                                 | `onContent`, `filterRepo` (before content/releases) and `afterRepo` (return `false` to discard).                       |
| `requestHeaders`  | `Record<string, string>`                          | —                                 | Extra HTTP headers.                                                                                                    |
| `fetchImpl`       | `typeof fetch`                                    | global `fetch`                    | Custom fetch implementation (for tests/transports).                                                                    |

Content keys: `config`, `package`, `readme`, `composer`, `security`, `contributing`, `support`, `codeOfConduct`, `logo`, `banner`.

Defaults: `package.json`, `README.md`, `composer.json`, `SECURITY.md`, `CONTRIBUTING.md`, `SUPPORT.md`, `CODE_OF_CONDUCT.md`, `docs/public/logo.png` + `docs/logo.png`, `docs/public/banner.png` + `docs/banner.png`.

## Output

```ts
{
	url: 'https://gitea.example.com',
	repos: [
		{
			id: 'demo',
			fullName: 'acme/demo',
			owner: 'acme',
			url: 'https://gitea.example.com/acme/demo',
			desc: 'Demo project',
			homepage: 'https://demo.test',
			isPrivate: false,
			isArchived: false,
			isFork: false,
			isEmpty: false,
			isMirror: false,
			stars: 12,
			watchers: 3,
			forks: 2,
			issues: 1,
			openPullRequests: 0,
			releasesCount: 4,
			size: 256,
			language: 'TypeScript',
			tags: ['collectium'],
			createdAt: '...',
			updatedAt: '...',
			pushedAt: '...',
			defaultBranch: 'main',
			content: { package: { url: '...', content: {} }, config: { url: '...', content: {} } },
			releases: [{ tag: 'v1.0.0', name: 'v1.0.0', isDraft: false, isPrerelease: false, assets: [] }],
		},
	],
	user: {
		id: 'acme',
		avatar: '...',
		email: '...',
		name: 'Acme',
		description: '...',
		website: '...',
		location: '...',
		followers: 10,
		following: 1,
		isAdmin: false,
		createdAt: '...',
	},
}
```

Content files are parsed as JSON, YAML or TOML by the preset and validated with `configSchema` (or the strict/loose web project schema). When no config file is found, a `web` config entry is derived from `package.json`/`composer.json` `extra` fields.

Hooks are composed with the preset defaults: `onContent` transforms binary image files to their raw branch URLs, `filterRepo` runs before content/releases, and `afterRepo` can derive config from package metadata or discard the repo with `false`.

## APIs used

- Listing: `GET /api/v1/user/repos`, `/users/{username}/repos` or `/orgs/{org}/repos`
- Profile: `GET /api/v1/users/{username}` or `/api/v1/orgs/{org}`
- Content: `GET /api/v1/repos/{owner}/{repo}/contents/{path}?ref={branch}`
- Releases: `GET /api/v1/repos/{owner}/{repo}/releases`

Unlike `@collectium/preset-github`, Gitea has no GraphQL pinned/funding/social calls and no rate-limit endpoint, so the result is simpler: `{ url, repos, user? }`. All requests use `fetchWithRetry` with `config.timeout`, `config.retries`, `config.retryDelay` and `config.cacheTtl` where applicable.

## Notes

- Gitea API tokens are sent as `Authorization: token <token>`.
- `url` is validated to use `http` or `https`; if you expose this preset through `@collectium/mcp`, configure the Gitea URL server-side instead of accepting arbitrary URLs from clients.
- The public `deriveConfigFromPackage`, `resolveGiteaContent`, `configSchema`, `configTags` and `giteaDataSchema` helpers are exported for reuse.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-gitea)
