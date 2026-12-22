# `@collectium/builder` - API documentation

## Functions

### build()

```ts
function build(data: BuildParams): Promise<void>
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
function buildApi(params: BuildApiParams): Promise<void>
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
function buildSchema(params: BuildSchemaParams): Promise<void>
```

Convert the GitHub content Zod schemas of a Collectium instance to JSON Schema files.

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
type BuildApiParams: {
  input: Awaited<ReturnType<typeof createApp>>;
  opts: {
     dts: boolean;
     md: boolean;
     schema: boolean;
    };
  output: string;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `input` | `Awaited`\<`ReturnType`\<*typeof* `createApp`\>\> | Collectium Api App |
| `opts`? | \{ `dts`: `boolean`; `md`: `boolean`; `schema`: `boolean`; \} | - |
| `opts.dts`? | `boolean` | Build openapi Definition ts file **Default** `true` |
| `opts.md`? | `boolean` | Build markdown documentation file **Default** `false` |
| `opts.schema`? | `boolean` | Build openapi schema **Default** `true` |
| `output`? | `string` | Output dir **Default** `'build/api'` |

***

### BuildBinParams

```ts
type BuildBinParams: {
  input: string;
  opts: Omit<Parameters<typeof build>[0], "input" | "output">;
  output: string;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `input` | `string` | Api App path |
| `opts`? | `Omit`\<`Parameters`\<*typeof* `build`\>\[`0`\], `"input"` \| `"output"`\> | - |
| `output`? | `string` | Output dir |

***

### BuildParams

```ts
type BuildParams: {
  api: Omit<BuildApiParams, "output">;
  bin: Omit<BuildBinParams, "output">;
  output: string;
  schema: Omit<BuildSchemaParams, "output">;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `api`? | `Omit`\<[`BuildApiParams`](#buildapiparams), `"output"`\> | - |
| `bin`? | `Omit`\<[`BuildBinParams`](#buildbinparams), `"output"`\> | - |
| `output`? | `string` | Output dir **Default** `'./build'` |
| `schema`? | `Omit`\<[`BuildSchemaParams`](#buildschemaparams), `"output"`\> | - |

***

### BuildSchemaParams

```ts
type BuildSchemaParams: {
  input: Collectium;
  output: string;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `input` | `Collectium` | - |
| `output`? | `string` | Output dir **Default** `'build/schema'` |

## References

### default

Renames and re-exports [build](#build)
