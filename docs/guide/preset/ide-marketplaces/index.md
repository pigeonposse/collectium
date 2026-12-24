# `@collectium/preset-ide-marketplaces`

Collect IDE extension metadata and popularity signals from VS Code Marketplace, Open VSX and JetBrains Marketplace with one Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-ide-marketplaces
```

## Usage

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
		cacheTtl: 10 * 60 * 1000,
	},
})

const data = await collectium.get()
console.dir(data.preset.ide, { depth: 6 })
```

Because this is a regular Collectium preset, registering it under `preset` automatically exposes it through `@collectium/api` (`/preset/:id` and `/all`) and `@collectium/mcp` (`list_presets`, `collect_preset`, schemas and prompts) without changing `@collectium/core`.

## Options

| Option          | Type                                                     | Default   | Description                                                                                    |
| --------------- | -------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| `extensions`    | `IdeMarketplaceTarget[]`                                 | `[]`      | Targets with `{ store, id }`. VS Code and Open VSX use `publisher.name` (or `publisher/name`). |
| `concurrency`   | `number`                                                 | `4`       | Maximum entries processed in parallel.                                                         |
| `includeSeries` | `boolean`                                                | `false`   | Include available release-history points (`series`).                                           |
| `seriesLimit`   | `number`                                                 | `25`      | Maximum series points per entry, clamped between `1` and `100`.                                |
| `locale`        | `string`                                                 | `'en-US'` | Locale sent in request headers.                                                                |
| `adapters`      | `Partial<Record<IdeMarketplace, IdeMarketplaceAdapter>>` | built-in  | Advanced: replace an adapter per marketplace with an official feed or custom source.           |

Supported marketplaces: `vscode`, `openvsx`, `jetbrains`. Targets are deduplicated by `store` + `id` (case-insensitive) and results keep the input order.

For JetBrains Marketplace, `id` can be the numeric plugin id (`164`) or the plugin `xmlId` (`IdeaVIM`). The xmlId form resolves through the public search endpoint with one extra request.

## Output

```ts
{
	extensions: [
		{
			store: 'vscode',
			id: 'ms-python.python',
			slug: 'ms-python.python',
			name: 'Python',
			url: 'https://marketplace.visualstudio.com/items?itemName=ms-python.python',
			publisher: 'Microsoft',
			publisherVerified: true,
			description: '...',
			icon: 'https://ms-python.gallerycdn.vsassets.io/...',
			categories: ['Programming Languages', 'Debuggers'],
			tags: ['python', 'linters'],
			rating: 4.21,
			ratingsCount: 640,
			version: '2026.15.2026121701',
			updatedAt: '2026-12-17T11:12:47.690Z',
			releasedAt: '2016-01-19T15:03:11.337Z',
			price: 0,
			pricingModel: 'Free',
			installs: 250178964,
			downloads: 3679759,
			downloadsKind: 'exact',
			trendingDaily: 0.001,
			trendingWeekly: 0.25,
			trendingMonthly: 1.39,
			dependencies: ['ms-python.vscode-pylance'],
			engines: { vscode: '^1.95.0' },
			targetPlatforms: ['linux-x64', 'darwin-arm64'],
			extensionKind: ['workspace', 'web'],
			preRelease: false,
			sourceUrl: 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery',
			fetchedAt: '2026-12-24T10:00:00.000Z',
			series: [{ date: '2026-12-10T03:46:40.460Z', version: '2026.14.0' }],
			seriesKind: 'release-history',
		},
	],
	errors: [],
}
```

`installs` is the install counter reported by a marketplace and is **not** a count of unique users. It is kept separate from `downloads`, and `downloadsKind` describes the quality of `downloads` (`exact`, `range`, `estimate` or `unavailable`). When a marketplace does not expose an install counter (Open VSX, JetBrains), `installs` stays undefined instead of being inferred from downloads. `sourceUrl` and `fetchedAt` record provenance.

## Marketplace support

| Store       | Source                                                                  | Installs                  | Downloads                                                                       | Notes                                                                                                                                                                                    |
| ----------- | ----------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vscode`    | `POST /_apis/public/gallery/extensionquery` (non-official, best effort) | Exact `install` statistic | `downloadCount` when reported (`downloadsKind: 'exact'`), otherwise unavailable | Publisher, icon, categories, tags, rating, version, engines, dependencies, extension kind, target platforms and trending ratios. May break if Microsoft changes the endpoint.            |
| `openvsx`   | Open VSX REST API `/api/{publisher}/{name}` (documented)                | Not exposed               | Exact `downloadCount` (`downloadsKind: 'exact'`)                                | Publisher verification, license, repository, homepage, engines, dependencies, target platforms and extension kind. `includeSeries` fetches up to `seriesLimit` version detail endpoints. |
| `jetbrains` | Public API `/api/plugins/{id}` + `/updates` + `/rating`                 | Not exposed               | Exact `downloads` (`downloadsKind: 'exact'`)                                    | Vendor verification, tags as categories, family, compatible IDEs and versions, pricing model. Rating is the weighted average of the public rating votes.                                 |

On VS Code Marketplace, `trendingDaily`, `trendingWeekly` and `trendingMonthly` are relative trend signals reported by the source, not download counts. `downloads` maps the source `downloadCount` statistic when present and is not the same metric as `installs`.

With `includeSeries: true`, every adapter adds release history (`seriesKind: 'release-history'`):

- **VS Code Marketplace**: one extra query with version metadata (`flags: 1`), deduplicated by version and limited to the newest `seriesLimit` points.
- **Open VSX**: up to `seriesLimit` version detail requests from `allVersions`, sorted by `timestamp`.
- **JetBrains Marketplace**: the `/updates` endpoint with `size=seriesLimit`, including the release channel when present.

## Errors and caching

- Uses shared Collectium `timeout`, `retries`, `retryDelay` and in-memory `cacheTtl`. Cache strongly recommended, especially for VS Code Marketplace and `includeSeries: true`.
- Requests send an identifiable `Collectium` User-Agent and `accept-language` header from `locale`.
- Per-target failures are returned in `errors` with `{ store, id, message }` when `skipError` is enabled; `skipError: false` rejects the collection.
- Register a custom `adapters[store]` function to replace a data source with an official API or your own feed while keeping the preset output contract.

The VS Code Marketplace `extensionquery` endpoint is used by many clients but is not a documented public API contract. Cache aggressively, avoid unnecessary series queries and review each marketplace's terms of use before redistributing their data. Do not treat installs as unique users or compare counters across marketplaces without their source context.

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-ide-marketplaces)
