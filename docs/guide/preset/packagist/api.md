# `@collectium/preset-packagist` - API documentation

## Classes

### PackagistCollector

Collector for Packagist/Composer package metadata and download stats.

#### Constructors

##### Constructor

```ts
new PackagistCollector(data: PackagistPresetData, opts?: PackagistCollectorOptions): PackagistCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`PackagistPresetData`](#packagistpresetdata) |
| `opts?` | [`PackagistCollectorOptions`](#packagistcollectoroptions) |

###### Returns

[`PackagistCollector`](#packagistcollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<PackagistData>;
```

Collect package metadata and download statistics.

###### Returns

`Promise`\<[`PackagistData`](#packagistdata)\>

Normalized Packagist data.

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

### packagistDataSchema()

```ts
function packagistDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     ranking: ZodArray<ZodObject<{
        downloads: ZodNumber;
        name: ZodString;
     }, $strip>>;
     totalDailyDownloads: ZodNumber;
     totalDownloads: ZodNumber;
     totalMonthlyDownloads: ZodNumber;
     totalPackages: ZodNumber;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        downloads: "downloads";
        metadata: "metadata";
        search: "search";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  packages: ZodRecord<ZodString, ZodObject<{
     downloads: ZodOptional<ZodObject<{
        daily: ZodOptional<ZodNumber>;
        monthly: ZodOptional<ZodNumber>;
        total: ZodOptional<ZodNumber>;
     }, $strip>>;
     metadata: ZodOptional<ZodObject<{
        abandoned: ZodOptional<ZodUnion<readonly [..., ...]>>;
        authors: ZodOptional<ZodArray<ZodObject<..., ...>>>;
        description: ZodOptional<ZodString>;
        homepage: ZodOptional<ZodString>;
        keywords: ZodOptional<ZodArray<ZodString>>;
        latestVersion: ZodOptional<ZodString>;
        license: ZodOptional<ZodArray<ZodString>>;
        name: ZodString;
        publishedAt: ZodOptional<ZodString>;
        repository: ZodOptional<ZodString>;
        type: ZodOptional<ZodString>;
        versionsCount: ZodOptional<ZodNumber>;
     }, $strip>>;
     name: ZodString;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized Packagist data.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `aggregates`: `ZodObject`\<\{
     `ranking`: `ZodArray`\<`ZodObject`\<\{
        `downloads`: `ZodNumber`;
        `name`: `ZodString`;
     \}, `$strip`\>\>;
     `totalDailyDownloads`: `ZodNumber`;
     `totalDownloads`: `ZodNumber`;
     `totalMonthlyDownloads`: `ZodNumber`;
     `totalPackages`: `ZodNumber`;
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `downloads`: `"downloads"`;
        `metadata`: `"metadata"`;
        `search`: `"search"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `packages`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `downloads`: `ZodOptional`\<`ZodObject`\<\{
        `daily`: `ZodOptional`\<`ZodNumber`\>;
        `monthly`: `ZodOptional`\<`ZodNumber`\>;
        `total`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `metadata`: `ZodOptional`\<`ZodObject`\<\{
        `abandoned`: `ZodOptional`\<`ZodUnion`\<readonly \[..., ...\]\>\>;
        `authors`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<..., ...\>\>\>;
        `description`: `ZodOptional`\<`ZodString`\>;
        `homepage`: `ZodOptional`\<`ZodString`\>;
        `keywords`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `latestVersion`: `ZodOptional`\<`ZodString`\>;
        `license`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `name`: `ZodString`;
        `publishedAt`: `ZodOptional`\<`ZodString`\>;
        `repository`: `ZodOptional`\<`ZodString`\>;
        `type`: `ZodOptional`\<`ZodString`\>;
        `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `name`: `ZodString`;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### setPackagistPreset()

```ts
function setPackagistPreset(data: PackagistPresetData): PresetDefinition<PackagistData>;
```

Create a reusable Packagist/Composer preset for `Collectium`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`PackagistPresetData`](#packagistpresetdata) | Packagist options. |

#### Returns

`PresetDefinition`\<[`PackagistData`](#packagistdata)\>

Preset definition.

## Type Aliases

### PackagistAuthor

```ts
type PackagistAuthor = {
  email?: string;
  homepage?: string;
  name?: string;
  role?: string;
};
```

#### Properties

##### email?

```ts
email?: string;
```

##### homepage?

```ts
homepage?: string;
```

##### name?

```ts
name?: string;
```

##### role?

```ts
role?: string;
```

***

### PackagistCollectorOptions

```ts
type PackagistCollectorOptions = {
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

### PackagistData

```ts
type PackagistData = {
  aggregates: {
     ranking: {
        downloads: number;
        name: string;
     }[];
     totalDailyDownloads: number;
     totalDownloads: number;
     totalMonthlyDownloads: number;
     totalPackages: number;
  };
  errors: PackagistError[];
  packages: Record<string, PackagistPackage>;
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
  totalDailyDownloads: number;
  totalDownloads: number;
  totalMonthlyDownloads: number;
  totalPackages: number;
};
```

###### ranking

```ts
ranking: {
  downloads: number;
  name: string;
}[];
```

###### totalDailyDownloads

```ts
totalDailyDownloads: number;
```

###### totalDownloads

```ts
totalDownloads: number;
```

###### totalMonthlyDownloads

```ts
totalMonthlyDownloads: number;
```

###### totalPackages

```ts
totalPackages: number;
```

##### errors

```ts
errors: PackagistError[];
```

##### packages

```ts
packages: Record<string, PackagistPackage>;
```

***

### PackagistError

```ts
type PackagistError = {
  message: string;
  source: PackagistErrorSource;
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
source: PackagistErrorSource;
```

##### target?

```ts
target?: string;
```

***

### PackagistErrorSource

```ts
type PackagistErrorSource = "metadata" | "downloads" | "search";
```

***

### PackagistPackage

```ts
type PackagistPackage = {
  downloads?: {
     daily?: number;
     monthly?: number;
     total?: number;
  };
  metadata?: {
     abandoned?: boolean | string;
     authors?: PackagistAuthor[];
     description?: string;
     homepage?: string;
     keywords?: string[];
     latestVersion?: string;
     license?: string[];
     name: string;
     publishedAt?: string;
     repository?: string;
     type?: string;
     versionsCount?: number;
  };
  name: string;
};
```

#### Properties

##### downloads?

```ts
downloads?: {
  daily?: number;
  monthly?: number;
  total?: number;
};
```

###### daily?

```ts
daily?: number;
```

###### monthly?

```ts
monthly?: number;
```

###### total?

```ts
total?: number;
```

##### metadata?

```ts
metadata?: {
  abandoned?: boolean | string;
  authors?: PackagistAuthor[];
  description?: string;
  homepage?: string;
  keywords?: string[];
  latestVersion?: string;
  license?: string[];
  name: string;
  publishedAt?: string;
  repository?: string;
  type?: string;
  versionsCount?: number;
};
```

###### abandoned?

```ts
abandoned?: boolean | string;
```

###### authors?

```ts
authors?: PackagistAuthor[];
```

###### description?

```ts
description?: string;
```

###### homepage?

```ts
homepage?: string;
```

###### keywords?

```ts
keywords?: string[];
```

###### latestVersion?

```ts
latestVersion?: string;
```

###### license?

```ts
license?: string[];
```

###### name

```ts
name: string;
```

###### publishedAt?

```ts
publishedAt?: string;
```

###### repository?

```ts
repository?: string;
```

###### type?

```ts
type?: string;
```

###### versionsCount?

```ts
versionsCount?: number;
```

##### name

```ts
name: string;
```

***

### PackagistPresetData

```ts
type PackagistPresetData = {
  concurrency?: number;
  maxSearchPages?: number;
  packages?: string[];
  search?: string[];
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

##### maxSearchPages?

```ts
maxSearchPages?: number;
```

Maximum search result pages fetched per query.

###### Default

```ts
2
```

##### packages?

```ts
packages?: string[];
```

Explicit Composer package names (`vendor/package`).

##### search?

```ts
search?: string[];
```

Search queries used to discover packages through Packagist search.

## References

### default

Renames and re-exports [setPackagistPreset](#setpackagistpreset)

## Variables

### PACKAGIST\_API\_URL

```ts
const PACKAGIST_API_URL: "https://packagist.org" = 'https://packagist.org';
```

***

### PACKAGIST\_REPO\_URL

```ts
const PACKAGIST_REPO_URL: "https://repo.packagist.org" = 'https://repo.packagist.org';
```
