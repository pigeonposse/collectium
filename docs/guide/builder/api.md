# `@collectium/builder` - API documentation

## Functions

### build()

```ts
function build(data: BuildParams): Promise<void>;
```

Build all requested Collectium artifacts (JSON Schemas, API docs and binaries).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`BuildParams`](#buildparams) | Build configuration. |

#### Returns

`Promise`\<`void`\>

Resolves when every requested build finishes.

#### Example

```ts
import build from '@collectium/builder'
await build({ output: './build', schema: { input: collectium }, api: { input: app } })
```

***

### buildApi()

```ts
function buildApi(params: BuildApiParams): Promise<void>;
```

Build OpenAPI artifacts from a Collectium API app.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `params` | [`BuildApiParams`](#buildapiparams) | API app and build options. |

#### Returns

`Promise`\<`void`\>

Resolves when the files are written.

***

### buildSchema()

```ts
function buildSchema(params: BuildSchemaParams): Promise<void>;
```

Convert the content Zod schemas exposed by configured presets to JSON Schema files.

When only one preset exposes content, files are written as `<key>.json`.
With multiple content presets, files are grouped under `<preset>/<key>.json`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `params` | [`BuildSchemaParams`](#buildschemaparams) | Collectium instance and output path. |

#### Returns

`Promise`\<`void`\>

Resolves when every schema file is written.

## Type Aliases

### BuildApiParams

```ts
type BuildApiParams = {
  input: Awaited<ReturnType<typeof createApp>>;
  opts?: {
     dts?: boolean;
     md?: boolean;
     schema?: boolean;
  };
  output?: string;
};
```

#### Properties

##### input

```ts
input: Awaited<ReturnType<typeof createApp>>;
```

Collectium Api App

##### opts?

```ts
opts?: {
  dts?: boolean;
  md?: boolean;
  schema?: boolean;
};
```

###### dts?

```ts
dts?: boolean;
```

Build openapi Definition ts file

###### Default

```ts
true
```

###### md?

```ts
md?: boolean;
```

Build markdown documentation file

###### Default

```ts
false
```

###### schema?

```ts
schema?: boolean;
```

Build openapi schema

###### Default

```ts
true
```

##### output?

```ts
output?: string;
```

Output dir

###### Default

```ts
'build/api'
```

***

### BuildBinParams

```ts
type BuildBinParams = {
  input: string;
  opts?: Omit<Parameters<typeof build>[0], "input" | "output">;
  output?: string;
};
```

#### Properties

##### input

```ts
input: string;
```

Api App path

##### opts?

```ts
opts?: Omit<Parameters<typeof build>[0], "input" | "output">;
```

##### output?

```ts
output?: string;
```

Output dir

***

### BuildParams

```ts
type BuildParams = {
  api?: Omit<BuildApiParams, "output">;
  bin?: Omit<BuildBinParams, "output">;
  output?: string;
  schema?: Omit<BuildSchemaParams, "output">;
};
```

#### Properties

##### api?

```ts
api?: Omit<BuildApiParams, "output">;
```

##### bin?

```ts
bin?: Omit<BuildBinParams, "output">;
```

##### output?

```ts
output?: string;
```

Output dir

###### Default

```ts
'./build'
```

##### schema?

```ts
schema?: Omit<BuildSchemaParams, "output">;
```

***

### BuildSchemaParams

```ts
type BuildSchemaParams = {
  input: Collectium;
  output?: string;
};
```

#### Properties

##### input

```ts
input: Collectium;
```

##### output?

```ts
output?: string;
```

Output dir

###### Default

```ts
'build/schema'
```

## References

### default

Renames and re-exports [build](#build)
