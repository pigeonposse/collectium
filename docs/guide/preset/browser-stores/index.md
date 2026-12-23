# `@collectium/preset-browser-stores`

Collect browser extension metadata and popularity signals from multiple stores with one Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-browser-stores
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setBrowserStoresPreset from '@collectium/preset-browser-stores'

const collectium = new Collectium({
	preset: {
		browsers: setBrowserStoresPreset({
			extensions: [
				{ store: 'firefox', id: 'ublock-origin' },
				{ store: 'chrome', id: 'ddkjiahejlhfcafbddmgiahcphecmpfh' },
				{ store: 'edge', id: 'odfafepnkmbhccpbejgmiehpchacaeak' },
				{ store: 'safari', id: '1402042596' },
				{ store: 'opera', id: 'ublock' },
			],
			concurrency: 4,
			includeSeries: true,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
		cacheTtl: 10 * 60 * 1000,
	},
})

const data = await collectium.get()
console.dir(data.preset.browsers, { depth: 6 })
```

Because this is a regular Collectium preset, registering it under `preset` automatically exposes it through `@collectium/api` (`/preset/:id` and `/all`) and `@collectium/mcp` (`list_presets`, `collect_preset`, schemas and prompts) without changing `@collectium/core`.

## Options

| Option          | Type                                                 | Default   | Description                                                                                          |
| --------------- | ---------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| `extensions`    | `BrowserStoreTarget[]`                               | `[]`      | Targets with `{ store, id }`. Optional `slug` is used for URL construction when a store supports it. |
| `concurrency`   | `number`                                             | `4`       | Maximum extensions processed in parallel.                                                            |
| `includeSeries` | `boolean`                                            | `false`   | Include available historical points (`series`). Firefox AMO adds public version release history.     |
| `locale`        | `string`                                             | `'en-US'` | Locale used for store APIs and pages.                                                                |
| `country`       | `string`                                             | `'us'`    | Country used by the Safari/App Store lookup API.                                                     |
| `adapters`      | `Partial<Record<BrowserStore, BrowserStoreAdapter>>` | built-in  | Advanced: replace an adapter per store with an official feed or custom source.                       |

Supported stores: `firefox`, `chrome`, `edge`, `safari`, `opera`. Targets are deduplicated by `store` + `id` and results keep the input order.

## Output

```ts
{
	extensions: [
		{
			store: 'firefox',
			id: 'ublock-origin',
			slug: 'ublock-origin',
			name: 'uBlock Origin',
			url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/',
			developer: 'Raymond Hill',
			description: '...',
			icon: 'https://addons.mozilla.org/...png',
			categories: ['privacy-security'],
			rating: 4.8,
			ratingsCount: 22403,
			reviewsCount: 5941,
			version: '1.78.0',
			updatedAt: '2026-12-20T23:21:59.000Z',
			price: 0,
			users: 11712479,
			downloads: undefined,
			downloadsKind: 'unavailable',
			weeklyDownloads: 231117,
			permissions: ['storage', 'webRequest'],
			hostPermissions: ['<all_urls>', 'https://example.com/*'],
			compatibleBrowsers: ['firefox', 'android'],
			featured: true,
			sourceUrl: 'https://addons.mozilla.org/api/v5/addons/addon/ublock-origin/?lang=en-US',
			fetchedAt: '2026-12-23T10:00:00.000Z',
			series: [{ date: '2026-11-01T00:00:00.000Z', version: '1.77.0' }],
			seriesKind: 'release-history',
		},
	],
	errors: [],
}
```

`users` is kept separate from `downloads` and can be a number or a textual range such as `'10,000+'` when the store does not publish exact values. `downloadsKind` describes the quality of `downloads` (`exact`, `range`, `estimate` or `unavailable`). `sourceUrl` and `fetchedAt` record provenance.

## Store support

| Store   | Source                       | Users / installs                    | Downloads                                                                | Notes                                                                                                                    |
| ------- | ---------------------------- | ----------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Firefox | AMO API v5 (official)        | `average_daily_users`               | Not public (`downloadsKind: 'unavailable'`); `weeklyDownloads` available | Metadata, ratings, permissions and compatibility. `includeSeries` adds public release history.                           |
| Safari  | iTunes lookup API (official) | Not available                       | Not available                                                            | App Store metadata, rating, price, version and categories.                                                               |
| Chrome  | HTML (best effort)           | Embedded page data or textual range | Not public (`downloadsKind: 'unavailable'`)                              | Metadata, rating, manifest version, permissions and host permissions when present. Can break if Google changes the page. |
| Edge    | HTML (best effort)           | `userInteractionCount` when present | Not public (`downloadsKind: 'unavailable'`)                              | Schema.org rating/user counters plus metadata when present. Can break if Microsoft changes the page.                     |
| Opera   | HTML (best effort)           | Optional when exposed               | Exact total downloads when shown (`downloadsKind: 'exact'`)              | Rating, version, last update, developer and category. Can break if Opera changes the page.                               |

Public AMO API does not expose historical usage/download series (its detailed statistics dashboard is private to authors). With `includeSeries: true`, the Firefox adapter adds `series` using the public `/versions/` endpoint and labels it `seriesKind: 'release-history'`. Total downloads are not exposed by the public AMO add-on detail endpoint, so `weeklyDownloads` is returned instead when present.

## Errors and caching

- Uses shared Collectium `timeout`, `retries`, `retryDelay` and in-memory `cacheTtl` (recommended for HTML-based stores).
- Per-target failures are returned in `errors` with `{ store, id, message }` when `skipError` is enabled; `skipError: false` rejects the collection.
- Register a custom `adapters[store]` function to replace a scraper with an official API or your own feed while keeping the preset output contract.

Review each store's terms of use before scraping or redistributing HTML-derived data. Browser extension stores expose different metrics and precisions, so compare `downloads` and `users` only with their `downloadsKind` and source context.

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-browser-stores)
