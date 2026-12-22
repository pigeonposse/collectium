# `@collectium/preset-pypi` - API documentation

## Classes

### PyPiCollector

Collector for PyPI package metadata and pypistats download statistics.

#### Constructors

##### Constructor

```ts
new PyPiCollector(data: PyPiPresetData, opts?: PyPiCollectorOptions): PyPiCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`PyPiPresetData`](#pypipresetdata) |
| `opts?` | [`PyPiCollectorOptions`](#pypicollectoroptions) |

###### Returns

[`PyPiCollector`](#pypicollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<PyPiData>;
```

Collect PyPI metadata and download statistics.

###### Returns

`Promise`\<[`PyPiData`](#pypidata)\>

Normalized PyPI data.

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

### pyPiDataSchema()

```ts
function pyPiDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     ranking: ZodArray<ZodObject<{
        downloads: ZodNumber;
        name: ZodString;
     }, $strip>>;
     totalDownloads: ZodNumber;
     totalPackages: ZodNumber;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        downloads: "downloads";
        metadata: "metadata";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  packages: ZodRecord<ZodString, ZodObject<{
     downloads: ZodOptional<ZodObject<{
        lastDay: ZodOptional<ZodNumber>;
        lastMonth: ZodOptional<ZodNumber>;
        lastWeek: ZodOptional<ZodNumber>;
     }, $strip>>;
     metadata: ZodOptional<ZodObject<{
        author: ZodOptional<ZodString>;
        authorEmail: ZodOptional<ZodString>;
        classifiers: ZodOptional<ZodArray<ZodString>>;
        description: ZodOptional<ZodString>;
        homePage: ZodOptional<ZodString>;
        keywords: ZodOptional<ZodString>;
        license: ZodOptional<ZodString>;
        maintainer: ZodOptional<ZodString>;
        name: ZodString;
        packageUrl: ZodOptional<ZodString>;
        projectUrl: ZodOptional<ZodString>;
        projectUrls: ZodOptional<ZodRecord<ZodString, ZodString>>;
        publishedAt: ZodOptional<ZodString>;
        requiresPython: ZodOptional<ZodString>;
        summary: ZodOptional<ZodString>;
        version: ZodOptional<ZodString>;
        versionsCount: ZodOptional<ZodNumber>;
     }, $strip>>;
     name: ZodString;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized PyPI data.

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
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `downloads`: `"downloads"`;
        `metadata`: `"metadata"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `packages`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `downloads`: `ZodOptional`\<`ZodObject`\<\{
        `lastDay`: `ZodOptional`\<`ZodNumber`\>;
        `lastMonth`: `ZodOptional`\<`ZodNumber`\>;
        `lastWeek`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `metadata`: `ZodOptional`\<`ZodObject`\<\{
        `author`: `ZodOptional`\<`ZodString`\>;
        `authorEmail`: `ZodOptional`\<`ZodString`\>;
        `classifiers`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
        `description`: `ZodOptional`\<`ZodString`\>;
        `homePage`: `ZodOptional`\<`ZodString`\>;
        `keywords`: `ZodOptional`\<`ZodString`\>;
        `license`: `ZodOptional`\<`ZodString`\>;
        `maintainer`: `ZodOptional`\<`ZodString`\>;
        `name`: `ZodString`;
        `packageUrl`: `ZodOptional`\<`ZodString`\>;
        `projectUrl`: `ZodOptional`\<`ZodString`\>;
        `projectUrls`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
        `publishedAt`: `ZodOptional`\<`ZodString`\>;
        `requiresPython`: `ZodOptional`\<`ZodString`\>;
        `summary`: `ZodOptional`\<`ZodString`\>;
        `version`: `ZodOptional`\<`ZodString`\>;
        `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
     \}, `$strip`\>\>;
     `name`: `ZodString`;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### setPyPiPreset()

```ts
function setPyPiPreset(data: PyPiPresetData): PresetDefinition<PyPiData>;
```

Create a reusable PyPI preset for `Collectium`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`PyPiPresetData`](#pypipresetdata) | PyPI options. |

#### Returns

`PresetDefinition`\<[`PyPiData`](#pypidata)\>

Preset definition.

## Type Aliases

### PyPiCollectorOptions

```ts
type PyPiCollectorOptions = {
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

### PyPiData

```ts
type PyPiData = {
  aggregates: {
     ranking: {
        downloads: number;
        name: string;
     }[];
     totalDownloads: number;
     totalPackages: number;
  };
  errors: PyPiError[];
  packages: Record<string, PyPiPackage>;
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

##### errors

```ts
errors: PyPiError[];
```

##### packages

```ts
packages: Record<string, PyPiPackage>;
```

***

### PyPiError

```ts
type PyPiError = {
  message: string;
  source: PyPiErrorSource;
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
source: PyPiErrorSource;
```

##### target?

```ts
target?: string;
```

***

### PyPiErrorSource

```ts
type PyPiErrorSource = "metadata" | "downloads";
```

***

### PyPiPackage

```ts
type PyPiPackage = {
  downloads?: {
     lastDay?: number;
     lastMonth?: number;
     lastWeek?: number;
  };
  metadata?: {
     author?: string;
     authorEmail?: string;
     classifiers?: string[];
     description?: string;
     homePage?: string;
     keywords?: string;
     license?: string;
     maintainer?: string;
     name: string;
     packageUrl?: string;
     projectUrl?: string;
     projectUrls?: Record<string, string>;
     publishedAt?: string;
     requiresPython?: string;
     summary?: string;
     version?: string;
     versionsCount?: number;
  };
  name: string;
};
```

#### Properties

##### downloads?

```ts
downloads?: {
  lastDay?: number;
  lastMonth?: number;
  lastWeek?: number;
};
```

###### lastDay?

```ts
lastDay?: number;
```

###### lastMonth?

```ts
lastMonth?: number;
```

###### lastWeek?

```ts
lastWeek?: number;
```

##### metadata?

```ts
metadata?: {
  author?: string;
  authorEmail?: string;
  classifiers?: string[];
  description?: string;
  homePage?: string;
  keywords?: string;
  license?: string;
  maintainer?: string;
  name: string;
  packageUrl?: string;
  projectUrl?: string;
  projectUrls?: Record<string, string>;
  publishedAt?: string;
  requiresPython?: string;
  summary?: string;
  version?: string;
  versionsCount?: number;
};
```

###### author?

```ts
author?: string;
```

###### authorEmail?

```ts
authorEmail?: string;
```

###### classifiers?

```ts
classifiers?: string[];
```

###### description?

```ts
description?: string;
```

###### homePage?

```ts
homePage?: string;
```

###### keywords?

```ts
keywords?: string;
```

###### license?

```ts
license?: string;
```

###### maintainer?

```ts
maintainer?: string;
```

###### name

```ts
name: string;
```

###### packageUrl?

```ts
packageUrl?: string;
```

###### projectUrl?

```ts
projectUrl?: string;
```

###### projectUrls?

```ts
projectUrls?: Record<string, string>;
```

###### publishedAt?

```ts
publishedAt?: string;
```

###### requiresPython?

```ts
requiresPython?: string;
```

###### summary?

```ts
summary?: string;
```

###### version?

```ts
version?: string;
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

### PyPiPresetData

```ts
type PyPiPresetData = {
  concurrency?: number;
  includeDownloads?: boolean;
  packages?: string[];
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

##### includeDownloads?

```ts
includeDownloads?: boolean;
```

Fetch download statistics from pypistats.org.

###### Default

```ts
true
```

##### packages?

```ts
packages?: string[];
```

Explicit PyPI project names.

## References

### default

Renames and re-exports [setPyPiPreset](#setpypipreset)

## Variables

### PYPI\_API\_URL

```ts
const PYPI_API_URL: "https://pypi.org/pypi" = 'https://pypi.org/pypi';
```

***

### PYPI\_STATS\_URL

```ts
const PYPI_STATS_URL: "https://pypistats.org/api" = 'https://pypistats.org/api';
```
