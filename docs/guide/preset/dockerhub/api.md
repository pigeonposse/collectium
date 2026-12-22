# `@collectium/preset-dockerhub` - API documentation

## Classes

### DockerHubCollector

Collector for Docker Hub repositories, tags, pull counts and stars.

#### Constructors

##### Constructor

```ts
new DockerHubCollector(data: DockerHubPresetData, opts?: DockerHubCollectorOptions): DockerHubCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`DockerHubPresetData`](#dockerhubpresetdata) |
| `opts?` | [`DockerHubCollectorOptions`](#dockerhubcollectoroptions) |

###### Returns

[`DockerHubCollector`](#dockerhubcollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<DockerHubData>;
```

Collect configured Docker Hub repositories and aggregates.

###### Returns

`Promise`\<[`DockerHubData`](#dockerhubdata)\>

Normalized Docker Hub data.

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

### dockerHubDataSchema()

```ts
function dockerHubDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     namespaces: ZodRecord<ZodString, ZodObject<{
        pulls: ZodNumber;
        repositories: ZodArray<ZodString>;
        stars: ZodNumber;
     }, $strip>>;
     totalPulls: ZodNumber;
     totalRepositories: ZodNumber;
     totalStars: ZodNumber;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        namespace: "namespace";
        repository: "repository";
        tags: "tags";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  repositories: ZodRecord<ZodString, ZodObject<{
     categories: ZodOptional<ZodArray<ZodString>>;
     dateRegistered: ZodOptional<ZodString>;
     description: ZodOptional<ZodString>;
     fullName: ZodString;
     isPrivate: ZodOptional<ZodBoolean>;
     lastUpdated: ZodOptional<ZodString>;
     name: ZodString;
     namespace: ZodString;
     pullCount: ZodNumber;
     starCount: ZodNumber;
     status: ZodOptional<ZodString>;
     tags: ZodOptional<ZodArray<ZodObject<{
        compressedSize: ZodOptional<ZodNumber>;
        digest: ZodOptional<ZodString>;
        fullSize: ZodOptional<ZodNumber>;
        lastUpdated: ZodOptional<ZodString>;
        name: ZodString;
        status: ZodOptional<ZodString>;
     }, $strip>>>;
     url: ZodString;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized Docker Hub data.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `aggregates`: `ZodObject`\<\{
     `namespaces`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
        `pulls`: `ZodNumber`;
        `repositories`: `ZodArray`\<`ZodString`\>;
        `stars`: `ZodNumber`;
     \}, `$strip`\>\>;
     `totalPulls`: `ZodNumber`;
     `totalRepositories`: `ZodNumber`;
     `totalStars`: `ZodNumber`;
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `namespace`: `"namespace"`;
        `repository`: `"repository"`;
        `tags`: `"tags"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `repositories`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `categories`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `dateRegistered`: `ZodOptional`\<`ZodString`\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `fullName`: `ZodString`;
     `isPrivate`: `ZodOptional`\<`ZodBoolean`\>;
     `lastUpdated`: `ZodOptional`\<`ZodString`\>;
     `name`: `ZodString`;
     `namespace`: `ZodString`;
     `pullCount`: `ZodNumber`;
     `starCount`: `ZodNumber`;
     `status`: `ZodOptional`\<`ZodString`\>;
     `tags`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
        `compressedSize`: `ZodOptional`\<`ZodNumber`\>;
        `digest`: `ZodOptional`\<`ZodString`\>;
        `fullSize`: `ZodOptional`\<`ZodNumber`\>;
        `lastUpdated`: `ZodOptional`\<`ZodString`\>;
        `name`: `ZodString`;
        `status`: `ZodOptional`\<`ZodString`\>;
     \}, `$strip`\>\>\>;
     `url`: `ZodString`;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### parseRepositoryName()

