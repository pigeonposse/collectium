# `@collectium/preset-browser-stores` - API documentation

## Classes

### BrowserStoresCollector

Multi-store collector for browser extension metrics.

Each store uses its public API when available (Firefox AMO, Safari/App Store)
and a best-effort HTML adapter otherwise (Chrome Web Store, Edge Add-ons,
Opera Add-ons). Adapters can be replaced per store through `adapters`.

#### Constructors

##### Constructor

```ts
new BrowserStoresCollector(data: BrowserStoresPresetData, opts?: BrowserStoresCollectorOptions): BrowserStoresCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`BrowserStoresPresetData`](#browserstorespresetdata) |
| `opts?` | [`BrowserStoresCollectorOptions`](#browserstorescollectoroptions) |

###### Returns

[`BrowserStoresCollector`](#browserstorescollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<BrowserStoresData>;
```

Collect metadata from all configured browser extension stores.

###### Returns

`Promise`\<[`BrowserStoresData`](#browserstoresdata)\>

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

### browserStoreExtensionSchema()

```ts
function browserStoreExtensionSchema(zod?: __module): ZodObject<{
  categories: ZodOptional<ZodArray<ZodString>>;
  compatibleBrowsers: ZodOptional<ZodArray<ZodString>>;
  description: ZodOptional<ZodString>;
  developer: ZodOptional<ZodString>;
  downloads: ZodOptional<ZodNumber>;
  downloadsKind: ZodOptional<ZodEnum<{
     estimate: "estimate";
     exact: "exact";
     range: "range";
     unavailable: "unavailable";
  }>>;
  featured: ZodOptional<ZodBoolean>;
  fetchedAt: ZodString;
  hostPermissions: ZodOptional<ZodArray<ZodString>>;
  icon: ZodOptional<ZodString>;
  id: ZodString;
  manifestVersion: ZodOptional<ZodNumber>;
  name: ZodString;
  permissions: ZodOptional<ZodArray<ZodString>>;
  price: ZodOptional<ZodNumber>;
  rating: ZodOptional<ZodNumber>;
  ratingsCount: ZodOptional<ZodNumber>;
  reviewsCount: ZodOptional<ZodNumber>;
  series: ZodOptional<ZodArray<ZodObject<{
     date: ZodString;
     downloads: ZodOptional<ZodNumber>;
     users: ZodOptional<ZodNumber>;
     version: ZodOptional<ZodString>;
  }, $strip>>>;
  seriesKind: ZodOptional<ZodEnum<{
     "release-history": "release-history";
     usage: "usage";
  }>>;
  slug: ZodString;
  sourceUrl: ZodString;
  store: ZodEnum<{
     chrome: "chrome";
     edge: "edge";
     firefox: "firefox";
     opera: "opera";
     safari: "safari";
  }>;
  updatedAt: ZodOptional<ZodString>;
  url: ZodString;
  users: ZodOptional<ZodUnion<readonly [ZodNumber, ZodString]>>;
  version: ZodOptional<ZodString>;
  weeklyDownloads: ZodOptional<ZodNumber>;
}, $strip>;
```

Zod schema for a normalized browser extension record.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `compatibleBrowsers`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `description`: `ZodOptional`\<`ZodString`\>;
  `developer`: `ZodOptional`\<`ZodString`\>;
  `downloads`: `ZodOptional`\<`ZodNumber`\>;
  `downloadsKind`: `ZodOptional`\<`ZodEnum`\<\{
     `estimate`: `"estimate"`;
     `exact`: `"exact"`;
     `range`: `"range"`;
     `unavailable`: `"unavailable"`;
  \}\>\>;
  `featured`: `ZodOptional`\<`ZodBoolean`\>;
  `fetchedAt`: `ZodString`;
  `hostPermissions`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `icon`: `ZodOptional`\<`ZodString`\>;
  `id`: `ZodString`;
  `manifestVersion`: `ZodOptional`\<`ZodNumber`\>;
  `name`: `ZodString`;
  `permissions`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
  `price`: `ZodOptional`\<`ZodNumber`\>;
  `rating`: `ZodOptional`\<`ZodNumber`\>;
  `ratingsCount`: `ZodOptional`\<`ZodNumber`\>;
  `reviewsCount`: `ZodOptional`\<`ZodNumber`\>;
  `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
     `date`: `ZodString`;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `users`: `ZodOptional`\<`ZodNumber`\>;
     `version`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>\>;
  `seriesKind`: `ZodOptional`\<`ZodEnum`\<\{
     `"release-history"`: `"release-history"`;
     `usage`: `"usage"`;
  \}\>\>;
  `slug`: `ZodString`;
  `sourceUrl`: `ZodString`;
  `store`: `ZodEnum`\<\{
     `chrome`: `"chrome"`;
     `edge`: `"edge"`;
     `firefox`: `"firefox"`;
     `opera`: `"opera"`;
     `safari`: `"safari"`;
  \}\>;
  `updatedAt`: `ZodOptional`\<`ZodString`\>;
  `url`: `ZodString`;
  `users`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>\>;
  `version`: `ZodOptional`\<`ZodString`\>;
  `weeklyDownloads`: `ZodOptional`\<`ZodNumber`\>;
\}, `$strip`\>

Zod schema.

***

### browserStoresDataSchema()

```ts
function browserStoresDataSchema(zod?: __module): ZodObject<{
  errors: ZodArray<ZodObject<{
     id: ZodString;
     message: ZodString;
     sourceUrl: ZodOptional<ZodString>;
     store: ZodEnum<{
        chrome: "chrome";
        edge: "edge";
        firefox: "firefox";
        opera: "opera";
        safari: "safari";
     }>;
  }, $strip>>;
  extensions: ZodArray<ZodObject<{
     categories: ZodOptional<ZodArray<ZodString>>;
     compatibleBrowsers: ZodOptional<ZodArray<ZodString>>;
     description: ZodOptional<ZodString>;
     developer: ZodOptional<ZodString>;
     downloads: ZodOptional<ZodNumber>;
     downloadsKind: ZodOptional<ZodEnum<{
        estimate: "estimate";
        exact: "exact";
        range: "range";
        unavailable: "unavailable";
     }>>;
     featured: ZodOptional<ZodBoolean>;
     fetchedAt: ZodString;
     hostPermissions: ZodOptional<ZodArray<ZodString>>;
     icon: ZodOptional<ZodString>;
     id: ZodString;
     manifestVersion: ZodOptional<ZodNumber>;
     name: ZodString;
     permissions: ZodOptional<ZodArray<ZodString>>;
     price: ZodOptional<ZodNumber>;
     rating: ZodOptional<ZodNumber>;
     ratingsCount: ZodOptional<ZodNumber>;
     reviewsCount: ZodOptional<ZodNumber>;
     series: ZodOptional<ZodArray<ZodObject<{
        date: ZodString;
        downloads: ZodOptional<ZodNumber>;
        users: ZodOptional<ZodNumber>;
        version: ZodOptional<ZodString>;
     }, $strip>>>;
     seriesKind: ZodOptional<ZodEnum<{
        "release-history": "release-history";
        usage: "usage";
     }>>;
     slug: ZodString;
     sourceUrl: ZodString;
     store: ZodEnum<{
        chrome: "chrome";
        edge: "edge";
        firefox: "firefox";
        opera: "opera";
        safari: "safari";
     }>;
     updatedAt: ZodOptional<ZodString>;
     url: ZodString;
     users: ZodOptional<ZodUnion<readonly [ZodNumber, ZodString]>>;
     version: ZodOptional<ZodString>;
     weeklyDownloads: ZodOptional<ZodNumber>;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized browser stores data.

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
        `chrome`: `"chrome"`;
        `edge`: `"edge"`;
        `firefox`: `"firefox"`;
        `opera`: `"opera"`;
        `safari`: `"safari"`;
     \}\>;
  \}, `$strip`\>\>;
  `extensions`: `ZodArray`\<`ZodObject`\<\{
     `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `compatibleBrowsers`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `developer`: `ZodOptional`\<`ZodString`\>;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `downloadsKind`: `ZodOptional`\<`ZodEnum`\<\{
        `estimate`: `"estimate"`;
        `exact`: `"exact"`;
        `range`: `"range"`;
        `unavailable`: `"unavailable"`;
     \}\>\>;
     `featured`: `ZodOptional`\<`ZodBoolean`\>;
     `fetchedAt`: `ZodString`;
     `hostPermissions`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `icon`: `ZodOptional`\<`ZodString`\>;
     `id`: `ZodString`;
     `manifestVersion`: `ZodOptional`\<`ZodNumber`\>;
     `name`: `ZodString`;
     `permissions`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `price`: `ZodOptional`\<`ZodNumber`\>;
     `rating`: `ZodOptional`\<`ZodNumber`\>;
     `ratingsCount`: `ZodOptional`\<`ZodNumber`\>;
     `reviewsCount`: `ZodOptional`\<`ZodNumber`\>;
     `series`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
        `date`: `ZodString`;
        `downloads`: `ZodOptional`\<`ZodNumber`\>;
        `users`: `ZodOptional`\<`ZodNumber`\>;
        `version`: `ZodOptional`\<`ZodString`\>;
     \}, `$strip`\>\>\>;
     `seriesKind`: `ZodOptional`\<`ZodEnum`\<\{
        `"release-history"`: `"release-history"`;
        `usage`: `"usage"`;
     \}\>\>;
     `slug`: `ZodString`;
     `sourceUrl`: `ZodString`;
     `store`: `ZodEnum`\<\{
        `chrome`: `"chrome"`;
        `edge`: `"edge"`;
        `firefox`: `"firefox"`;
        `opera`: `"opera"`;
        `safari`: `"safari"`;
     \}\>;
     `updatedAt`: `ZodOptional`\<`ZodString`\>;
     `url`: `ZodString`;
     `users`: `ZodOptional`\<`ZodUnion`\<readonly \[`ZodNumber`, `ZodString`\]\>\>;
     `version`: `ZodOptional`\<`ZodString`\>;
     `weeklyDownloads`: `ZodOptional`\<`ZodNumber`\>;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### setBrowserStoresPreset()

```ts
function setBrowserStoresPreset(data: BrowserStoresPresetData): PresetDefinition<BrowserStoresData>;
```

Create a reusable multi-store browser extension preset for `Collectium`.

Supports Firefox Add-ons (AMO API v5), Safari/App Store (iTunes lookup API),
and best-effort HTML adapters for Chrome Web Store, Microsoft Edge Add-ons
and Opera Add-ons.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`BrowserStoresPresetData`](#browserstorespresetdata) | Browser stores options. |

#### Returns

`PresetDefinition`\<[`BrowserStoresData`](#browserstoresdata)\>

Preset definition.

## Type Aliases

### BrowserStore

```ts
type BrowserStore = "firefox" | "chrome" | "edge" | "safari" | "opera";
```

***

### BrowserStoreAdapter

```ts
type BrowserStoreAdapter = (target: BrowserStoreTarget, context: BrowserStoreAdapterContext) => Promise<BrowserStoreAdapterPayload>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `target` | [`BrowserStoreTarget`](#browserstoretarget) |
| `context` | [`BrowserStoreAdapterContext`](#browserstoreadaptercontext) |

#### Returns

`Promise`\<[`BrowserStoreAdapterPayload`](#browserstoreadapterpayload)\>

***

### BrowserStoreAdapterContext

```ts
type BrowserStoreAdapterContext = {
  country: string;
  fetchedAt: string;
  getJson: <T>(url: string) => Promise<T>;
  getText: (url: string) => Promise<string>;
  includeSeries: boolean;
  locale: string;
};
```

#### Properties

##### country

```ts
country: string;
```

##### fetchedAt

```ts
fetchedAt: string;
```

##### getJson

```ts
getJson: <T>(url: string) => Promise<T>;
```

Shared retry/cache-aware JSON request helper.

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

##### getText

```ts
getText: (url: string) => Promise<string>;
```

Shared retry/cache-aware HTML/text request helper.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `url` | `string` |

###### Returns

`Promise`\<`string`\>

##### includeSeries

```ts
includeSeries: boolean;
```

##### locale

```ts
locale: string;
```

***

### BrowserStoreAdapterPayload

```ts
type BrowserStoreAdapterPayload = Omit<BrowserStoreExtension, "store" | "id" | "sourceUrl" | "fetchedAt"> & {
  sourceUrl?: string;
};
```

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `sourceUrl?` | `string` |

***

### BrowserStoreDownloadsKind

```ts
type BrowserStoreDownloadsKind = "exact" | "range" | "estimate" | "unavailable";
```

***

### BrowserStoreExtension

```ts
type BrowserStoreExtension = {
  categories?: string[];
  compatibleBrowsers?: string[];
  description?: string;
  developer?: string;
  downloads?: number;
  downloadsKind?: BrowserStoreDownloadsKind;
  featured?: boolean;
  fetchedAt: string;
  hostPermissions?: string[];
  icon?: string;
  id: string;
  manifestVersion?: number;
  name: string;
  permissions?: string[];
  price?: number;
  rating?: number;
  ratingsCount?: number;
  reviewsCount?: number;
  series?: BrowserStoreSeriesPoint[];
  seriesKind?: BrowserStoreSeriesKind;
  slug: string;
  sourceUrl: string;
  store: BrowserStore;
  updatedAt?: string;
  url: string;
  users?: number | string;
  version?: string;
  weeklyDownloads?: number;
};
```

#### Properties

##### categories?

```ts
categories?: string[];
```

##### compatibleBrowsers?

```ts
compatibleBrowsers?: string[];
```

##### description?

```ts
description?: string;
```

##### developer?

```ts
developer?: string;
```

##### downloads?

```ts
downloads?: number;
```

Cumulative downloads when exposed by the store.

##### downloadsKind?

```ts
downloadsKind?: BrowserStoreDownloadsKind;
```

##### featured?

```ts
featured?: boolean;
```

##### fetchedAt

```ts
fetchedAt: string;
```

##### hostPermissions?

```ts
hostPermissions?: string[];
```

##### icon?

```ts
icon?: string;
```

##### id

```ts
id: string;
```

##### manifestVersion?

```ts
manifestVersion?: number;
```

##### name

```ts
name: string;
```

##### permissions?

```ts
permissions?: string[];
```

##### price?

```ts
price?: number;
```

##### rating?

```ts
rating?: number;
```

##### ratingsCount?

```ts
ratingsCount?: number;
```

##### reviewsCount?

```ts
reviewsCount?: number;
```

##### series?

```ts
series?: BrowserStoreSeriesPoint[];
```

Optional series points when `includeSeries` is enabled and a source is available.

##### seriesKind?

```ts
seriesKind?: BrowserStoreSeriesKind;
```

##### slug

```ts
slug: string;
```

##### sourceUrl

```ts
sourceUrl: string;
```

URL of the API endpoint or HTML listing used as data source.

##### store

```ts
store: BrowserStore;
```

##### updatedAt?

```ts
updatedAt?: string;
```

##### url

```ts
url: string;
```

##### users?

```ts
users?: number | string;
```

Current users as reported by the store (number or textual range such as `10,000+`).

##### version?

```ts
version?: string;
```

##### weeklyDownloads?

```ts
weeklyDownloads?: number;
```

Downloads in the last week when the store reports a rolling window instead of a total.

***

### BrowserStoresCollectorOptions

```ts
type BrowserStoresCollectorOptions = {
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

### BrowserStoresData

```ts
type BrowserStoresData = {
  errors: BrowserStoresError[];
  extensions: BrowserStoreExtension[];
};
```

#### Properties

##### errors

```ts
errors: BrowserStoresError[];
```

##### extensions

```ts
extensions: BrowserStoreExtension[];
```

***

### BrowserStoreSeriesKind

```ts
type BrowserStoreSeriesKind = "release-history" | "usage";
```

***

### BrowserStoreSeriesPoint

```ts
type BrowserStoreSeriesPoint = {
  date: string;
  downloads?: number;
  users?: number;
  version?: string;
};
```

#### Properties

##### date

```ts
date: string;
```

ISO date of the data point.

##### downloads?

```ts
downloads?: number;
```

Reported downloads for the point when available.

##### users?

```ts
users?: number;
```

Reported users for the point when available.

##### version?

```ts
version?: string;
```

Version associated with a release-history point.

***

### BrowserStoresError

```ts
type BrowserStoresError = {
  id: string;
  message: string;
  sourceUrl?: string;
  store: BrowserStore;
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
store: BrowserStore;
```

***

### BrowserStoresPresetData

```ts
type BrowserStoresPresetData = {
  adapters?: Partial<Record<BrowserStore, BrowserStoreAdapter>>;
  concurrency?: number;
  country?: string;
  extensions?: BrowserStoreTarget[];
  includeSeries?: boolean;
  locale?: string;
};
```

#### Properties

##### adapters?

```ts
adapters?: Partial<Record<BrowserStore, BrowserStoreAdapter>>;
```

Advanced: replace built-in adapters for a store (for official feeds or custom sources).

##### concurrency?

```ts
concurrency?: number;
```

Maximum number of extensions processed concurrently.

###### Default

```ts
4
```

##### country?

```ts
country?: string;
```

Country used by Safari/App Store lookup.

###### Default

```ts
'us'
```

##### extensions?

```ts
extensions?: BrowserStoreTarget[];
```

Extensions to query. Each item targets a store and uses its store-specific identifier.

##### includeSeries?

```ts
includeSeries?: boolean;
```

Include available historical points. Firefox AMO adds public release history.

###### Default

```ts
false
```

##### locale?

```ts
locale?: string;
```

Locale used by store APIs and pages.

###### Default

```ts
'en-US'
```

***

### BrowserStoreTarget

```ts
type BrowserStoreTarget = {
  id: string;
  slug?: string;
  store: BrowserStore;
};
```

#### Properties

##### id

```ts
id: string;
```

Store-specific identifier (Firefox slug/GUID, Chrome/Edge ID, App Store ID or Opera slug).

##### slug?

```ts
slug?: string;
```

Optional listing slug. Used in URLs when the store supports slug + id pairs.

##### store

```ts
store: BrowserStore;
```

Store to query.

## References

### default

Renames and re-exports [setBrowserStoresPreset](#setbrowserstorespreset)

## Variables

### BROWSER\_STORES

```ts
const BROWSER_STORES: readonly ["firefox", "chrome", "edge", "safari", "opera"];
```

***

### DEFAULT\_ADAPTERS

```ts
const DEFAULT_ADAPTERS: Record<BrowserStore, BrowserStoreAdapter>;
```

***

### FIREFOX\_ADDONS\_API\_URL

```ts
const FIREFOX_ADDONS_API_URL: "https://addons.mozilla.org/api/v5" = 'https://addons.mozilla.org/api/v5';
```

***

### ITUNES\_LOOKUP\_URL

```ts
const ITUNES_LOOKUP_URL: "https://itunes.apple.com/lookup" = 'https://itunes.apple.com/lookup';
```
