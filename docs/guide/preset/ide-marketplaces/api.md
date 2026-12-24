# `@collectium/preset-ide-marketplaces` - API documentation

## Classes

### IdeMarketplacesCollector

Multi-marketplace collector for IDE extension metrics.

Uses the public VS Code Marketplace gallery endpoint (best-effort, non-official),
the documented Open VSX REST API and the public JetBrains Marketplace API.
Adapters can be replaced per marketplace through `adapters`.

#### Constructors

##### Constructor

```ts
new IdeMarketplacesCollector(data: IdeMarketplacesPresetData, opts?: IdeMarketplacesCollectorOptions): IdeMarketplacesCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`IdeMarketplacesPresetData`](#idemarketplacespresetdata) |
| `opts?` | [`IdeMarketplacesCollectorOptions`](#idemarketplacescollectoroptions) |

###### Returns

[`IdeMarketplacesCollector`](#idemarketplacescollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<IdeMarketplacesData>;
```

Collect metadata from all configured IDE marketplaces.

###### Returns

`Promise`\<[`IdeMarketplacesData`](#idemarketplacesdata)\>

Normalized extensions and per-target errors.

##### setConfig()

```ts
setConfig(config?: CollectiumConfig): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `config?` | `CollectiumConfig` |

###### Returns

`void`

## Functions

### ideMarketplaceExtensionSchema()

```ts
function ideMarketplaceExtensionSchema(zod?: __module): ZodObject<{
  categories: ZodOptional<ZodArray<ZodString>>;
  compatibleWith: ZodOptional<ZodRecord<ZodString, ZodString>>;
  dependencies: ZodOptional<ZodArray<ZodString>>;
  description: ZodOptional<ZodString>;
  downloads: ZodOptional<ZodNumber>;
  downloadsKind: ZodOptional<ZodEnum<{
     estimate: "estimate";
     exact: "exact";
     range: "range";
     unavailable: "unavailable";
  }>>;
  engines: ZodOptional<ZodRecord<ZodString, ZodString>>;
  extensionKind: ZodOptional<ZodArray<ZodString>>;
  extensionPack: ZodOptional<ZodArray<ZodString>>;
  family: ZodOptional<ZodString>;
  fetchedAt: ZodString;
  homepage: ZodOptional<ZodString>;
  icon: ZodOptional<ZodString>;
  id: ZodString;
  installs: ZodOptional<ZodNumber>;
  license: ZodOptional<ZodString>;
  name: ZodString;
  preRelease: ZodOptional<ZodBoolean>;
  price: ZodOptional<ZodNumber>;
  pricingModel: ZodOptional<ZodString>;
  publisher: ZodOptional<ZodString>;
  publisherVerified: ZodOptional<ZodBoolean>;
  rating: ZodOptional<ZodNumber>;
  ratingsCount: ZodOptional<ZodNumber>;
  releasedAt: ZodOptional<ZodString>;
  repository: ZodOptional<ZodString>;
  reviewsCount: ZodOptional<ZodNumber>;
  series: ZodOptional<ZodArray<ZodObject<{
     channel: ZodOptional<ZodString>;
     date: ZodString;
     downloads: ZodOptional<ZodNumber>;
     installs: ZodOptional<ZodNumber>;
     version: ZodOptional<ZodString>;
  }, $strip>>>;
  seriesKind: ZodOptional<ZodEnum<{
     "release-history": "release-history";
     usage: "usage";
  }>>;
  slug: ZodString;
  sourceUrl: ZodString;
  store: ZodEnum<{
     jetbrains: "jetbrains";
     openvsx: "openvsx";
     vscode: "vscode";
  }>;
  tags: ZodOptional<ZodArray<ZodString>>;
  targetPlatforms: ZodOptional<ZodArray<ZodString>>;
  trendingDaily: ZodOptional<ZodNumber>;
  trendingMonthly: ZodOptional<ZodNumber>;
  trendingWeekly: ZodOptional<ZodNumber>;
  updatedAt: ZodOptional<ZodString>;
  url: ZodString;
  version: ZodOptional<ZodString>;
}, $strip>;
```

Zod schema for a normalized IDE marketplace extension record.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `compatibleWith`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
  `dependencies`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `description`: `ZodOptional`\<`ZodString`\>;
  `downloads`: `ZodOptional`\<`ZodNumber`\>;
  `downloadsKind`: `ZodOptional`\<`ZodEnum`\<\{
     `estimate`: `"estimate"`;
     `exact`: `"exact"`;
     `range`: `"range"`;
     `unavailable`: `"unavailable"`;
  \}\>\>;
  `engines`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
  `extensionKind`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `extensionPack`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `family`: `ZodOptional`\<`ZodString`\>;
  `fetchedAt`: `ZodString`;
  `homepage`: `ZodOptional`\<`ZodString`\>;
  `icon`: `ZodOptional`\<`ZodString`\>;
  `id`: `ZodString`;
  `installs`: `ZodOptional`\<`ZodNumber`\>;
  `license`: `ZodOptional`\<`ZodString`\>;
  `name`: `ZodString`;
  `preRelease`: `ZodOptional`\<`ZodBoolean`\>;
  `price`: `ZodOptional`\<`ZodNumber`\>;
  `pricingModel`: `ZodOptional`\<`ZodString`\>;
  `publisher`: `ZodOptional`\<`ZodString`\>;
  `publisherVerified`: `ZodOptional`\<`ZodBoolean`\>;
  `rating`: `ZodOptional`\<`ZodNumber`\>;
  `ratingsCount`: `ZodOptional`\<`ZodNumber`\>;
  `releasedAt`: `ZodOptional`\<`ZodString`\>;
  `repository`: `ZodOptional`\<`ZodString`\>;
  `reviewsCount`: `ZodOptional`\<`ZodNumber`\>;
  `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
     `channel`: `ZodOptional`\<`ZodString`\>;
     `date`: `ZodString`;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `installs`: `ZodOptional`\<`ZodNumber`\>;
     `version`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>\>;
  `seriesKind`: `ZodOptional`\<`ZodEnum`\<\{
     `"release-history"`: `"release-history"`;
     `usage`: `"usage"`;
  \}\>\>;
  `slug`: `ZodString`;
  `sourceUrl`: `ZodString`;
  `store`: `ZodEnum`\<\{
     `jetbrains`: `"jetbrains"`;
     `openvsx`: `"openvsx"`;
     `vscode`: `"vscode"`;
  \}\>;
  `tags`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `targetPlatforms`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `trendingDaily`: `ZodOptional`\<`ZodNumber`\>;
  `trendingMonthly`: `ZodOptional`\<`ZodNumber`\>;
  `trendingWeekly`: `ZodOptional`\<`ZodNumber`\>;
  `updatedAt`: `ZodOptional`\<`ZodString`\>;
  `url`: `ZodString`;
  `version`: `ZodOptional`\<`ZodString`\>;
\}, `$strip`\>

