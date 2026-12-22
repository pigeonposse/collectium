# `@collectium/preset-wordpress`

Collect WordPress.org plugin and theme metadata, active installs, ratings and versions with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-wordpress
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setWordPressPreset from '@collectium/preset-wordpress'

const collectium = new Collectium({
	preset: {
		wordpress: setWordPressPreset({
			plugins: ['woocommerce'],
			themes: ['twentytwentyfour'],
			authors: ['pigeonposse'],
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.wordpress, { depth: 6 })
```

## Options

| Option            | Type       | Default | Description                                                                    |
| ----------------- | ---------- | ------- | ------------------------------------------------------------------------------ |
| `plugins`         | `string[]` | `[]`    | Plugin slugs from WordPress.org.                                               |
| `themes`          | `string[]` | `[]`    | Theme slugs from WordPress.org.                                                |
| `authors`         | `string[]` | `[]`    | Discover plugins by WordPress.org author username.                             |
| `maxPages`        | `number`   | `4`     | Maximum pages fetched per author discovery.                                    |
| `concurrency`     | `number`   | `4`     | Maximum concurrent plugin/theme requests.                                      |
| `includeSections` | `boolean`  | `false` | Include long HTML sections (`description`, `installation`, `changelog`, etc.). |

## Output

```ts
{
	plugins: {
		woocommerce: {
			type: 'plugin',
			slug: 'woocommerce',
			name: 'WooCommerce',
			version: '11.4.1',
			description: '...',
			author: 'Automattic',
			homepage: 'https://woocommerce.com/',
			rating: 90,
			numRatings: 4839,
			activeInstalls: 7_000_000,
			downloads: 481_250_284,
			lastUpdated: '...',
			added: '...',
			requires: '7.1',
			requiresPhp: '7.4',
			tested: '7.2',
			tags: ['ecommerce', 'shop'],
			contributors: ['automattic'],
			versionsCount: 3000,
			url: 'https://wordpress.org/plugins/woocommerce/',
			apiUrl: '...',
		},
	},
	themes: {
		twentytwentyfour: {
			type: 'theme',
			slug: 'twentytwentyfour',
			name: 'Twenty Twenty-Four',
			version: '1.6',
			rating: 76,
			numRatings: 40,
			downloads: 10_671_663,
			// previewUrl, screenshotUrl, authorProfile, tags...
		},
	},
	aggregates: {
		totalPlugins: 1,
		totalThemes: 1,
		totalDownloads: 491_921_947,
		totalActiveInstalls: 7_000_000,
		ranking: [
			{ type: 'plugin', slug: 'woocommerce', downloads: 481_250_284, activeInstalls: 7_000_000 },
			{ type: 'theme', slug: 'twentytwentyfour', downloads: 10_671_663, activeInstalls: 0 },
		],
	},
	errors: [],
}
```

Partial failures (`plugin`, `theme`, `author`) are recorded in `errors` without aborting the collection unless `config.skipError: false`. Theme `screenshotUrl` and `previewUrl` are included when returned by WordPress.org. Use `config.cacheTtl` to reduce API calls.

## APIs used

- Plugin information: `GET https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&request[slug]=...&request[fields][downloaded]=1`
- Plugin discovery by author: `GET https://api.wordpress.org/plugins/info/1.2/?action=query_plugins&request[author]=...`
- Theme information: `GET https://api.wordpress.org/themes/info/1.2/?action=theme_information&request[slug]=...`

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-wordpress)
