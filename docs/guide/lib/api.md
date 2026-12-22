# `collectium` - API documentation

## Classes

### Checker

Checker class to validate schemas against specified content files.

It reads content definitions exposed by preset definitions in the Collectium
configuration. `run(id)` checks all files of `preset[id]`.

#### Example

```ts
import { Checker } from '@collectium/check'
const checker = new Checker('./collectium.config.ts')
await checker.run('github', { cwd: process.cwd() })
```

#### Constructors

##### Constructor

```ts
new Checker(opts: CheckOpts): Checker;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | [`CheckOpts`](#checkopts) |

###### Returns

[`Checker`](#checker)

#### Methods

##### run()

```ts
run(id: string, opts?: {
  cwd?: string;
}): Promise<undefined>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `opts?` | \{ `cwd?`: `string`; \} |
| `opts.cwd?` | `string` |

###### Returns

`Promise`\<`undefined`\>

##### validate()

```ts
validate(id: string, opts?: {
  cwd?: string;
}): Promise<CheckValidationResult>;
```

Validate files without printing or exiting the process. Useful for tools/APIs.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `id` | `string` | Preset ID. |
| `opts?` | \{ `cwd?`: `string`; \} | Options. |
| `opts.cwd?` | `string` | Working directory. |

###### Returns

