# `@collectium/preset-pypi`

Collect PyPI package metadata and pypistats download statistics with a ready-to-use Collectium preset.

## Installation

```bash
pnpm add @collectium/core @collectium/preset-pypi
```

## Usage

```ts
import { Collectium } from '@collectium/core'
import setPyPiPreset from '@collectium/preset-pypi'

const collectium = new Collectium({
	preset: {
		pypi: setPyPiPreset({
			packages: ['requests', 'pydantic'],
			includeDownloads: true,
		}),
	},
	config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
console.dir(data.preset.pypi, { depth: 6 })
```

## Options

| Option             | Type       | Default | Description                                          |
| ------------------ | ---------- | ------- | ---------------------------------------------------- |
| `packages`         | `string[]` | `[]`    | Explicit PyPI project names.                         |
| `includeDownloads` | `boolean`  | `true`  | Fetch recent download statistics from pypistats.org. |
| `concurrency`      | `number`   | `4`     | Maximum concurrent package requests.                 |

## Output

```ts
{
	packages: {
		requests: {
			name: 'requests',
			metadata: {
				name: 'requests',
				version: '2.x',
				summary: '...',
				description: '...',
				author: '...',
				authorEmail: '...',
				maintainer: '...',
				homePage: 'https://...',
				packageUrl: 'https://pypi.org/project/requests/',
				projectUrl: 'https://pypi.org/project/requests/',
				projectUrls: { Source: 'https://github.com/...' },
				license: 'Apache-2.0',
				keywords: '...',
				requiresPython: '>=3.8',
				classifiers: ['...'],
				versionsCount: 120,
				publishedAt: '2026-12-01T00:00:00Z',
			},
			downloads: { lastDay: 10_000, lastWeek: 70_000, lastMonth: 300_000 },
		},
	},
	aggregates: {
		totalPackages: 1,
		totalDownloads: 300_000,
		ranking: [{ name: 'requests', downloads: 300_000 }],
	},
	errors: [],
}
```

`aggregates.totalDownloads` uses `lastMonth`. Download statistics come from the third-party pypistats service; failures are isolated per package under `errors` (`metadata` / `downloads`) and can be disabled with `includeDownloads: false`. Use `config.cacheTtl` to reduce requests.

## APIs used

- Metadata: `GET https://pypi.org/pypi/{project}/json`
- Downloads: `GET https://pypistats.org/api/packages/{project}/recent`

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-pypi)
