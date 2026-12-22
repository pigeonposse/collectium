# `@collectium/preset-crates` - API documentation

## Classes

### CratesCollector

Collector for crates.io package metadata and download statistics.

#### Constructors

##### Constructor

```ts
new CratesCollector(data: CratesPresetData, opts?: CratesCollectorOptions): CratesCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`CratesPresetData`](#cratespresetdata) |
| `opts?` | [`CratesCollectorOptions`](#cratescollectoroptions) |

###### Returns

[`CratesCollector`](#cratescollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<CratesData>;
```

Collect crate metadata and download statistics.

###### Returns

`Promise`\<[`CratesData`](#cratesdata)\>

Normalized crates.io data.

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

### cratesDataSchema()

```ts
function cratesDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     ranking: ZodArray<ZodObject<{
        downloads: ZodNumber;
        name: ZodString;
     }, $strip>>;
     totalDownloads: ZodNumber;
     totalPackages: ZodNumber;
     totalRecentDownloads: ZodNumber;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        metadata: "metadata";
        search: "search";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  packages: ZodRecord<ZodString, ZodObject<{
     metadata: ZodOptional<ZodObject<{
        categories: ZodOptional<ZodArray<ZodString>>;
        createdAt: ZodOptional<ZodString>;
        description: ZodOptional<ZodString>;
        documentation: ZodOptional<ZodString>;
        downloads: ZodNumber;
        homepage: ZodOptional<ZodString>;
        keywords: ZodOptional<ZodArray<ZodString>>;
        maxStableVersion: ZodOptional<ZodString>;
        maxVersion: ZodOptional<ZodString>;
        name: ZodString;
        newestVersion: ZodOptional<ZodString>;
        recentDownloads: ZodOptional<ZodNumber>;
        repository: ZodOptional<ZodString>;
        updatedAt: ZodOptional<ZodString>;
        versionsCount: ZodOptional<ZodNumber>;
     }, $strip>>;
     name: ZodString;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized crates.io data.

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
     `totalDownloads`: `ZodNumber`;
     `totalPackages`: `ZodNumber`;
     `totalRecentDownloads`: `ZodNumber`;
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `metadata`: `"metadata"`;
        `search`: `"search"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `packages`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `metadata`: `ZodOptional`\<`ZodObject`\<\{
        `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `createdAt`: `ZodOptional`\<`ZodString`\>;
        `description`: `ZodOptional`\<`ZodString`\>;
        `documentation`: `ZodOptional`\<`ZodString`\>;
        `downloads`: `ZodNumber`;
        `homepage`: `ZodOptional`\<`ZodString`\>;
        `keywords`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `maxStableVersion`: `ZodOptional`\<`ZodString`\>;
        `maxVersion`: `ZodOptional`\<`ZodString`\>;
        `name`: `ZodString`;
        `newestVersion`: `ZodOptional`\<`ZodString`\>;
        `recentDownloads`: `ZodOptional`\<`ZodNumber`\>;
        `repository`: `ZodOptional`\<`ZodString`\>;
        `updatedAt`: `ZodOptional`\<`ZodString`\>;
        `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `name`: `ZodString`;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### setCratesPreset()

```ts
function setCratesPreset(data: CratesPresetData): PresetDefinition<CratesData>;
```

Create a reusable crates.io preset for `Collectium`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`CratesPresetData`](#cratespresetdata) | crates.io options. |

#### Returns

`PresetDefinition`\<[`CratesData`](#cratesdata)\>

Preset definition.

## Type Aliases

### CratesCollectorOptions

```ts
type CratesCollectorOptions = {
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

### CratesData

```ts
type CratesData = {
  aggregates: {
     ranking: {
        downloads: number;
        name: string;
     }[];
     totalDownloads: number;
     totalPackages: number;
     totalRecentDownloads: number;
  };
  errors: CratesError[];
  packages: Record<string, CratesPackage>;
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
  totalDownloads: number;
  totalPackages: number;
  totalRecentDownloads: number;
};
```

###### ranking

```ts
ranking: {
  downloads: number;
  name: string;
}[];
```

###### totalDownloads

```ts
totalDownloads: number;
```

###### totalPackages

```ts
totalPackages: number;
```

###### totalRecentDownloads

```ts
totalRecentDownloads: number;
```

##### errors

```ts
errors: CratesError[];
```

##### packages

```ts
packages: Record<string, CratesPackage>;
```

***

### CratesError

```ts
type CratesError = {
  message: string;
  source: CratesErrorSource;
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
source: CratesErrorSource;
```

##### target?

```ts
target?: string;
```

***

### CratesErrorSource

```ts
type CratesErrorSource = "metadata" | "search";
```

***

### CratesPackage

```ts
type CratesPackage = {
  metadata?: {
     categories?: string[];
     createdAt?: string;
     description?: string;
     documentation?: string;
     downloads: number;
     homepage?: string;
     keywords?: string[];
     maxStableVersion?: string;
     maxVersion?: string;
     name: string;
     newestVersion?: string;
     recentDownloads?: number;
     repository?: string;
     updatedAt?: string;
     versionsCount?: number;
  };
  name: string;
};
```

#### Properties

##### metadata?

```ts
metadata?: {
  categories?: string[];
  createdAt?: string;
  description?: string;
  documentation?: string;
  downloads: number;
  homepage?: string;
  keywords?: string[];
  maxStableVersion?: string;
  maxVersion?: string;
  name: string;
  newestVersion?: string;
  recentDownloads?: number;
  repository?: string;
  updatedAt?: string;
  versionsCount?: number;
};
```

###### categories?

```ts
categories?: string[];
```

###### createdAt?

```ts
createdAt?: string;
```

###### description?

```ts
description?: string;
```

###### documentation?

```ts
documentation?: string;
```

###### downloads

```ts
downloads: number;
```

###### homepage?

```ts
homepage?: string;
```

###### keywords?

```ts
keywords?: string[];
```

###### maxStableVersion?

```ts
maxStableVersion?: string;
```

###### maxVersion?

```ts
maxVersion?: string;
```

###### name

```ts
name: string;
```

###### newestVersion?

```ts
newestVersion?: string;
```

###### recentDownloads?

```ts
recentDownloads?: number;
```

###### repository?

```ts
repository?: string;
```

###### updatedAt?

```ts
updatedAt?: string;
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

### CratesPresetData

```ts
type CratesPresetData = {
  concurrency?: number;
  crates?: string[];
  maxSearchPages?: number;
  search?: string[];
};
```

#### Properties

##### concurrency?

```ts
concurrency?: number;
```

Maximum concurrent crate requests.

###### Default

```ts
4
```

##### crates?

```ts
crates?: string[];
```

Explicit crate names.

##### maxSearchPages?

```ts
maxSearchPages?: number;
```

Maximum search result pages fetched per query.

###### Default

```ts
2
```

##### search?

```ts
search?: string[];
```

Search queries used to discover crates through crates.io search.

## References

### default

Renames and re-exports [setCratesPreset](#setcratespreset)

## Variables

### CRATES\_API\_URL

```ts
const CRATES_API_URL: "https://crates.io/api/v1" = 'https://crates.io/api/v1';
```