```ts
function parseRepositoryName(value: string): {
  name: string;
  namespace: string;
};
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `string` |

#### Returns

```ts
{
  name: string;
  namespace: string;
}
```

| Name | Type | Default value |
| ------ | ------ | ------ |
| `name` | `string` | `trimmed` |
| `namespace` | `string` | `'library'` |

***

### setDockerHubPreset()

```ts
function setDockerHubPreset(data: DockerHubPresetData): PresetDefinition<DockerHubData>;
```

Create a reusable Docker Hub preset for `Collectium`.

Collects repositories by namespace and/or explicit repository names,
including pull counts, stars, metadata and optional tags.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`DockerHubPresetData`](#dockerhubpresetdata) | Docker Hub options. |

#### Returns

`PresetDefinition`\<[`DockerHubData`](#dockerhubdata)\>

Preset definition.

#### Example

```ts
const collectium = new Collectium({
  preset: {
    dockerhub: setDockerHubPreset({
      namespaces: ['pigeonposse'],
      includeTags: true,
    }),
  },
})
```

## Type Aliases

### DockerHubCollectorOptions

```ts
type DockerHubCollectorOptions = {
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

### DockerHubData

```ts
type DockerHubData = {
  aggregates: {
     namespaces: Record<string, DockerHubNamespaceAggregate>;
     totalPulls: number;
     totalRepositories: number;
     totalStars: number;
  };
  errors: DockerHubError[];
  repositories: Record<string, DockerHubRepository>;
};
```

#### Properties

##### aggregates

```ts
aggregates: {
  namespaces: Record<string, DockerHubNamespaceAggregate>;
  totalPulls: number;
  totalRepositories: number;
  totalStars: number;
};
```

###### namespaces

```ts
namespaces: Record<string, DockerHubNamespaceAggregate>;
```

###### totalPulls

```ts
totalPulls: number;
```

###### totalRepositories

```ts
totalRepositories: number;
```

###### totalStars

```ts
totalStars: number;
```

##### errors

```ts
errors: DockerHubError[];
```

##### repositories

```ts
repositories: Record<string, DockerHubRepository>;
```

***

### DockerHubError

```ts
type DockerHubError = {
  message: string;
  source: DockerHubErrorSource;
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
source: DockerHubErrorSource;
```

##### target?

```ts
target?: string;
```

***

### DockerHubErrorSource

```ts
type DockerHubErrorSource = "repository" | "tags" | "namespace";
```

***

### DockerHubNamespaceAggregate

```ts
type DockerHubNamespaceAggregate = {
  pulls: number;
  repositories: string[];
  stars: number;
};
```

#### Properties

##### pulls

```ts
pulls: number;
```

##### repositories

```ts
repositories: string[];
```

##### stars

```ts
stars: number;
```

***

### DockerHubPresetData

```ts
type DockerHubPresetData = {
  concurrency?: number;
  includeTags?: boolean;
  maxPages?: number;
  maxTags?: number;
  namespaces?: string[];
  repositories?: string[];
  token?: string;
};
```

#### Properties

##### concurrency?

```ts
concurrency?: number;
```

Maximum concurrent repository requests.

###### Default

```ts
4
```

##### includeTags?

```ts
includeTags?: boolean;
```

Include repository tags.

###### Default

```ts
false
```

##### maxPages?

```ts
maxPages?: number;
```

Maximum listing pages fetched per namespace/tags call.

###### Default

```ts
10
```

##### maxTags?

```ts
maxTags?: number;
```

Maximum tags collected per repository.

###### Default

```ts
25
```

##### namespaces?

```ts
namespaces?: string[];
```

Docker Hub namespaces (users or organizations) to discover repositories from.

##### repositories?

```ts
repositories?: string[];
```

Explicit repositories in `namespace/name` format (or bare `name` for `library`).

##### token?

```ts
token?: string;
```

Optional Docker Hub JWT/PAT token for authenticated/private requests.

***

### DockerHubRepository

```ts
type DockerHubRepository = {
  categories?: string[];
  dateRegistered?: string;
  description?: string;
  fullName: string;
  isPrivate?: boolean;
  lastUpdated?: string;
  name: string;
  namespace: string;
  pullCount: number;
  starCount: number;
  status?: string;
  tags?: DockerHubTag[];
  url: string;
};
```

#### Properties

##### categories?

```ts
categories?: string[];
```

##### dateRegistered?

```ts
dateRegistered?: string;
```

##### description?

```ts
description?: string;
```

##### fullName

```ts
fullName: string;
```

##### isPrivate?

```ts
isPrivate?: boolean;
```

##### lastUpdated?

```ts
lastUpdated?: string;
```

##### name

```ts
name: string;
```

##### namespace

```ts
namespace: string;
```

##### pullCount

```ts
pullCount: number;
```

##### starCount

```ts
starCount: number;
```

##### status?

```ts
status?: string;
```

##### tags?

```ts
tags?: DockerHubTag[];
```

##### url

```ts
url: string;
```

***

### DockerHubTag

```ts
type DockerHubTag = {
  compressedSize?: number;
  digest?: string;
  fullSize?: number;
  lastUpdated?: string;
  name: string;
  status?: string;
};
```

#### Properties

##### compressedSize?

```ts
compressedSize?: number;
```

##### digest?

```ts
digest?: string;
```

##### fullSize?

```ts
fullSize?: number;
```

##### lastUpdated?

```ts
lastUpdated?: string;
```

##### name

```ts
name: string;
```

##### status?

```ts
status?: string;
```

## References

### default

Renames and re-exports [setDockerHubPreset](#setdockerhubpreset)

## Variables

### DOCKERHUB\_API\_URL

```ts
const DOCKERHUB_API_URL: "https://hub.docker.com/v2" = 'https://hub.docker.com/v2';
```
