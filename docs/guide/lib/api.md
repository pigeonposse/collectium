# `collectium` - API documentation

## Classes

### Checker

Checker class to validate schemas against specified content files.
This class is designed to work with Zod schemas and supports dynamic content validation
from either a configuration object or a configuration file path.

#### Examples

```ts
// Example usage with a configuration file path:
import { Checker } from '@collectium/check';

const checker = new Checker("/path/to/config.js");
checker.run("config-key", { cwd: "/path/to/dir" });
```

```ts
// Example usage with an options object:
import { Checker } from '@collectium/check';

const opts = {
  github: [
    {
      content: {
        "config-key": {
          input: ["configs/**/*.json"],
          schema: (z) => z.object({
            name: z.string(),
            version: z.string(),
          }),
        },
      },
    },
  ],
};

const checker = new Checker(opts);
checker.run("config-key", { cwd: "/path/to/dir" });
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

***

### Collectium

Create a Collectium instance

#### See

https://collectium.pigeonposse.com/guide/core

#### Example

```ts
import { argv } from 'node:process';

// Retrieve the GitHub token from the command line arguments
const token = argv[2];

// Initialize a new Collectium instance
const collectium = new Collectium({
  github: {
    test: {
      user: 'pigeonposse',  // GitHub username or organization
      branch: 'main',       // Target branch
      userType: 'org',      // User type: 'org' for organization, 'user' for individual
      token,                // Authentication token for GitHub
    },
  },
  config: {
    skipError: true, // Skip errors during execution
    skipWarn: true,  // Skip warnings during execution
  },
});

// Fetch data using the Collectium instance
const data = await collectium.get();

// Log the retrieved data to the console with full depth
console.dir(data, { depth: Infinity });
```

#### Extends

- `CollectiumSuperMininal`

#### Constructors

##### Constructor

```ts
new Collectium(opts: CollectiumOpts, config?: CollectiumConfig): Collectium;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | [`CollectiumOpts`](#collectiumopts) |
| `config?` | [`CollectiumConfig`](#collectiumconfig) |

###### Returns

[`Collectium`](#collectium)

###### Overrides

`CollectiumSuperMininal.constructor`

#### Methods

##### get()

```ts
get(): Promise<CollectiumRes>;
```

###### Returns

`Promise`\<[`CollectiumRes`](#collectiumres)\>

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-config"></a> `config` | [`CollectiumConfig`](#collectiumconfig) | Confugration | `CollectiumSuperMininal.config` |
| <a id="property-custom"></a> `custom` | `Custom` | - | - |
| <a id="property-github"></a> `github` | `GitHub` | - | - |
| <a id="property-opts"></a> `opts` | [`CollectiumOpts`](#collectiumopts) | - | - |
| <a id="property-schema"></a> `schema` | \{ `res`: `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\>; `github`: `ZodOptional`\<`ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<...\>\>; `user`: `ZodOptional`\<`ZodObject`\<..., ...\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>\]\>; \}, `$strip`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\>; \} | - | - |
| `schema.res` | `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{ \[`x`: `string`\]: [`ZodAnyType`](#zodanytype); \}, `$strip`\>\>; `github`: `ZodOptional`\<`ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<...\>\>; `user`: `ZodOptional`\<`ZodObject`\<..., ...\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>\]\>; \}, `$strip`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\> | - | - |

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

### CheckOpts

```ts
type CheckOpts = CollectiumOpts | CollectiumOptsPath;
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

Skip method Errors
If true, the error when getting data from the method is ignored and undefined is returned

###### Default

```ts
false
```

##### skipWarn?

```ts
skipWarn?: boolean;
```

Skip warnings from methods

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

### CollectiumOpts

```ts
type CollectiumOpts = {
  config?: CollectiumConfig;
  custom?: CustomOpts;
  github?: GitHubOpts;
};
```

#### Properties

##### config?

```ts
config?: CollectiumConfig;
```

Global Configuration

##### custom?

```ts
custom?: CustomOpts;
```

Custom options

##### github?

```ts
github?: GitHubOpts;
```

Github options

***

### CollectiumRes

```ts
type CollectiumRes = {
  custom?: Awaited<ReturnType<Custom["get"]>>;
  github?: Awaited<ReturnType<GitHub["get"]>>;
  timeout: number;
};
```

#### Properties

##### custom?

```ts
custom?: Awaited<ReturnType<Custom["get"]>>;
```

##### github?

```ts
github?: Awaited<ReturnType<GitHub["get"]>>;
```

##### timeout

```ts
timeout: number;
```

Execution time in miliseconds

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
| <a id="type-parameter-v-1"></a> `V` *extends* [`SortValue`](#sortvalue) |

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
| <a id="type-parameter-t"></a> `T` *extends* [`ZodAnyType`](#zodanytype) |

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
const defineConfig: (v: CollectiumOpts) => CollectiumOpts;
```

Identity helper that preserves the inferred type of Collectium options.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `v` | [`CollectiumOpts`](#collectiumopts) | Collectium options. |

#### Returns

[`CollectiumOpts`](#collectiumopts)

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
network errors and transient HTTP statuses (`408`, `425`, `429`, `5xx`).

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
