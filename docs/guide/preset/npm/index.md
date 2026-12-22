# `@collectium/preset-npm`

Collect NPM package metadata, download statistics, historical series and aggregates (by maintainer, scope and ranking) with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/preset-npm
```

## Usage

```ts
// collectium.config.ts
import setNpmPreset from '@collectium/preset-npm'

export default setNpmPreset({
	users: ['pigeonposse', 'angelespejo'],
	scopes: ['collectium'],
	packages: ['collectium'],
	period: 'last-month',
	includeSeries: true,
})
```

```bash
pnpm collectium --config ./collectium.config.ts run --output ./npm-data.json
```

The preset registers a custom collector (ID `npm` by default, or `data.id`) that returns normalized data under `custom.npm` in the Collectium result.

## Options

| Option           | Type                                        | Default                                | Description                                                                                                |
| ---------------- | ------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `id`             | `string`                                    | `'npm'`                                | Collector ID inside the `custom` object.                                                                   |
| `users`          | `string[]`                                  | `[]`                                   | Maintainer usernames resolved with the NPM search API (`maintainer:<user>`).                               |
| `scopes`         | `string[]`                                  | `[]`                                   | NPM scopes resolved with the organization packages endpoint (`@collectium` and `collectium` are accepted). |
| `packages`       | `string[]`                                  | `[]`                                   | Explicit package names. Always included even if search is incomplete.                                      |
| `period`         | `'last-day' \| 'last-week' \| 'last-month'` | `'last-month'`                         | Download period for point stats and aggregates.                                                            |
| `includeSeries`  | `boolean`                                   | `false`                                | Include a daily download series per package and in aggregates.                                             |
| `seriesRange`    | `{ start, end }`                            | Last period length ending today (UTC)  | Explicit `YYYY-MM-DD` range for the daily series.                                                          |
| `includeTotals`  | `boolean`                                   | `false`                                | Calculate accumulated downloads from publication date or `totalRange.start`.                               |
| `totalRange`     | `{ start?, end? }`                          | package publication date → today (UTC) | Optional range override for accumulated totals.                                                            |
| `concurrency`    | `number`                                    | `4`                                    | Maximum concurrent package collections.                                                                    |
| `maxSearchPages` | `number`                                    | `4`                                    | Maximum pages of 250 search results fetched per maintainer.                                                |

The second argument accepts the rest of `CollectiumOpts` (for example `config`, `github`, etc.), so you can combine it with other presets:

```ts
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const github = setGithubPreset({ user: 'pigeonposse', userType: 'org' })

export default setNpmPreset(
	{
		users: ['pigeonposse'],
		scopes: ['collectium'],
		packages: ['collectium'],
	},
	{ github: github.github, config: github.config },
)
```

## Output

The result follows the exported `npmDataSchema` Zod schema:

```ts
{
	packages: {
		collectium: {
			name: 'collectium',
			metadata: {
				name: 'collectium',
				version: '0.3.11',
				description: '...',
				license: 'GPL-3.0',
				homepage: 'https://collectium.pigeonposse.com/',
				repository: { type: 'git', url: '...', directory: '...' },
				keywords: ['collectium', 'github'],
				maintainers: [{ name: 'Angelo', email: '...', username: 'angelespejo' }],
				author: { name: 'Angelo', email: '...' },
				deprecated: undefined,
				publishedAt: '2026-12-21T01:55:00.000Z',
				createdAt: '2022-01-01T00:00:00.000Z',
				modifiedAt: '2026-12-21T02:00:00.000Z',
				versionsCount: 42,
				distTags: { latest: '0.3.11' },
				registryUrl: 'https://registry.npmjs.org/collectium',
			},
			downloads: {
				period: 'last-month',
				periodDownloads: 1500,
				periodStart: '2026-11-22',
				periodEnd: '2026-12-21',
				series: [{ day: '2026-12-21', downloads: 87 }],
				seriesDownloads: 1200,
				totalDownloads: 30000,
				totalStart: '2022-01-01',
				totalEnd: '2026-12-21',
			},
		},
	},
	aggregates: {
		totalPackages: 1,
		totalDownloads: 1500,
		ranking: [{ name: 'collectium', downloads: 1500 }],
		series: [{ day: '2026-12-21', downloads: 87 }],
		users: { angelespejo: { packages: ['collectium'], downloads: 1500 } },
		scopes: { collectium: { packages: ['collectium'], downloads: 1500 } },
	},
	errors: [],
}
```

- `metadata` is optional per package if the registry request fails.
- `series` and `aggregates.series` only appear when `includeSeries: true`.
- `totalDownloads` / `totalStart` / `totalEnd` only appear when `includeTotals: true` and the total range can be resolved.
- `errors` lists partial failures (`metadata`, `downloads`, `series`, `total`, `search`, `scope`) with `target` and `message`.

## APIs used

- Registry metadata: `GET https://registry.npmjs.org/<encoded-package>`
- Maintainer search: `GET https://registry.npmjs.org/-/v1/search?text=maintainer:<user>&size=250&from=<offset>`
- Scope packages: `GET https://registry.npmjs.org/-/org/<scope>/package`
- Period downloads: `GET https://api.npmjs.org/downloads/point/<period>/<encoded-package>`
- Download range/series: `GET https://api.npmjs.org/downloads/range/<start>:<end>/<encoded-package>`

Scoped packages are encoded as `@scope%2Fname` in URLs.

## Reliability and performance

- Uses `fetchWithRetry` from `@collectium/core` with `config.timeout`, `config.retries` and `config.retryDelay`.
- Honours `config.cacheTtl` with an in-memory cache shared across collection runs for the same preset instance.
- Limits package processing concurrency with `concurrency` (default `4`).
- Profiles tolerate partial failures by default (`skipError: true`, `skipWarn: true`). Set `config.skipError: false` to fail fast.
- Long ranges are split into 365-day chunks automatically. Historical totals are computed by summing download ranges (NPM has no cheap historical total endpoint).

## REST API and programmatic usage

`setNpmPreset` returns a `CollectiumOpts` object, so `@collectium/api` exposes its result automatically under `GET /custom` (or as part of `GET /all`):

```ts
import { createApp } from '@collectium/api/standard'
import { Collectium } from '@collectium/core'
import setNpmPreset from '@collectium/preset-npm'

const collectium = new Collectium(setNpmPreset({ packages: ['collectium'], period: 'last-week' }))

export default createApp({ collectium })
```

You can also use the collector directly:

```ts
import { NpmCollector } from '@collectium/preset-npm'

const collector = new NpmCollector({ packages: ['collectium'], includeSeries: true })
const data = await collector.get()
```

## Notes

- Maintainer search may be incomplete or limited; add explicit `packages` when precision matters.
- `registryUrl` points to the exact metadata URL used.
- Published package consumers need `@collectium/core` available (declared as a peer dependency).

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-npm)
