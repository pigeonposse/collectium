# `@collectium/core` - API documentation

## Classes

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

##### new Collectium()

```ts
new Collectium(opts: CollectiumOpts): Collectium
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | [`CollectiumOpts`](#collectiumopts) |

###### Returns

[`Collectium`](#collectium)

###### Overrides

`CollectiumSuperMininal.constructor`

#### Methods

##### get()

```ts
get(): Promise<CollectiumRes>
```

###### Returns

`Promise`\<[`CollectiumRes`](#collectiumres)\>

#### Properties

| Property | Modifier | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ | ------ |
| `config` | `public` | `CollectiumConfig` | Confugration | `CollectiumSuperMininal.config` |
| `custom` | `public` | `Custom` | - | - |
| `github` | `public` | `GitHub` | - | - |
| `opts` | `public` | [`CollectiumOpts`](#collectiumopts) | - | - |
| `schema` | `public` | \{ `res`: `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{\}, `$strip`\>\>; `github`: `ZodOptional`\<`ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<...\>\>; `user`: `ZodOptional`\<`ZodObject`\<..., ...\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly [`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>]\>; \}, `$strip`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\>; \} | - | - |
| `schema.res` | `public` | `ZodObject`\<\{ `custom`: `ZodOptional`\<`ZodObject`\<\{\}, `$strip`\>\>; `github`: `ZodOptional`\<`ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<...\>\>; `user`: `ZodOptional`\<`ZodObject`\<..., ...\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly [`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>]\>; \}, `$strip`\>\>; `timeout`: `ZodNumber`; \}, `$strip`\> | - | - |

## Functions

### defineConfig()

```ts
function defineConfig(v: CollectiumOpts): CollectiumOpts
```

Identity helper that preserves the inferred type of Collectium options.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `v` | [`CollectiumOpts`](#collectiumopts) | Collectium options. |

#### Returns

[`CollectiumOpts`](#collectiumopts)

The same options with full type inference.

## Type Aliases

### CollectiumOpts

```ts
type CollectiumOpts: {
  config: CollectiumConfig;
  custom: CustomOpts;
  github: GitHubOpts;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `config`? | `CollectiumConfig` | Global Configuration |
| `custom`? | `CustomOpts` | Custom options |
| `github`? | `GitHubOpts` | Github options |

***

### CollectiumRes

```ts
type CollectiumRes: {
  custom: Awaited<ReturnType<Custom["get"]>>;
  github: Awaited<ReturnType<GitHub["get"]>>;
  timeout: number;
};
```

#### Type declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `custom`? | `Awaited`\<`ReturnType`\<`Custom`\[`"get"`\]\>\> | - |
| `github`? | `Awaited`\<`ReturnType`\<`GitHub`\[`"get"`\]\>\> | - |
| `timeout` | `number` | Execution time in miliseconds |
