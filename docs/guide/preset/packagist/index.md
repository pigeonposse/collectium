# `@collectium/preset-packagist`

Collect Packagist/Composer package metadata, versions and download statistics with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-packagist
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setPackagistPreset from '@collectium/preset-packagist'

const collectium = new Collectium({
	preset: {
		packagist: setPackagistPreset({
			packages: ['pigeonposse/collectium'],
			search: ['pigeonposse'],
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.packagist, { depth: 6 })
```

## Options

| Option           | Type       | Default | Description                                                 |
| ---------------- | ---------- | ------- | ----------------------------------------------------------- |
| `packages`       | `string[]` | `[]`    | Explicit Composer packages (`vendor/package`).              |
| `search`         | `string[]` | `[]`    | Queries used to discover packages through Packagist search. |
| `maxSearchPages` | `number`   | `2`     | Maximum search result pages per query.                      |
| `concurrency`    | `number`   | `4`     | Maximum concurrent package requests.                        |

## Output

```ts
{
	packages: {
		'pigeonposse/collectium': {
			name: 'pigeonposse/collectium',
			metadata: {
				name: 'pigeonposse/collectium',
				description: '...',
				type: 'library',
				license: ['MIT'],
				homepage: 'https://...',
				repository: 'https://github.com/...',
				keywords: ['...'],
				authors: [{ name: '...', email: '...', role: '...' }],
				versionsCount: 12,
				latestVersion: '1.2.3',
				publishedAt: '2026-12-01T00:00:00+00:00',
				abandoned: false,
			},
			downloads: { total: 1000, monthly: 100, daily: 10 },
		},
	},
	aggregates: {
		totalPackages: 1,
		totalDownloads: 1000,
		totalMonthlyDownloads: 100,
		totalDailyDownloads: 10,
		ranking: [{ name: 'pigeonposse/collectium', downloads: 1000 }],
	},
	errors: [],
}
```

Partial failures (`metadata`, `downloads`, `search`) are recorded in `errors` without aborting other packages, unless `config.skipError: false`. Uses `repo.packagist.org/p2` for metadata and `packagist.org/packages` for download counters.

## APIs used

- Metadata: `GET https://repo.packagist.org/p2/{vendor}/{package}.json`
- Downloads: `GET https://packagist.org/packages/{vendor}/{package}.json`
- Search: `GET https://packagist.org/search.json?q={query}&per_page=100&page={page}`

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-packagist)
