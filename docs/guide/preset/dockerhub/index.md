# `@collectium/preset-dockerhub`

Collect Docker Hub repositories, tags, pull counts and stars with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-dockerhub
```

## Usage

```ts
// collectium.config.ts
import { Collectium } from '@collectium/core'
import setDockerHubPreset from '@collectium/preset-dockerhub'

const collectium = new Collectium({
	preset: {
		dockerhub: setDockerHubPreset({
			namespaces: ['pigeonposse'],
			repositories: ['library/nginx'],
			includeTags: true,
			maxTags: 10,
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.dockerhub, { depth: 6 })
```

The result is exposed at `result.preset.dockerhub` and via `GET /preset/dockerhub` when using `@collectium/api`.

## Options

| Option         | Type       | Default | Description                                                                                           |
| -------------- | ---------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `namespaces`   | `string[]` | `[]`    | Docker Hub users/organizations whose repositories are discovered.                                     |
| `repositories` | `string[]` | `[]`    | Explicit repositories as `namespace/name` (bare names use `library`, e.g. `nginx` → `library/nginx`). |
| `includeTags`  | `boolean`  | `false` | Fetch tags for each repository.                                                                       |
| `maxTags`      | `number`   | `25`    | Maximum tags kept per repository.                                                                     |
| `maxPages`     | `number`   | `10`    | Maximum listing pages per namespace/tags call.                                                        |
| `concurrency`  | `number`   | `4`     | Maximum concurrent repository requests.                                                               |
| `token`        | `string`   | —       | Optional bearer token for authenticated/private requests.                                             |

## Output

```ts
{
	repositories: {
		'pigeonposse/demo': {
			namespace: 'pigeonposse',
			name: 'demo',
			fullName: 'pigeonposse/demo',
			url: 'https://hub.docker.com/r/pigeonposse/demo',
			description: '...',
			starCount: 3,
			pullCount: 1200,
			lastUpdated: '...',
			tags: [{ name: 'latest', digest: 'sha256:...', fullSize: 12345 }],
		},
	},
	aggregates: {
		totalRepositories: 1,
		totalPulls: 1200,
		totalStars: 3,
		namespaces: {
			pigeonposse: { repositories: ['pigeonposse/demo'], pulls: 1200, stars: 3 },
		},
	},
	errors: [],
}
```

Failures are recorded in `errors` (`repository`, `tags` or `namespace`) and do not abort the rest of the collection unless `config.skipError: false`. Docker Hub does not expose historical pull series; values are snapshots. Use `config.cacheTtl` to avoid repeated requests.

## APIs used

- Namespace repositories: `GET https://hub.docker.com/v2/repositories/{namespace}/?page_size=100&page={page}`
- Repository metadata: `GET https://hub.docker.com/v2/repositories/{namespace}/{name}/`
- Tags: `GET https://hub.docker.com/v2/repositories/{namespace}/{name}/tags?page_size=100&page={page}`

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-dockerhub)
