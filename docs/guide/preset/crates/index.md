# `@collectium/preset-crates`

Collect crates.io package metadata and download statistics with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-crates
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setCratesPreset from '@collectium/preset-crates'

const collectium = new Collectium({
	preset: {
		crates: setCratesPreset({
			crates: ['serde', 'tokio'],
			search: ['pigeonposse'],
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.crates, { depth: 6 })
```

## Options

| Option           | Type       | Default | Description                                               |
| ---------------- | ---------- | ------- | --------------------------------------------------------- |
| `crates`         | `string[]` | `[]`    | Explicit crate names.                                     |
| `search`         | `string[]` | `[]`    | Queries used to discover crates through crates.io search. |
| `maxSearchPages` | `number`   | `2`     | Maximum search result pages per query.                    |
| `concurrency`    | `number`   | `4`     | Maximum concurrent crate requests.                        |

## Output

```ts
{
	packages: {
		serde: {
			name: 'serde',
			metadata: {
				name: 'serde',
				description: '...',
				downloads: 500_000_000,
				recentDownloads: 10_000_000,
				maxVersion: '1.0.x',
				maxStableVersion: '1.0.x',
				newestVersion: '1.0.x',
				createdAt: '...',
				updatedAt: '...',
				homepage: 'https://serde.rs',
				repository: 'https://github.com/serde-rs/serde',
				documentation: 'https://docs.rs/serde',
				keywords: ['serde', 'serialization'],
				categories: ['encoding'],
				versionsCount: 200,
			},
		},
	},
	aggregates: {
		totalPackages: 1,
		totalDownloads: 500_000_000,
		totalRecentDownloads: 10_000_000,
		ranking: [{ name: 'serde', downloads: 500_000_000 }],
	},
	errors: [],
}
```

The collector sends a `User-Agent` as required by crates.io. Partial failures (`metadata`, `search`) are recorded in `errors` without aborting the collection unless `config.skipError: false`. Use `config.cacheTtl` to cache responses.

## APIs used

- Crate metadata: `GET https://crates.io/api/v1/crates/{crate}`
- Search: `GET https://crates.io/api/v1/crates?q={query}&per_page=100&page={page}`

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-crates)