Zod schema.

***

### ideMarketplacesDataSchema()

```ts
function ideMarketplacesDataSchema(zod?: __module): ZodObject<{
  errors: ZodArray<ZodObject<{
     id: ZodString;
     message: ZodString;
     sourceUrl: ZodOptional<ZodString>;
     store: ZodEnum<{
        jetbrains: "jetbrains";
        openvsx: "openvsx";
        vscode: "vscode";
     }>;
  }, $strip>>;
  extensions: ZodArray<ZodObject<{
     categories: ZodOptional<ZodArray<ZodString>>;
     compatibleWith: ZodOptional<ZodRecord<ZodString, ZodString>>;
     dependencies: ZodOptional<ZodArray<ZodString>>;
     description: ZodOptional<ZodString>;
     downloads: ZodOptional<ZodNumber>;
     downloadsKind: ZodOptional<ZodEnum<{
        estimate: "estimate";
        exact: "exact";
        range: "range";
        unavailable: "unavailable";
     }>>;
     engines: ZodOptional<ZodRecord<ZodString, ZodString>>;
     extensionKind: ZodOptional<ZodArray<ZodString>>;
     extensionPack: ZodOptional<ZodArray<ZodString>>;
     family: ZodOptional<ZodString>;
     fetchedAt: ZodString;
     homepage: ZodOptional<ZodString>;
     icon: ZodOptional<ZodString>;
     id: ZodString;
     installs: ZodOptional<ZodNumber>;
     license: ZodOptional<ZodString>;
     name: ZodString;
     preRelease: ZodOptional<ZodBoolean>;
     price: ZodOptional<ZodNumber>;
     pricingModel: ZodOptional<ZodString>;
     publisher: ZodOptional<ZodString>;
     publisherVerified: ZodOptional<ZodBoolean>;
     rating: ZodOptional<ZodNumber>;
     ratingsCount: ZodOptional<ZodNumber>;
     releasedAt: ZodOptional<ZodString>;
     repository: ZodOptional<ZodString>;
     reviewsCount: ZodOptional<ZodNumber>;
     series: ZodOptional<ZodArray<ZodObject<{
        channel: ZodOptional<ZodString>;
        date: ZodString;
        downloads: ZodOptional<ZodNumber>;
        installs: ZodOptional<ZodNumber>;
        version: ZodOptional<ZodString>;
     }, $strip>>>;
     seriesKind: ZodOptional<ZodEnum<{
        "release-history": "release-history";
        usage: "usage";
     }>>;
     slug: ZodString;
     sourceUrl: ZodString;
     store: ZodEnum<{
        jetbrains: "jetbrains";
        openvsx: "openvsx";
        vscode: "vscode";
     }>;
     tags: ZodOptional<ZodArray<ZodString>>;
     targetPlatforms: ZodOptional<ZodArray<ZodString>>;
     trendingDaily: ZodOptional<ZodNumber>;
     trendingMonthly: ZodOptional<ZodNumber>;
     trendingWeekly: ZodOptional<ZodNumber>;
     updatedAt: ZodOptional<ZodString>;
     url: ZodString;
     version: ZodOptional<ZodString>;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized IDE marketplaces data.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `id`: `ZodString`;
     `message`: `ZodString`;
     `sourceUrl`: `ZodOptional`\<`ZodString`\>;
     `store`: `ZodEnum`\<\{
        `jetbrains`: `"jetbrains"`;
        `openvsx`: `"openvsx"`;
        `vscode`: `"vscode"`;
     \}\>;
  \}, `$strip`\>\>;
  `extensions`: `ZodArray`\<`ZodObject`\<\{
     `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `compatibleWith`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `dependencies`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `downloadsKind`: `ZodOptional`\<`ZodEnum`\<\{
        `estimate`: `"estimate"`;
        `exact`: `"exact"`;
        `range`: `"range"`;
        `unavailable`: `"unavailable"`;
     \}\>\>;
     `engines`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `extensionKind`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `extensionPack`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `family`: `ZodOptional`\<`ZodString`\>;
     `fetchedAt`: `ZodString`;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `icon`: `ZodOptional`\<`ZodString`\>;
     `id`: `ZodString`;
     `installs`: `ZodOptional`\<`ZodNumber`\>;
     `license`: `ZodOptional`\<`ZodString`\>;
     `name`: `ZodString`;
     `preRelease`: `ZodOptional`\<`ZodBoolean`\>;
     `price`: `ZodOptional`\<`ZodNumber`\>;
     `pricingModel`: `ZodOptional`\<`ZodString`\>;
     `publisher`: `ZodOptional`\<`ZodString`\>;
     `publisherVerified`: `ZodOptional`\<`ZodBoolean`\>;
     `rating`: `ZodOptional`\<`ZodNumber`\>;
     `ratingsCount`: `ZodOptional`\<`ZodNumber`\>;
     `releasedAt`: `ZodOptional`\<`ZodString`\>;
     `repository`: `ZodOptional`\<`ZodString`\>;
     `reviewsCount`: `ZodOptional`\<`ZodNumber`\>;
     `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
        `channel`: `ZodOptional`\<`ZodString`\>;
        `date`: `ZodString`;
        `downloads`: `ZodOptional`\<`ZodNumber`\>;
        `installs`: `ZodOptional`\<`ZodNumber`\>;
        `version`: `ZodOptional`\<`ZodString`\>;
     \}, `$strip`\>\>\>;
     `seriesKind`: `ZodOptional`\<`ZodEnum`\<\{
        `"release-history"`: `"release-history"`;
        `usage`: `"usage"`;
     \}\>\>;
     `slug`: `ZodString`;
     `sourceUrl`: `ZodString`;
     `store`: `ZodEnum`\<\{
        `jetbrains`: `"jetbrains"`;
        `openvsx`: `"openvsx"`;
        `vscode`: `"vscode"`;
     \}\>;
     `tags`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `targetPlatforms`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `trendingDaily`: `ZodOptional`\<`ZodNumber`\>;
     `trendingMonthly`: `ZodOptional`\<`ZodNumber`\>;
     `trendingWeekly`: `ZodOptional`\<`ZodNumber`\>;
     `updatedAt`: `ZodOptional`\<`ZodString`\>;
     `url`: `ZodString`;
     `version`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### setIdeMarketplacesPreset()

```ts
function setIdeMarketplacesPreset(data: IdeMarketplacesPresetData): PresetDefinition<IdeMarketplacesData>;
```

Create a reusable multi-marketplace IDE extension preset for `Collectium`.

Supports VS Code Marketplace (public gallery endpoint, best-effort),
Open VSX (documented REST API) and JetBrains Marketplace (public API).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`IdeMarketplacesPresetData`](#idemarketplacespresetdata) | IDE marketplaces options. |

#### Returns

`PresetDefinition`\<[`IdeMarketplacesData`](#idemarketplacesdata)\>

Preset definition.

## Type Aliases

### IdeMarketplace

```ts
type IdeMarketplace = "vscode" | "openvsx" | "jetbrains";
```

***

### IdeMarketplaceAdapter

```ts
type IdeMarketplaceAdapter = (target: IdeMarketplaceTarget, context: IdeMarketplaceAdapterContext) => Promise<IdeMarketplaceAdapterPayload>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `target` | [`IdeMarketplaceTarget`](#idemarketplacetarget) |
| `context` | [`IdeMarketplaceAdapterContext`](#idemarketplaceadaptercontext) |

#### Returns

`Promise`\<[`IdeMarketplaceAdapterPayload`](#idemarketplaceadapterpayload)\>

***

### IdeMarketplaceAdapterContext

```ts
type IdeMarketplaceAdapterContext = {
  fetchedAt: string;
  getJson: <T>(url: string) => Promise<T>;
  includeSeries: boolean;
  locale: string;
  postJson: <T>(url: string, body: unknown, headers?: Record<string, string>) => Promise<T>;
  seriesLimit: number;
};
```

#### Properties

##### fetchedAt

```ts
fetchedAt: string;
```

##### getJson

```ts
getJson: <T>(url: string) => Promise<T>;
```

Shared retry/cache-aware JSON GET helper.

###### Type Parameters

| Type Parameter |
| ------ |
| `T` |

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |

###### Returns

`Promise`\<`T`\>

##### includeSeries

```ts
includeSeries: boolean;
```

##### locale

```ts
locale: string;
```

##### postJson

```ts
postJson: <T>(url: string, body: unknown, headers?: Record<string, string>) => Promise<T>;
```

Shared retry/cache-aware JSON POST helper with optional request headers.

###### Type Parameters

| Type Parameter |
| ------ |
| `T` |

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |
| `body` | `unknown` |
| `headers?` | `Record`\<`string`, `string`\> |

###### Returns

`Promise`\<`T`\>

##### seriesLimit

```ts
seriesLimit: number;
```

***

### IdeMarketplaceAdapterPayload

```ts
type IdeMarketplaceAdapterPayload = Omit<IdeMarketplaceExtension, "store" | "id" | "sourceUrl" | "fetchedAt"> & {
  sourceUrl?: string;
};
```

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `sourceUrl?` | `string` |

***

### IdeMarketplaceDownloadsKind

```ts
type IdeMarketplaceDownloadsKind = "exact" | "range" | "estimate" | "unavailable";
```

***

### IdeMarketplaceExtension

```ts
type IdeMarketplaceExtension = {
  categories?: string[];
  compatibleWith?: Record<string, string>;
  dependencies?: string[];
  description?: string;
  downloads?: number;
  downloadsKind?: IdeMarketplaceDownloadsKind;
  engines?: Record<string, string>;
  extensionKind?: string[];
  extensionPack?: string[];
  family?: string;
  fetchedAt: string;
  homepage?: string;
  icon?: string;
  id: string;
  installs?: number;
  license?: string;
  name: string;
  preRelease?: boolean;
  price?: number;
  pricingModel?: string;
  publisher?: string;
  publisherVerified?: boolean;
  rating?: number;
  ratingsCount?: number;
  releasedAt?: string;
  repository?: string;
  reviewsCount?: number;
  series?: IdeMarketplaceSeriesPoint[];
  seriesKind?: IdeMarketplaceSeriesKind;
  slug: string;
  sourceUrl: string;
  store: IdeMarketplace;
  tags?: string[];
  targetPlatforms?: string[];
  trendingDaily?: number;
  trendingMonthly?: number;
  trendingWeekly?: number;
  updatedAt?: string;
  url: string;
  version?: string;
};
```

#### Properties

##### categories?

```ts
categories?: string[];
```

##### compatibleWith?

```ts
compatibleWith?: Record<string, string>;
```

##### dependencies?

```ts
dependencies?: string[];
```

##### description?

```ts
description?: string;
```

##### downloads?

```ts
downloads?: number;
```

Download counter reported by the marketplace when available.

##### downloadsKind?

```ts
downloadsKind?: IdeMarketplaceDownloadsKind;
```

##### engines?

```ts
engines?: Record<string, string>;
```

##### extensionKind?

```ts
extensionKind?: string[];
```

##### extensionPack?

```ts
extensionPack?: string[];
```

##### family?

```ts
family?: string;
```

##### fetchedAt

```ts
fetchedAt: string;
```

##### homepage?

```ts
homepage?: string;
```

##### icon?

```ts
icon?: string;
```

##### id

```ts
id: string;
```

##### installs?

```ts
installs?: number;
```

Current install counter reported by the marketplace. This is **not** a
count of unique users and is kept separate from `downloads`.

##### license?

```ts
license?: string;
```

##### name

```ts
name: string;
```

##### preRelease?

```ts
preRelease?: boolean;
```

##### price?

```ts
price?: number;
```

##### pricingModel?

```ts
pricingModel?: string;
```

##### publisher?

```ts
publisher?: string;
```

##### publisherVerified?

```ts
publisherVerified?: boolean;
```

##### rating?

```ts
rating?: number;
```

##### ratingsCount?

```ts
ratingsCount?: number;
```

##### releasedAt?

```ts
releasedAt?: string;
```

##### repository?

```ts
repository?: string;
```

##### reviewsCount?

```ts
reviewsCount?: number;
```

##### series?

```ts
series?: IdeMarketplaceSeriesPoint[];
```

Optional release-history points when `includeSeries` is enabled.

##### seriesKind?

```ts
seriesKind?: IdeMarketplaceSeriesKind;
```

##### slug

```ts
slug: string;
```

##### sourceUrl

```ts
sourceUrl: string;
```

URL of the API endpoint used as data source.

##### store

```ts
store: IdeMarketplace;
```

##### tags?

```ts
tags?: string[];
```

##### targetPlatforms?

```ts
targetPlatforms?: string[];
```

##### trendingDaily?

```ts
trendingDaily?: number;
```

Source-provided trend signals. VS Code Marketplace reports relative
trending ratios, not absolute counts.

##### trendingMonthly?

```ts
trendingMonthly?: number;
```

##### trendingWeekly?

```ts
trendingWeekly?: number;
```

##### updatedAt?

```ts
updatedAt?: string;
```

##### url

```ts
url: string;
```

##### version?

```ts
version?: string;
```

***

### IdeMarketplacesCollectorOptions

```ts
type IdeMarketplacesCollectorOptions = {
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

### IdeMarketplacesData

```ts
type IdeMarketplacesData = {
  errors: IdeMarketplacesError[];
  extensions: IdeMarketplaceExtension[];
};
```

#### Properties

##### errors

```ts
errors: IdeMarketplacesError[];
```

##### extensions

```ts
extensions: IdeMarketplaceExtension[];
```

***

### IdeMarketplaceSeriesKind

```ts
type IdeMarketplaceSeriesKind = "release-history" | "usage";
```

***

### IdeMarketplaceSeriesPoint

```ts
type IdeMarketplaceSeriesPoint = {
  channel?: string;
  date: string;
  downloads?: number;
  installs?: number;
  version?: string;
};
```

#### Properties

##### channel?

```ts
channel?: string;
```

Release channel when the marketplace exposes one (for example JetBrains EAP/stable).

##### date

```ts
date: string;
```

ISO date of the release data point.

##### downloads?

```ts
downloads?: number;
```

Reported downloads for the point when available.

##### installs?

```ts
installs?: number;
```

Reported installs for the point when available.

##### version?

```ts
version?: string;
```

Version associated with the release-history point.

***

### IdeMarketplacesError

```ts
type IdeMarketplacesError = {
  id: string;
  message: string;
  sourceUrl?: string;
  store: IdeMarketplace;
};
```

#### Properties

##### id

```ts
id: string;
```

##### message

```ts
message: string;
```

##### sourceUrl?

```ts
sourceUrl?: string;
```

##### store

```ts
store: IdeMarketplace;
```

***

### IdeMarketplacesPresetData

```ts
type IdeMarketplacesPresetData = {
  adapters?: Partial<Record<IdeMarketplace, IdeMarketplaceAdapter>>;
  concurrency?: number;
  extensions?: IdeMarketplaceTarget[];
  includeSeries?: boolean;
  locale?: string;
  seriesLimit?: number;
};
```

#### Properties

##### adapters?

```ts
adapters?: Partial<Record<IdeMarketplace, IdeMarketplaceAdapter>>;
```

Advanced: replace built-in adapters for a marketplace (for official feeds or custom sources).

##### concurrency?

```ts
concurrency?: number;
```

Maximum number of entries processed concurrently.

###### Default

```ts
4
```

##### extensions?

```ts
extensions?: IdeMarketplaceTarget[];
```

Extensions or plugins to query. Each item targets a marketplace and uses
its marketplace-specific identifier.

##### includeSeries?

```ts
includeSeries?: boolean;
```

Include available release-history points.

###### Default

```ts
false
```

##### locale?

```ts
locale?: string;
```

Locale used in request headers and marketplace endpoints.

###### Default

```ts
'en-US'
```

##### seriesLimit?

```ts
seriesLimit?: number;
```

Maximum number of series points per entry, between `1` and `100`.

###### Default

```ts
25
```

***

### IdeMarketplaceTarget

```ts
type IdeMarketplaceTarget = {
  id: string;
  store: IdeMarketplace;
};
```

#### Properties

##### id

```ts
id: string;
```

Marketplace-specific identifier.

- `vscode` and `openvsx`: `publisher.name` (or `publisher/name`).
- `jetbrains`: numeric plugin id or plugin `xmlId`.

##### store

```ts
store: IdeMarketplace;
```

Marketplace to query.

## References

### default

Renames and re-exports [setIdeMarketplacesPreset](#setidemarketplacespreset)

## Variables

### DEFAULT\_ADAPTERS

```ts
const DEFAULT_ADAPTERS: Record<IdeMarketplace, IdeMarketplaceAdapter>;
```

***

### IDE\_MARKETPLACES

```ts
const IDE_MARKETPLACES: readonly ["vscode", "openvsx", "jetbrains"];
```

***

### JETBRAINS\_MARKETPLACE\_API\_URL

```ts
const JETBRAINS_MARKETPLACE_API_URL: "https://plugins.jetbrains.com/api" = 'https://plugins.jetbrains.com/api';
```

***

### OPEN\_VSX\_API\_URL

```ts
const OPEN_VSX_API_URL: "https://open-vsx.org/api" = 'https://open-vsx.org/api';
```

***

### VSCODE\_MARKETPLACE\_API\_URL

```ts
const VSCODE_MARKETPLACE_API_URL: "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery" = 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery';
```
