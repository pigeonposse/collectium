# `@collectium/preset-npm` - API documentation

## Classes

### NpmCollector

Collector for NPM registry metadata, download statistics and package discovery.

It uses the public npm registry and download APIs, respects `timeout`, `retries`,
`retryDelay`, `cacheTtl`, `skipError` and `skipWarn` from Collectium config, and
aggregates package downloads by user, scope and date.

#### Constructors

##### Constructor

```ts
new NpmCollector(data: NpmPresetData, opts?: NpmCollectorOptions): NpmCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`NpmPresetData`](#npmpresetdata) |
| `opts?` | [`NpmCollectorOptions`](#npmcollectoroptions) |

###### Returns

[`NpmCollector`](#npmcollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<NpmData>;
```

Collect metadata, download statistics and aggregates for the configured targets.

###### Returns

`Promise`\<[`NpmData`](#npmdata)\>

Normalized npm collection data.

##### setConfig()

```ts
setConfig(config?: CollectiumConfig): void;
```

Update runtime Collectium config (used by the preset callback).

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config?` | `CollectiumConfig` | Runtime configuration. |

###### Returns

`void`

## Functions

### addDays()

```ts
function addDays(day: string, amount: number): string;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `day` | `string` |
| `amount` | `number` |

#### Returns

`string`

***

### encodePackageName()

```ts
function encodePackageName(name: string): string;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `name` | `string` |

#### Returns

`string`

***

### npmDataSchema()

```ts
function npmDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     ranking: ZodArray<ZodObject<{
        downloads: ZodNumber;
        name: ZodString;
     }, $strip>>;
     scopes: ZodRecord<ZodString, ZodObject<{
        downloads: ZodNumber;
        packages: ZodArray<ZodString>;
     }, $strip>>;
     series: ZodOptional<ZodArray<ZodObject<{
        day: ZodString;
        downloads: ZodNumber;
     }, $strip>>>;
     totalDownloads: ZodNumber;
     totalPackages: ZodNumber;
     users: ZodRecord<ZodString, ZodObject<{
        downloads: ZodNumber;
        packages: ZodArray<ZodString>;
     }, $strip>>;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        downloads: "downloads";
        metadata: "metadata";
        scope: "scope";
        search: "search";
        series: "series";
        total: "total";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  packages: ZodRecord<ZodString, ZodObject<{
     downloads: ZodOptional<ZodObject<{
        period: ZodEnum<{
           "last-day": "last-day";
           "last-month": "last-month";
           "last-week": "last-week";
        }>;
        periodDownloads: ZodOptional<ZodNumber>;
        periodEnd: ZodOptional<ZodString>;
        periodStart: ZodOptional<ZodString>;
        series: ZodOptional<ZodArray<ZodObject<..., ...>>>;
        seriesDownloads: ZodOptional<ZodNumber>;
        totalDownloads: ZodOptional<ZodNumber>;
        totalEnd: ZodOptional<ZodString>;
        totalStart: ZodOptional<ZodString>;
     }, $strip>>;
     metadata: ZodOptional<ZodObject<{
        author: ZodOptional<ZodUnion<readonly [..., ...]>>;
        createdAt: ZodOptional<ZodString>;
        deprecated: ZodOptional<ZodUnion<readonly [..., ...]>>;
        description: ZodOptional<ZodString>;
        distTags: ZodOptional<ZodRecord<ZodString, ZodString>>;
        homepage: ZodOptional<ZodString>;
        keywords: ZodOptional<ZodArray<ZodString>>;
        license: ZodOptional<ZodString>;
        maintainers: ZodOptional<ZodArray<ZodObject<..., ...>>>;
        modifiedAt: ZodOptional<ZodString>;
        name: ZodString;
        publishedAt: ZodOptional<ZodString>;
        registryUrl: ZodString;
        repository: ZodOptional<ZodObject<{
           directory: ...;
           type: ...;
           url: ...;
        }, $strip>>;
        version: ZodOptional<ZodString>;
        versionsCount: ZodOptional<ZodNumber>;
     }, $strip>>;
     name: ZodString;
  }, $strip>>;
}, $strip>;
```

Zod schema for the normalized data returned by `@collectium/preset-npm`.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance to build the schema with. |

#### Returns

`ZodObject`\<\{
  `aggregates`: `ZodObject`\<\{
     `ranking`: `ZodArray`\<`ZodObject`\<\{
        `downloads`: `ZodNumber`;
        `name`: `ZodString`;
     \}, `$strip`\>\>;
     `scopes`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
        `downloads`: `ZodNumber`;
        `packages`: `ZodArray`\<`ZodString`\>;
     \}, `$strip`\>\>;
     `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
        `day`: `ZodString`;
        `downloads`: `ZodNumber`;
     \}, `$strip`\>\>\>;
     `totalDownloads`: `ZodNumber`;
     `totalPackages`: `ZodNumber`;
     `users`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
        `downloads`: `ZodNumber`;
        `packages`: `ZodArray`\<`ZodString`\>;
     \}, `$strip`\>\>;
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `downloads`: `"downloads"`;
        `metadata`: `"metadata"`;
        `scope`: `"scope"`;
        `search`: `"search"`;
        `series`: `"series"`;
        `total`: `"total"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `packages`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `downloads`: `ZodOptional`\<`ZodObject`\<\{
        `period`: `ZodEnum`\<\{
           `"last-day"`: `"last-day"`;
           `"last-month"`: `"last-month"`;
           `"last-week"`: `"last-week"`;
        \}\>;
        `periodDownloads`: `ZodOptional`\<`ZodNumber`\>;
        `periodEnd`: `ZodOptional`\<`ZodString`\>;
        `periodStart`: `ZodOptional`\<`ZodString`\>;
        `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<..., ...\>\>\>;
        `seriesDownloads`: `ZodOptional`\<`ZodNumber`\>;
        `totalDownloads`: `ZodOptional`\<`ZodNumber`\>;
        `totalEnd`: `ZodOptional`\<`ZodString`\>;
        `totalStart`: `ZodOptional`\<`ZodString`\>;
     \}, `$strip`\>\>;
     `metadata`: `ZodOptional`\<`ZodObject`\<\{
        `author`: `ZodOptional`\<`ZodUnion`\<readonly \[..., ...\]\>\>;
        `createdAt`: `ZodOptional`\<`ZodString`\>;
        `deprecated`: `ZodOptional`\<`ZodUnion`\<readonly \[..., ...\]\>\>;
        `description`: `ZodOptional`\<`ZodString`\>;
        `distTags`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
        `homepage`: `ZodOptional`\<`ZodString`\>;
        `keywords`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `license`: `ZodOptional`\<`ZodString`\>;
        `maintainers`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<..., ...\>\>\>;
        `modifiedAt`: `ZodOptional`\<`ZodString`\>;
        `name`: `ZodString`;
        `publishedAt`: `ZodOptional`\<`ZodString`\>;
        `registryUrl`: `ZodString`;
        `repository`: `ZodOptional`\<`ZodObject`\<\{
           `directory`: ...;
           `type`: ...;
           `url`: ...;
        \}, `$strip`\>\>;
        `version`: `ZodOptional`\<`ZodString`\>;
        `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `name`: `ZodString`;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod object schema for npm collection data.

***

### setNpmPreset()

```ts
function setNpmPreset(data: NpmPresetData, opts?: Omit<CollectiumOpts, "custom">): CollectiumOpts;
```

Create a ready-to-use Collectium configuration for collecting NPM data.

`setNpmPreset` registers a custom collector (default ID `npm`) that resolves
packages from explicit names, maintainer searches and scopes, then collects
registry metadata, point downloads, optional daily series and optional
accumulated totals. It returns normalized packages plus aggregates by user,
scope, ranking and date.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`NpmPresetData`](#npmpresetdata) | NPM collection options. |
| `opts?` | `Omit`\<`CollectiumOpts`, `"custom"`\> | Global Collectium options. |

#### Returns

`CollectiumOpts`

Collectium options object.

#### Example

```ts
import setNpmPreset from '@collectium/preset-npm'
const config = setNpmPreset({
  users: ['pigeonposse'],
  scopes: ['collectium'],
  packages: ['collectium'],
  period: 'last-month',
  includeSeries: true,
})
```

## Type Aliases

### NpmAggregateGroup

```ts
type NpmAggregateGroup = {
  downloads: number;
  packages: string[];
};
```

#### Properties

##### downloads

```ts
downloads: number;
```

##### packages

```ts
packages: string[];
```

***

### NpmAuthor

```ts
type NpmAuthor = 
  | string
  | {
  email?: string;
  name?: string;
  url?: string;
};
```

***

### NpmCollectorOptions

```ts
type NpmCollectorOptions = {
  config?: CollectiumConfig;
  fetchImpl?: typeof fetch;
};
```

#### Properties

##### config?

```ts
config?: CollectiumConfig;
```

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

***

### NpmData

```ts
type NpmData = {
  aggregates: {
     ranking: {
        downloads: number;
        name: string;
     }[];
     scopes: Record<string, NpmAggregateGroup>;
     series?: NpmSeriesPoint[];
     totalDownloads: number;
     totalPackages: number;
     users: Record<string, NpmAggregateGroup>;
  };
  errors: NpmError[];
  packages: Record<string, NpmPackageData>;
};
```

#### Properties

##### aggregates

```ts
aggregates: {
  ranking: {
     downloads: number;
     name: string;
  }[];
  scopes: Record<string, NpmAggregateGroup>;
  series?: NpmSeriesPoint[];
  totalDownloads: number;
  totalPackages: number;
  users: Record<string, NpmAggregateGroup>;
};
```

###### ranking

```ts
ranking: {
  downloads: number;
  name: string;
}[];
```

###### scopes

```ts
scopes: Record<string, NpmAggregateGroup>;
```

###### series?

```ts
series?: NpmSeriesPoint[];
```

###### totalDownloads

```ts
totalDownloads: number;
```

###### totalPackages

```ts
totalPackages: number;
```

###### users

```ts
users: Record<string, NpmAggregateGroup>;
```

##### errors

```ts
errors: NpmError[];
```

##### packages

```ts
packages: Record<string, NpmPackageData>;
```

***

### NpmDateRange

```ts
type NpmDateRange = {
  end: string;
  start: string;
};
```

#### Properties

##### end

```ts
end: string;
```

##### start

```ts
start: string;
```

***

### NpmError

```ts
type NpmError = {
  message: string;
  source: NpmErrorSource;
  target?: string;
};
```

#### Properties

##### message

```ts
message: string;
```

##### source

```ts
source: NpmErrorSource;
```

##### target?

```ts
target?: string;
```

***

### NpmErrorSource

```ts
type NpmErrorSource = "metadata" | "downloads" | "series" | "total" | "search" | "scope";
```

***

### NpmMaintainer

```ts
type NpmMaintainer = {
  email?: string;
  name?: string;
  username?: string;
};
```

#### Properties

##### email?

```ts
email?: string;
```

##### name?

```ts
name?: string;
```

##### username?

```ts
username?: string;
```

***

### NpmPackageData

```ts
type NpmPackageData = {
  downloads?: NpmPackageDownloads;
  metadata?: NpmPackageMetadata;
  name: string;
};
```

#### Properties

##### downloads?

```ts
downloads?: NpmPackageDownloads;
```

##### metadata?

```ts
metadata?: NpmPackageMetadata;
```

##### name

```ts
name: string;
```

***

### NpmPackageDownloads

```ts
type NpmPackageDownloads = {
  period: NpmPeriod;
  periodDownloads?: number;
  periodEnd?: string;
  periodStart?: string;
  series?: NpmSeriesPoint[];
  seriesDownloads?: number;
  totalDownloads?: number;
  totalEnd?: string;
  totalStart?: string;
};
```

#### Properties

##### period

```ts
period: NpmPeriod;
```

##### periodDownloads?

```ts
periodDownloads?: number;
```

##### periodEnd?

```ts
periodEnd?: string;
```

##### periodStart?

```ts
periodStart?: string;
```

##### series?

```ts
series?: NpmSeriesPoint[];
```

##### seriesDownloads?

```ts
seriesDownloads?: number;
```

##### totalDownloads?

```ts
totalDownloads?: number;
```

##### totalEnd?

```ts
totalEnd?: string;
```

##### totalStart?

```ts
totalStart?: string;
```

***

### NpmPackageMetadata

```ts
type NpmPackageMetadata = {
  author?: NpmAuthor;
  createdAt?: string;
  deprecated?: boolean | string;
  description?: string;
  distTags?: Record<string, string>;
  homepage?: string;
  keywords?: string[];
  license?: string;
  maintainers?: NpmMaintainer[];
  modifiedAt?: string;
  name: string;
  publishedAt?: string;
  registryUrl: string;
  repository?: NpmRepository;
  version?: string;
  versionsCount?: number;
};
```

#### Properties

##### author?

```ts
author?: NpmAuthor;
```

##### createdAt?

```ts
createdAt?: string;
```

##### deprecated?

```ts
deprecated?: boolean | string;
```

##### description?

```ts
description?: string;
```

##### distTags?

```ts
distTags?: Record<string, string>;
```

##### homepage?

```ts
homepage?: string;
```

##### keywords?

```ts
keywords?: string[];
```

##### license?

```ts
license?: string;
```

##### maintainers?

```ts
maintainers?: NpmMaintainer[];
```

##### modifiedAt?

```ts
modifiedAt?: string;
```

##### name

```ts
name: string;
```

##### publishedAt?

```ts
publishedAt?: string;
```

##### registryUrl

```ts
registryUrl: string;
```

##### repository?

```ts
repository?: NpmRepository;
```

##### version?

```ts
version?: string;
```

##### versionsCount?

```ts
versionsCount?: number;
```

***

### NpmPeriod

```ts
type NpmPeriod = "last-day" | "last-week" | "last-month";
```

***

### NpmPresetData

```ts
type NpmPresetData = {
  concurrency?: number;
  id?: string;
  includeSeries?: boolean;
  includeTotals?: boolean;
  maxSearchPages?: number;
  packages?: string[];
  period?: NpmPeriod;
  scopes?: string[];
  seriesRange?: NpmDateRange;
  totalRange?: Partial<NpmDateRange>;
  users?: string[];
};
```

#### Properties

##### concurrency?

```ts
concurrency?: number;
```

Maximum concurrent package requests.

###### Default

```ts
4
```

##### id?

```ts
id?: string;
```

Custom collector ID. Defaults to `npm`.

##### includeSeries?

```ts
includeSeries?: boolean;
```

Include a daily download series for each package.

###### Default

```ts
false
```

##### includeTotals?

```ts
includeTotals?: boolean;
```

Calculate accumulated downloads from publication date (or `totalRange.start`).

###### Default

```ts
false
```

##### maxSearchPages?

```ts
maxSearchPages?: number;
```

Maximum pages of 250 results fetched per maintainer search.

###### Default

```ts
4
```

##### packages?

```ts
packages?: string[];
```

Explicit list of package names to collect. Useful when search is incomplete.

##### period?

```ts
period?: NpmPeriod;
```

Download period used for point stats and user/scope aggregates.

###### Default

```ts
'last-month'
```

##### scopes?

```ts
scopes?: string[];
```

NPM scopes (with or without `@`) used to discover scoped packages.

##### seriesRange?

```ts
seriesRange?: NpmDateRange;
```

Date range for the download series (`YYYY-MM-DD`). Defaults to the period length
ending today (UTC).

##### totalRange?

```ts
totalRange?: Partial<NpmDateRange>;
```

Optional explicit range for accumulated totals. When `start` is omitted, the
package publication date is used.

##### users?

```ts
users?: string[];
```

NPM usernames used to discover packages with `maintainer:<user>`.

***

### NpmRepository

```ts
type NpmRepository = {
  directory?: string;
  type?: string;
  url?: string;
};
```

#### Properties

##### directory?

```ts
directory?: string;
```

##### type?

```ts
type?: string;
```

##### url?

```ts
url?: string;
```

***

### NpmSeriesPoint

```ts
type NpmSeriesPoint = {
  day: string;
  downloads: number;
};
```

#### Properties

##### day

```ts
day: string;
```

##### downloads

```ts
downloads: number;
```

## References

### default

Renames and re-exports [setNpmPreset](#setnpmpreset)

## Variables

### NPM\_DOWNLOADS\_URL

```ts
const NPM_DOWNLOADS_URL: "https://api.npmjs.org" = 'https://api.npmjs.org';
```

***

### NPM\_REGISTRY\_URL

```ts
const NPM_REGISTRY_URL: "https://registry.npmjs.org" = 'https://registry.npmjs.org';
```