`Promise`\<[`CheckValidationResult`](#checkvalidationresult)\>

Structured validation result.

***

### Collectium

Provider-agnostic Collectium orchestrator.

`Collectium` runs the configured presets and the optional custom collector,
validates schemas and returns normalized results under `result.preset`.

#### See

https://collectium.pigeonposse.com/guide/core

#### Example

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

const collectium = new Collectium({
  preset: {
    github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
    npm: setNpmPreset({ packages: ['collectium'] }),
  },
  config: { skipError: true, skipWarn: true },
})

const data = await collectium.get()
```

#### Extends

- [`CollectiumSuperMininal`](#collectiumsupermininal)

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-p"></a> `P` *extends* [`PresetMap`](#presetmap) | [`PresetMap`](#presetmap) |

#### Constructors

##### Constructor

```ts
new Collectium<P extends PresetMap = PresetMap>(opts: CollectiumOptions<P>, config?: CollectiumConfig): Collectium<P>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | [`CollectiumOptions`](#collectiumoptions)\<`P`\> |
| `config?` | [`CollectiumConfig`](#collectiumconfig) |

###### Returns

[`Collectium`](#collectium)\<`P`\>

###### Overrides

[`CollectiumSuperMininal`](#collectiumsupermininal).[`constructor`](#constructor-3)

#### Methods

##### collectPreset()

```ts
collectPreset(id: string): Promise<unknown>;
```

Run one configured preset.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `id` | `string` | Preset ID. |

###### Returns

`Promise`\<`unknown`\>

Preset result.

##### get()

```ts
get(): Promise<CollectiumRes<P>>;
```

###### Returns

`Promise`\<[`CollectiumRes`](#collectiumres)\<`P`\>\>

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-config"></a> `config` | [`CollectiumConfig`](#collectiumconfig) | Configuration | [`CollectiumSuperMininal`](#collectiumsupermininal).[`config`](#property-config-2) |
| <a id="property-custom"></a> `custom` | `Custom` | - | - |
| <a id="property-opts"></a> `opts` | [`CollectiumOptions`](#collectiumoptions)\<`P`\> | - | - |
| <a id="property-presets"></a> `presets` | `Record`\<`string`, `PresetEntry`\> | - | - |
| <a id="property-schema"></a> `schema` | \{ `res`: `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\>; `preset`: \| `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\> \| `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodAny`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\>; \} | - | - |
| `schema.res` | `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\>; `preset`: \| `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\> \| `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodAny`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\> | - | - |

***

### CollectiumSuper

#### Extends

- [`CollectiumSuperMininal`](#collectiumsupermininal)

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-opts"></a> `Opts` |
| <a id="type-parameter-errorid"></a> `ErrorID` *extends* `string` |

#### Constructors

##### Constructor

```ts
new CollectiumSuper<Opts, ErrorID extends string>(value: {
  config?: CollectiumConfig;
  ERROR_ID: CreateUppercaseKeyValueObject<ErrorID>;
  opts: Opts;
}): CollectiumSuper<Opts, ErrorID>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | \{ `config?`: [`CollectiumConfig`](#collectiumconfig); `ERROR_ID`: `CreateUppercaseKeyValueObject`\<`ErrorID`\>; `opts`: `Opts`; \} |
| `value.config?` | [`CollectiumConfig`](#collectiumconfig) |
| `value.ERROR_ID` | `CreateUppercaseKeyValueObject`\<`ErrorID`\> |
| `value.opts` | `Opts` |

###### Returns

[`CollectiumSuper`](#collectiumsuper)\<`Opts`, `ErrorID`\>

###### Overrides

[`CollectiumSuperMininal`](#collectiumsupermininal).[`constructor`](#constructor-3)

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-config-1"></a> `config` | [`CollectiumConfig`](#collectiumconfig) | Configuration | [`CollectiumSuperMininal`](#collectiumsupermininal).[`config`](#property-config-2) |
| <a id="property-controller"></a> `controller` | `AbortController` | Controller for Fetch petitions. Use for abort or get the signal | - |
| <a id="property-error"></a> `Error` | \{ new (`message`: `ErrorID`, `data?`: \{ `e`: `unknown`; `props?`: `Record`\<`string`, `unknown`\>; \}): \{ `cause?`: `unknown`; `data`: \| \{ `e`: `unknown`; `props?`: `Record`\<`string`, `unknown`\>; \} \| `undefined`; `message`: `string`; `name`: `string`; `stack?`: `string`; \}; `stackTraceLimit`: `number`; `captureStackTrace`(`targetObject`: `object`, `constructorOpt?`: `Function`): `void`; `isError`(`error`: `unknown`): `error is Error`; `prepareStackTrace`(`err`: `Error`, `stackTraces`: `CallSite`[]): `any`; \} | Error class | - |
| `Error.stackTraceLimit` | `number` | - | - |
| `Error.captureStackTrace` | (`targetObject`: `object`, `constructorOpt?`: `Function`) => `void` | - | - |
| `Error.isError` | (`error`: `unknown`) => `error is Error` | - | - |
| `Error.prepareStackTrace` | (`err`: `Error`, `stackTraces`: `CallSite`[]) => `any` | - | - |
| <a id="property-error_id"></a> `ERROR_ID` | `CreateUppercaseKeyValueObject`\<`ErrorID`\> & \{ `SCHEMA_VALIDATION`: `"SCHEMA_VALIDATION"`; \} | Object with ERROR IDS | - |
| <a id="property-opts-1"></a> `opts` | `Opts` | Options | - |

***

### CollectiumSuperMininal

#### Extended by

- [`Collectium`](#collectium)
- [`CollectiumSuper`](#collectiumsuper)

#### Constructors

##### Constructor

```ts
new CollectiumSuperMininal(value: {
  config?: CollectiumConfig;
}): CollectiumSuperMininal;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | \{ `config?`: [`CollectiumConfig`](#collectiumconfig); \} |
| `value.config?` | [`CollectiumConfig`](#collectiumconfig) |

###### Returns

[`CollectiumSuperMininal`](#collectiumsupermininal)

#### Properties

| Property | Type | Description |
| ------ | ------ | ------ |
| <a id="property-config-2"></a> `config` | [`CollectiumConfig`](#collectiumconfig) | Configuration |

***

### Sort

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-v"></a> `V` *extends* [`SortValue`](#sortvalue) | [`SortValue`](#sortvalue) |

#### Constructors

##### Constructor

```ts
new Sort<V extends SortValue = SortValue>(value: V): Sort<V>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `value` | `V` |

###### Returns

[`Sort`](#sort)\<`V`\>

#### Methods

##### by()

```ts
by(type: SortType, opts: SortOpts<V>): V;
```

Sorts the value array based on the given sort type and options.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `type` | [`SortType`](#sorttype) | The sort type from SORT_TYPE. |
| `opts` | [`SortOpts`](#sortopts)\<`V`\> | The sort options containing the keys for sorting. |

###### Returns

`V`

The sorted value array.

##### byDate()

```ts
byDate(key: keyof V[number], order?: SortDateType): V;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | keyof `V`\[`number`\] |
| `order?` | [`SortDateType`](#sortdatetype) |

###### Returns

`V`

##### byNumber()

```ts
byNumber(key: keyof V[number], order?: SortNumberType): V;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | keyof `V`\[`number`\] |
| `order?` | [`SortNumberType`](#sortnumbertype) |

###### Returns

`V`

##### byString()

```ts
byString(key: keyof V[number], order?: SortStringType): V;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | keyof `V`\[`number`\] |
| `order?` | [`SortStringType`](#sortstringtype) |

###### Returns

`V`

#### Properties

| Property | Modifier | Type |
| ------ | ------ | ------ |
| <a id="property-consts"></a> `consts` | `public` | \{ `DATE_TYPE`: \{ `ASC`: `"asc"`; `DESC`: `"desc"`; \}; `NUMBER_TYPE`: \{ `MAX`: `"max"`; `MIN`: `"min"`; \}; `SORT_TYPE`: \{ `DATE_ASC`: `"date-asc"`; `DATE_DESC`: `"date-desc"`; `NUMBER_MAX`: `"number-max"`; `NUMBER_MIN`: `"number-min"`; `STRING_ATOZ`: `"string-atoz"`; `STRING_ZTOA`: `"string-ztoa"`; \}; `STRING_TYPE`: \{ `ATOZ`: `"atoz"`; `ZTOA`: `"ztoa"`; \}; \} |
| `consts.DATE_TYPE` | `public` | \{ `ASC`: `"asc"`; `DESC`: `"desc"`; \} |
| `consts.DATE_TYPE.ASC` | `readonly` | `"asc"` |
| `consts.DATE_TYPE.DESC` | `readonly` | `"desc"` |
| `consts.NUMBER_TYPE` | `public` | \{ `MAX`: `"max"`; `MIN`: `"min"`; \} |
| `consts.NUMBER_TYPE.MAX` | `readonly` | `"max"` |
| `consts.NUMBER_TYPE.MIN` | `readonly` | `"min"` |
| `consts.SORT_TYPE` | `public` | \{ `DATE_ASC`: `"date-asc"`; `DATE_DESC`: `"date-desc"`; `NUMBER_MAX`: `"number-max"`; `NUMBER_MIN`: `"number-min"`; `STRING_ATOZ`: `"string-atoz"`; `STRING_ZTOA`: `"string-ztoa"`; \} |
| `consts.SORT_TYPE.DATE_ASC` | `readonly` | `"date-asc"` |
| `consts.SORT_TYPE.DATE_DESC` | `readonly` | `"date-desc"` |
| `consts.SORT_TYPE.NUMBER_MAX` | `readonly` | `"number-max"` |
| `consts.SORT_TYPE.NUMBER_MIN` | `readonly` | `"number-min"` |
| `consts.SORT_TYPE.STRING_ATOZ` | `readonly` | `"string-atoz"` |
| `consts.SORT_TYPE.STRING_ZTOA` | `readonly` | `"string-ztoa"` |
| `consts.STRING_TYPE` | `public` | \{ `ATOZ`: `"atoz"`; `ZTOA`: `"ztoa"`; \} |
| `consts.STRING_TYPE.ATOZ` | `readonly` | `"atoz"` |
| `consts.STRING_TYPE.ZTOA` | `readonly` | `"ztoa"` |
| <a id="property-value"></a> `value` | `public` | `V` |

***

### TypedError

A generic error class that extends the native `Error` class to include
additional contextual data.

This class is useful for creating strongly-typed errors in TypeScript, allowing
you to provide structured data along with the error message for improved error handling.

---

#### Examples

```ts
// Basic usage with a string message

const error = new TypedError('Something went wrong');
console.error(error.message); // "Something went wrong"
```

```ts
// Usage with additional data

const error = new TypedError('Validation failed', { field: 'email', reason: 'invalid' });
console.error(error.message); // "Validation failed"
console.error(error.data); // { field: 'email', reason: 'invalid' }
```

```ts
// Usage in a try-catch block

try {
  throw new TypedError('Database connection failed', { host: 'localhost', port: 5432 });
} catch (err) {
  if (err instanceof TypedError) {
    console.error(`Error: ${err.message}`);
    console.error('Error Data:', err.data);
  }
}
```

```ts
// Custom error class With TypeScript and specific data type

const ERRORS = ['unexpected', 'validation', 'database'] as const;
class AppError extends TypedError<typeof ERRORS[number], { user: string }> {}

const successError = new AppError( 'validation', { user: 'username' } );
const failError = new AppError( 'not-exist', { user: 'username' } );  // Must be fail because message not exist
const failError2 = new AppError( 'unexpected', { key: 'username' } ); // Must be fail because data not match
```

#### Extends

- `Error`

#### Type Parameters

| Type Parameter | Default type | Description |
| ------ | ------ | ------ |
| <a id="type-parameter-m"></a> `M` *extends* `string` | `string` | The type of the error message. Defaults to `string`. |
| <a id="type-parameter-d"></a> `D` | `undefined` | The type of the additional data associated with the error. Defaults to `undefined`. |

#### Constructors

##### Constructor

```ts
new TypedError<M extends string = string, D = undefined>(message: M, data?: D): TypedError<M, D>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `message` | `M` |
| `data?` | `D` |

###### Returns

[`TypedError`](#typederror)\<`M`, `D`\>

###### Overrides

`Error.constructor`

#### Properties

| Property | Type |
| ------ | ------ |
| <a id="property-data"></a> `data` | `D` \| `undefined` |

## Type Aliases

### Any

```ts
type Any = any;
```

***

### CheckEntryResult

```ts
type CheckEntryResult = {
  error?: string;
  key: string;
  path?: string;
  skipped?: boolean;
  valid: boolean;
};
```

#### Properties

##### error?

```ts
error?: string;
```

##### key

```ts
key: string;
```

##### path?

```ts
path?: string;
```

##### skipped?

```ts
skipped?: boolean;
```

##### valid

```ts
valid: boolean;
```

***

### CheckOpts

```ts
type CheckOpts = CollectiumOptions | CollectiumOptsPath;
```

***

### CheckValidationResult

```ts
type CheckValidationResult = {
  cwd: string;
  entries: CheckEntryResult[];
  errors: string[];
  preset: string;
  valid: boolean;
};
```

#### Properties

##### cwd

```ts
cwd: string;
```

##### entries

```ts
entries: CheckEntryResult[];
```

##### errors

```ts
errors: string[];
```

##### preset

```ts
preset: string;
```

##### valid

```ts
valid: boolean;
```

***

### CollectiumConfig

```ts
type CollectiumConfig = {
  cacheTtl?: number;
  debug?: boolean;
  retries?: number;
  retryDelay?: number;
  skipError?: boolean;
  skipWarn?: boolean;
  timeout?: number;
};
```

#### Properties

##### cacheTtl?

```ts
cacheTtl?: number;
```

Optional in-memory TTL cache (ms) for custom URL responses. `0` disables it.

###### Default

```ts
0
```

##### debug?

```ts
debug?: boolean;
```

Set if console.debug is active

###### Default

```ts
false
```

##### retries?

```ts
retries?: number;
```

Number of retries for transient network/HTTP errors.

###### Default

```ts
2
```

##### retryDelay?

```ts
retryDelay?: number;
```

Base retry delay in milliseconds (exponential backoff).

###### Default

```ts
300
```

##### skipError?

```ts
skipError?: boolean;
```

Skip method errors.
If true, the error when getting data from a method is ignored and undefined is returned.

###### Default

```ts
false
```

##### skipWarn?

```ts
skipWarn?: boolean;
```

Skip warnings from methods.

###### Default

```ts
false
```

##### timeout?

```ts
timeout?: number;
```

Timeout in milliseconds for each HTTP request. `0` disables it.

###### Default

```ts
15000
```

***

### CollectiumOptions

```ts
type CollectiumOptions<P extends PresetMap = PresetMap> = {
  config?: CollectiumConfig;
  custom?: CustomOpts;
  preset?: P;
};
```

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-p-1"></a> `P` *extends* [`PresetMap`](#presetmap) | [`PresetMap`](#presetmap) |

#### Properties

##### config?

```ts
config?: CollectiumConfig;
```

Global configuration for all collectors.

##### custom?

```ts
custom?: CustomOpts;
```

Custom URL/callback collectors.

##### preset?

```ts
preset?: P;
```

Provider presets registered under their output key.

###### Example

```ts
{
     *   github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
     *   npm: setNpmPreset({ packages: ['collectium'] }),
     * }
```

***

### CollectiumRes

```ts
type CollectiumRes<P extends PresetMap = PresetMap> = {
  custom?: Awaited<ReturnType<Custom["get"]>>;
  preset?: PresetResults<P>;
  timeout: number;
};
```

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-p-2"></a> `P` *extends* [`PresetMap`](#presetmap) | [`PresetMap`](#presetmap) |

#### Properties

##### custom?

```ts
custom?: Awaited<ReturnType<Custom["get"]>>;
```

Results of the custom collector.

##### preset?

```ts
preset?: PresetResults<P>;
```

Results keyed by preset ID.

##### timeout

```ts
timeout: number;
```

Execution time in milliseconds

***

### ContentEntry

```ts
type ContentEntry = 
  | string
  | string[]
  | {
  input: string | string[];
  schema?: SchemaFn;
};
```

Local content file definition used by checkers, builders and presets.

#### Union Members

`string`

***

`string`[]

***

##### Type Literal

```ts
{
  input: string | string[];
  schema?: SchemaFn;
}
```

| Name | Type | Description |
| ------ | ------ | ------ |
| `input` | `string` \| `string`[] | Input path or list of candidate paths. |
| `schema?` | [`SchemaFn`](#schemafn) | Optional Zod schema for the parsed content. |

***

### ContentSchemaMap

```ts
type ContentSchemaMap = Record<string, ContentEntry>;
```

***

### CustomContent

```ts
type CustomContent = string | object;
```

***

### CustomGet

```ts
type CustomGet = (params: {
  config: CollectiumConfig;
}) => Response<CustomContent>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `config`: [`CollectiumConfig`](#collectiumconfig); \} |
| `params.config` | [`CollectiumConfig`](#collectiumconfig) |

#### Returns

[`Response`](#response)\<[`CustomContent`](#customcontent)\>

***

### CustomOpts

```ts
type CustomOpts = { [key in string]: { fetchOpts?: RequestInit; get?: CustomGet; on?: (content: CustomContent) => Response<CustomContent>; schema?: SchemaFn; url?: string } };
```

***

### FetchWithRetryOptions

```ts
type FetchWithRetryOptions = {
  fetchImpl?: typeof fetch;
  retries?: number;
  retryDelay?: number;
  timeout?: number;
};
```

#### Properties

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

Fetch implementation (useful for tests).

##### retries?

```ts
retries?: number;
```

Number of retries after the first failed attempt.

###### Default

```ts
2
```

##### retryDelay?

```ts
retryDelay?: number;
```

Base delay between retries in milliseconds (exponential backoff).

###### Default

```ts
300
```

##### timeout?

```ts
timeout?: number;
```

Timeout for each attempt in milliseconds. `0` disables the timeout.

###### Default

```ts
15000
```

***

### PresetDefinition

```ts
type PresetDefinition<Data = unknown> = {
  content?: (params: {
     config: CollectiumConfig;
  }) => ContentSchemaMap | undefined;
  get: (params: {
     config: CollectiumConfig;
  }) => Response<Data>;
  options?: unknown;
  schema?: SchemaFn;
};
```

A provider-agnostic collector registered in `Collectium` under `preset.<id>`.

Presets own their API client, collector, normalization and optional local
content schemas. Core only orchestrates configuration, timing and results.

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-data"></a> `Data` | `unknown` |

#### Properties

##### content?

```ts
content?: (params: {
  config: CollectiumConfig;
}) => ContentSchemaMap | undefined;
```

Optional local file schemas exposed to `@collectium/check` and `@collectium/builder`.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `config`: [`CollectiumConfig`](#collectiumconfig); \} |
| `params.config` | [`CollectiumConfig`](#collectiumconfig) |

###### Returns

[`ContentSchemaMap`](#contentschemamap) \| `undefined`

##### get

```ts
get: (params: {
  config: CollectiumConfig;
}) => Response<Data>;
```

Run the collector and return normalized data.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `config`: [`CollectiumConfig`](#collectiumconfig); \} |
| `params.config` | [`CollectiumConfig`](#collectiumconfig) |

###### Returns

[`Response`](#response)\<`Data`\>

##### options?

```ts
options?: unknown;
```

Optional preset options (useful for introspection/debugging).

##### schema?

```ts
schema?: SchemaFn;
```

Optional Zod schema describing the result.

***

### PresetMap

```ts
type PresetMap = Record<string, PresetDefinition<any>>;
```

***

### PresetResults

```ts
type PresetResults<P extends PresetMap> = { [K in keyof P]: P[K] extends PresetDefinition<infer Data> ? Awaited<Data> : unknown };
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-p-3"></a> `P` *extends* [`PresetMap`](#presetmap) |

***

### RequiredTypes

```ts
type RequiredTypes<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t"></a> `T` |
| <a id="type-parameter-k"></a> `K` *extends* keyof `T` |

***

### Response

```ts
type Response<V> = V | Promise<V>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-v-1"></a> `V` |

***

### ResponseVoid

```ts
type ResponseVoid = undefined | void;
```

***

### SchemaFn

```ts
type SchemaFn = (zod: Zod) => ZodAnyType | ResponseVoid;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `zod` | [`Zod`](#zod) |

#### Returns

[`ZodAnyType`](#zodanytype) \| [`ResponseVoid`](#responsevoid)

***

### SortDateType

```ts
type SortDateType = typeof DATE_TYPE[keyof typeof DATE_TYPE];
```

***

### SortNumberType

```ts
type SortNumberType = typeof NUMBER_TYPE[keyof typeof NUMBER_TYPE];
```

***

### SortOpts

```ts
type SortOpts<V extends SortValue> = {
  dateKey: keyof V[number];
  numKey: keyof V[number];
  stringKey: keyof V[number];
};
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-v-2"></a> `V` *extends* [`SortValue`](#sortvalue) |

#### Properties

##### dateKey

```ts
dateKey: keyof V[number];
```

##### numKey

```ts
numKey: keyof V[number];
```

##### stringKey

```ts
stringKey: keyof V[number];
```

***

### SortStringType

```ts
type SortStringType = typeof STRING_TYPE[keyof typeof STRING_TYPE];
```

***

### SortType

```ts
type SortType = typeof SORT_TYPE[keyof typeof SORT_TYPE];
```

***

### SortValue

```ts
type SortValue = SortRow[];
```

***

### Zod

```ts
type Zod = typeof z;
```

***

### ZodAnyType

```ts
type ZodAnyType = z.ZodType<Any, Any, Any>;
```

***

### ZodInfer

```ts
type ZodInfer<T extends ZodAnyType> = z.infer<T>;
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-t-1"></a> `T` *extends* [`ZodAnyType`](#zodanytype) |

## References

### CollectiumOpts

Renames and re-exports [CollectiumOptions](#collectiumoptions)

## Variables

### catchError

```ts
const catchError: <T>(promise: Promise<T>) => Promise<[undefined, T] | [Error]>;
```

Catches errors from a promise and returns a tuple indicating success or failure.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-__typet"></a> `T` | The type of the resolved value of the promise. |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `promise` | `Promise`\<`T`\> | The promise to handle errors for. |

#### Returns

`Promise`\<\[`undefined`, `T`\] \| \[`Error`\]\>

A promise that resolves to a tuple.
                                                      The tuple contains either `[undefined, T]` if the promise is resolved successfully,
                                                      or `[Error]` if an error occurs.

***

### catchErrorSync

```ts
const catchErrorSync: <T>(fn: () => T) => [undefined, T] | [Error];
```

Catches errors from a synchronous function and returns a tuple indicating success or failure.

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| <a id="type-parameter-__typet-1"></a> `T` | The type of the return value of the function. |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `fn` | () => `T` | The synchronous function to handle errors for. |

#### Returns

\[`undefined`, `T`\] \| \[`Error`\]

A tuple containing either `[undefined, T]` if the function executes successfully,
                                        or `[Error]` if an error occurs.

***

### defineConfig

```ts
const defineConfig: <P>(v: CollectiumOptions<P>) => CollectiumOptions<P>;
```

Identity helper that preserves the inferred type of Collectium options.

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-__typep"></a> `P` *extends* [`PresetMap`](#presetmap) | [`PresetMap`](#presetmap) |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `v` | [`CollectiumOptions`](#collectiumoptions)\<`P`\> | Collectium options. |

#### Returns

[`CollectiumOptions`](#collectiumoptions)\<`P`\>

The same options with full type inference.

***

### existsImageURL

```ts
const existsImageURL: (url: string) => Promise<boolean>;
```

Checks if an image URL exists.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | The image URL to check. |

#### Returns

`Promise`\<`boolean`\>

- Returns a boolean indicating if the image exists.

***

### existsURL

```ts
const existsURL: (url: string) => Promise<boolean>;
```

Checks if a URL is valid (exists).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | The URL to check. |

#### Returns

`Promise`\<`boolean`\>

- Returns a boolean indicating if the URL is valid.

***

### fetchWithRetry

```ts
const fetchWithRetry: (input: RequestInfo | URL, init?: RequestInit, opts?: FetchWithRetryOptions) => Promise<Response>;
```

`fetch` wrapper with per-attempt timeout, exponential backoff and retries for
network errors and transient HTTP statuses (`403` with `retry-after`, `408`, `425`, `429`, `5xx`).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `input` | `RequestInfo` \| `URL` | Fetch input. |
| `init?` | `RequestInit` | Fetch options. |
| `opts?` | [`FetchWithRetryOptions`](#fetchwithretryoptions) | Retry and timeout options. |

#### Returns

`Promise`\<`Response`\>

Fetch response.

***

### objectMap

```ts
const objectMap: <T, U>(obj: T, mapFn: ObjectMapFn<T, U>) => { [K in keyof T]: U };
```

#### Type Parameters

| Type Parameter |
| ------ |
| <a id="type-parameter-__typet-2"></a> `T` *extends* `object` |
| <a id="type-parameter-__typeu"></a> `U` |

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `obj` | `T` |
| `mapFn` | `ObjectMapFn`\<`T`, `U`\> |

#### Returns

`{ [K in keyof T]: U }`

***

### validateImageURL

```ts
const validateImageURL: (value: string) => Promise<string | undefined>;
```

Checks if an image URL exists and returns the URL if valid.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value` | `string` | The image URL to check. |

#### Returns

`Promise`\<`string` \| `undefined`\>

- Returns the URL if the image exists or undefined if not.

***

### validateURL

```ts
const validateURL: (value: string) => Promise<string | undefined>;
```

Ensures that a URL has the 'https://' prefix.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value` | `string` | The URL to verify. |

#### Returns

`Promise`\<`string` \| `undefined`\>

- Returns the URL with the 'https://' prefix or undefined if not valid.
